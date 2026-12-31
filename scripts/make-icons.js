/* Generates PNG app icons (no dependencies) */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.join(__dirname, '..', 'public', 'icons');
fs.mkdirSync(OUT, { recursive: true });

function crcTable() {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
}
const CRC = crcTable();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}
function writePng(file, w, h, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const stride = w * 4 + 1;
  const raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * w * 4, (y + 1) * w * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  fs.writeFileSync(file, Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]));
}

function smooth(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
function roundedRect(x, y, w, h, r) {
  const dx = Math.max(Math.abs(x - w / 2) - (w / 2 - r), 0);
  const dy = Math.max(Math.abs(y - h / 2) - (h / 2 - r), 0);
  return Math.hypot(dx, dy) - r;
}
function inTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
  const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

function render(size) {
  const SS = 2; // supersample
  const N = size * SS;
  const buf = Buffer.alloc(size * size * 4);
  const scale = N / 512;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const px = x * SS + sx + 0.5, py = y * SS + sy + 0.5;
          // rounded square mask
          const d = roundedRect(px, py, N, N, 116 * scale);
          const bgA = 1 - smooth(-1.2 * SS, 1.2 * SS, d);
          if (bgA <= 0) continue;
          // gradient
          const t = (px / N + py / N) / 2;
          let cr = Math.round(108 + (0 - 108) * t);
          let cg = Math.round(92 + (168 - 92) * t);
          let cb = Math.round(231 + (150 - 231) * t);
          // white bubble
          const dc = Math.hypot(px - 256 * scale, py - 232 * scale) - 146 * scale;
          let bubble = 1 - smooth(-1.2 * SS, 1.2 * SS, dc);
          if (inTriangle(px, py, 170 * scale, 330 * scale, 150 * scale, 432 * scale, 268 * scale, 372 * scale)) bubble = 1;
          if (bubble > 0) {
            const dots = [200, 256, 312].some(cx => Math.hypot(px - cx * scale, py - 232 * scale) < 27 * scale);
            if (dots) { cr = 108; cg = 92; cb = 231; }
            else { cr = 255; cg = 255; cb = 255; }
          }
          r += cr; g += cg; b += cb; a += bgA * 255;
        }
      }
      const i = (y * size + x) * 4;
      buf[i] = Math.round(r / (SS * SS));
      buf[i + 1] = Math.round(g / (SS * SS));
      buf[i + 2] = Math.round(b / (SS * SS));
      buf[i + 3] = Math.round(a / (SS * SS));
    }
  }
  return buf;
}

for (const size of [512, 192, 32]) {
  const buf = render(size);
  const name = size === 32 ? 'favicon-32.png' : `icon-${size}.png`;
  writePng(path.join(OUT, name), size, size, buf);
  console.log('wrote', name);
}

/* favicon.ico — wraps the PNG icons (Vista+ supports PNG-compressed entries) */
(function writeIco() {
  const sizes = [32, 192];
  const pngs = sizes.map((s) => fs.readFileSync(path.join(OUT, s === 32 ? 'favicon-32.png' : `icon-${s}.png`)));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
  const entries = [];
  let offset = 6 + 16 * sizes.length;
  sizes.forEach((s, i) => {
    const e = Buffer.alloc(16);
    e[0] = s >= 256 ? 0 : s; e[1] = s >= 256 ? 0 : s; e[2] = 0; e[3] = 0;
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(pngs[i].length, 8); e.writeUInt32LE(offset, 12);
    offset += pngs[i].length;
    entries.push(e);
  });
  fs.writeFileSync(path.join(OUT, 'favicon.ico'), Buffer.concat([header, ...entries, ...pngs]));
  console.log('wrote favicon.ico');
})();
