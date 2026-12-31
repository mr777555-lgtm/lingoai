/* LingoAI local desktop server (zero dependencies) */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT) || 5178;
// --lan : listen on all interfaces so phones/tablets on the same Wi-Fi can open the app (http://<pc-ip>:<port>)
const LAN = process.argv.includes('--lan') || process.env.LINGO_LAN === '1';
const HOST = LAN ? '0.0.0.0' : '127.0.0.1';
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const STATE_DIR = path.join(ROOT, 'state');
const STATE_FILE = path.join(STATE_DIR, 'progress.json');
const OPEN = !process.argv.includes('--no-open');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}
function sendJson(res, code, obj) { send(res, code, JSON.stringify(obj)); }

function readBody(req, limit = 3 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('too_large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  let p = decodeURIComponent(pathname);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, p));
  if (!file.startsWith(PUBLIC_DIR)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, 'Not found', 'text/plain; charset=utf-8');
    const ext = path.extname(file).toLowerCase();
    send(res, 200, buf, MIME[ext] || 'application/octet-stream');
  });
}

async function handleApi(req, res, pathname) {
  try {
    if (pathname === '/api/state' && req.method === 'GET') {
      if (!fs.existsSync(STATE_FILE)) return sendJson(res, 200, { state: null });
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      return send(res, 200, raw, 'application/json; charset=utf-8');
    }
    if (pathname === '/api/state' && req.method === 'POST') {
      const body = await readBody(req);
      const parsed = JSON.parse(body);
      if (!parsed || typeof parsed !== 'object') return sendJson(res, 400, { error: 'bad_state' });
      fs.mkdirSync(STATE_DIR, { recursive: true });
      if (fs.existsSync(STATE_FILE)) {
        try { fs.copyFileSync(STATE_FILE, path.join(STATE_DIR, 'progress.backup.json')); } catch (_) {}
      }
      const tmp = STATE_FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(parsed, null, 2), 'utf8');
      fs.renameSync(tmp, STATE_FILE);
      return sendJson(res, 200, { ok: true });
    }
    if (pathname === '/api/ai/chat' && req.method === 'POST') {
      const body = JSON.parse(await readBody(req));
      const { apiKey, baseUrl, model, messages } = body || {};
      if (!apiKey) return sendJson(res, 400, { error: 'no_api_key' });
      const base = String(baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const r = await fetch(base + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
        body: JSON.stringify({
          model: model || 'gpt-4o-mini',
          messages,
          temperature: 0.7,
          max_tokens: 700,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        return sendJson(res, 502, { error: 'ai_error', detail: data?.error?.message || ('HTTP ' + r.status) });
      }
      const reply = data?.choices?.[0]?.message?.content || '';
      return sendJson(res, 200, { reply });
    }
    return sendJson(res, 404, { error: 'not_found' });
  } catch (e) {
    return sendJson(res, 500, { error: 'server_error', detail: String(e && e.message || e) });
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url.pathname);
  return serveStatic(req, res, url.pathname);
});

function isLingoRunning(port) {
  return new Promise((resolve) => {
    try {
      const req = http.get({ host: '127.0.0.1', port, path: '/index.html', timeout: 900 }, (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (c) => { if (body.length < 4000) body += c; });
        res.on('end', () => resolve(res.statusCode === 200 && /LingoAI/.test(body)));
      });
      req.on('timeout', () => { req.destroy(); resolve(false); });
      req.on('error', () => resolve(false));
    } catch (_) { resolve(false); }
  });
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    isLingoRunning(PORT).then((running) => {
      if (running) {
        console.log('LingoAI is already running: http://localhost:' + PORT);
        if (OPEN) openWindow('http://localhost:' + PORT);
        setTimeout(() => process.exit(0), 1200);
      } else {
        console.log('Port ' + PORT + ' busy, trying ' + (PORT + 1));
        server.listen(PORT + 1, HOST);
      }
    });
  } else {
    console.error(err);
  }
});

const PID_FILE = path.join(STATE_DIR, 'server.pid');

function lanAddresses() {
  const out = [];
  try {
    const ifs = os.networkInterfaces();
    for (const name of Object.keys(ifs)) {
      for (const ni of ifs[name] || []) {
        if (ni.family === 'IPv4' && !ni.internal && !/^169\.254\./.test(ni.address)) out.push({ name, address: ni.address });
      }
    }
  } catch (_) {}
  return out;
}

server.on('listening', () => {
  const port = server.address().port;
  const url = 'http://localhost:' + port;
  try {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.writeFileSync(PID_FILE, String(process.pid), 'utf8');
  } catch (_) {}
  console.log('\n  LingoAI is running:  ' + url + '\n  Press Ctrl+C to stop.\n');
  if (LAN) {
    const list = lanAddresses();
    if (list.length) {
      console.log('  Phone / tablet (same Wi-Fi):');
      list.forEach((a) => console.log('    http://' + a.address + ':' + port + '   (' + a.name + ')'));
      console.log('');
    } else {
      console.log('  LAN mode is on but no Wi-Fi/Ethernet IPv4 address was found.\n');
    }
  }
  if (OPEN) openWindow(url);
});

function cleanupPid() {
  try {
    if (fs.existsSync(PID_FILE) && fs.readFileSync(PID_FILE, 'utf8').trim() === String(process.pid)) fs.unlinkSync(PID_FILE);
  } catch (_) {}
}
process.on('exit', cleanupPid);
process.on('SIGINT', () => { cleanupPid(); process.exit(0); });
process.on('SIGTERM', () => { cleanupPid(); process.exit(0); });

function openWindow(url) {
  try {
    const candidates = [
      process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      process.env['ProgramFiles'] && path.join(process.env['ProgramFiles'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      process.env['LOCALAPPDATA'] && path.join(process.env['LOCALAPPDATA'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      process.env['ProgramFiles'] && path.join(process.env['ProgramFiles'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
      process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ];
    const browser = candidates.find((p) => p && fs.existsSync(p));
    const args = ['--app=' + url, '--window-size=1320,900', '--disable-features=Translate'];
    if (browser) {
      spawn(browser, args, { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    }
  } catch (_) {}
}

server.listen(PORT, HOST);
