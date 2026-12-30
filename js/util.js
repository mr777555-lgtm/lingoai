/* ============ Utilities ============ */
const U = {
  esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  todayStr(d = new Date()) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },
  addDays(dateStr, n) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + n);
    return U.todayStr(dt);
  },
  daysBetween(a, b) {
    const [y1, m1, d1] = a.split('-').map(Number);
    const [y2, m2, d2] = b.split('-').map(Number);
    const t1 = new Date(y1, m1 - 1, d1).getTime(), t2 = new Date(y2, m2 - 1, d2).getTime();
    return Math.round((t2 - t1) / 86400000);
  },
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  sample(arr, n) { return U.shuffle(arr).slice(0, n); },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  clamp(n, min, max) { return Math.max(min, Math.min(max, n)); },
  debounce(fn, ms) {
    let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  },
  normEn(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u2018\u2019\u201B`]/g, "'")
      .replace(/[^a-z0-9' ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  },
  normAr(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0600-\u06FFa-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  },
  levenshtein(a, b) {
    a = String(a); b = String(b);
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = new Array(n + 1), cur = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      [prev, cur] = [cur, prev];
    }
    return prev[n];
  },
  sim(a, b) {
    a = String(a); b = String(b);
    if (!a && !b) return 1;
    const max = Math.max(a.length, b.length);
    return max ? 1 - U.levenshtein(a, b) / max : 1;
  },
  lettersOnly(s) { return U.normEn(s).replace(/[^a-z]/g, ''); },
  minutesToHMS(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  },
  fmtTime(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  },
  fmtDate(ts) {
    try { return new Date(ts).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (_) { return U.todayStr(new Date(ts)); }
  },
  download(filename, content, mime = 'text/plain;charset=utf-8') {
    try {
      const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename; a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try { a.remove(); URL.revokeObjectURL(url); } catch (_) {} }, 900);
      return true;
    } catch (_) { return false; }
  },
  /* ---------- sharing (Web Share API + clipboard fallback) ---------- */
  isLocalHost() {
    try {
      if (location.protocol === 'file:') return true;
      const h = location.hostname;
      return !h || h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]';
    } catch (_) { return true; }
  },
  // Public/shareable link for the app (null while running on localhost/desktop-only)
  shareLink() {
    try {
      if (U.isLocalHost()) return null;
      return location.origin + location.pathname;
    } catch (_) { return null; }
  },
  async copy(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) { return false; }
  },
  // Returns 'shared' | 'cancelled' | 'unsupported'
  async share(opts = {}) {
    const title = opts.title || 'LingoAI';
    try {
      const nav = (typeof navigator !== 'undefined') ? navigator : null;
      if (opts.file && nav && typeof nav.share === 'function' && typeof nav.canShare === 'function' && typeof File === 'function') {
        try {
          const f = new File([opts.file.content], opts.file.name, { type: opts.file.mime || 'text/plain;charset=utf-8' });
          if (nav.canShare({ files: [f] })) {
            const payload = { files: [f], title };
            if (opts.text) payload.text = opts.text;
            await nav.share(payload);
            return 'shared';
          }
        } catch (e) {
          if (e && e.name === 'AbortError') return 'cancelled';
        }
      }
      if (nav && typeof nav.share === 'function' && (opts.url || opts.text)) {
        const payload = { title };
        if (opts.text) payload.text = opts.text;
        if (opts.url) payload.url = opts.url;
        await nav.share(payload);
        return 'shared';
      }
    } catch (e) {
      if (e && (e.name === 'AbortError' || /cancel/i.test(String(e.message || '')))) return 'cancelled';
    }
    return 'unsupported';
  },
  qs(sel, root = document) { return root.querySelector(sel); },
  qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); },
  on(root, ev, sel, fn) {
    root.addEventListener(ev, (e) => {
      const t = e.target.closest(sel);
      if (t && root.contains(t)) fn(e, t);
    });
  }
};
window.U = U;

/* ============ UI helpers ============ */
const UI = {
  toast(msg, type = 'info', ms = 2600) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.innerHTML = msg;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 350); }, ms);
  },
  modal(html, opts = {}) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="modal-backdrop"><div class="modal-card ${opts.wide ? 'modal-wide' : ''}" role="dialog">${html}</div></div>`;
    root.classList.add('open');
    const close = () => UI.closeModal();
    root.querySelector('.modal-backdrop').addEventListener('click', (e) => { if (e.target.classList.contains('modal-backdrop')) close(); });
    U.qsa('[data-close-modal]', root).forEach(b => b.addEventListener('click', close));
    return { el: root.querySelector('.modal-card'), close };
  },
  closeModal() {
    const root = document.getElementById('modal-root');
    root.classList.remove('open');
    root.innerHTML = '';
  },
  confirm(title, text, okLabel = 'تأكيد', danger = false) {
    return new Promise((resolve) => {
      const m = UI.modal(`
        <div class="modal-head"><h3>${U.esc(title)}</h3></div>
        <div class="modal-body"><p>${U.esc(text)}</p></div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-act="no">إلغاء</button>
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="yes">${U.esc(okLabel)}</button>
        </div>`);
      m.el.querySelector('[data-act="no"]').onclick = () => { UI.closeModal(); resolve(false); };
      m.el.querySelector('[data-act="yes"]').onclick = () => { UI.closeModal(); resolve(true); };
    });
  },
  confetti(n = 90) {
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti-canvas';
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const colors = ['#6C5CE7', '#00C2A8', '#FFB020', '#FF5C8A', '#22C55E', '#3B82F6'];
    const parts = Array.from({ length: n }, () => ({
      x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.4,
      w: 6 + Math.random() * 8, h: 8 + Math.random() * 8,
      vy: 2 + Math.random() * 3.5, vx: -1.5 + Math.random() * 3,
      rot: Math.random() * Math.PI, vr: -0.15 + Math.random() * 0.3,
      color: U.pick(colors)
    }));
    let frames = 0;
    const tick = () => {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (frames < 170) requestAnimationFrame(tick);
      else canvas.remove();
    };
    requestAnimationFrame(tick);
  }
};
window.UI = UI;

/* ============ Sound (WebAudio, no assets) ============ */
const Sound = {
  ctx: null,
  enabled() { return !window.Store || !Store.state || Store.state.settings.sound !== false; },
  tone(freq, dur, type = 'sine', gain = 0.08, delay = 0) {
    if (!this.enabled()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + dur + 0.03);
    } catch (_) {}
  },
  play(kind) {
    if (kind === 'correct') { this.tone(660, 0.12, 'sine', 0.07); this.tone(880, 0.18, 'sine', 0.07, 0.09); }
    else if (kind === 'wrong') { this.tone(200, 0.2, 'triangle', 0.08); this.tone(150, 0.25, 'triangle', 0.07, 0.12); }
    else if (kind === 'complete') { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.08, i * 0.11)); }
    else if (kind === 'xp') { this.tone(880, 0.08, 'sine', 0.05); this.tone(1175, 0.12, 'sine', 0.05, 0.06); }
    else { this.tone(420, 0.05, 'sine', 0.03); }
  }
};
window.Sound = Sound;
