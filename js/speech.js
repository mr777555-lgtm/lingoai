/* ============ Speech: TTS + Recognition ============ */
const Speech = {
  voices: [],
  _currentRec: null,
  _audio: null,

  init() {
    if (!('speechSynthesis' in window)) return;
    const load = () => { try { this.voices = speechSynthesis.getVoices() || []; } catch (_) {} };
    load();
    try { speechSynthesis.onvoiceschanged = load; } catch (_) {}
  },

  pickVoice() {
    if (!this.voices.length) { try { this.voices = speechSynthesis.getVoices() || []; } catch (_) {} }
    const en = this.voices.filter(v => /^en([-_]|$)/i.test(v.lang));
    if (!en.length) return null;
    const prefer = ['en-US', 'en-GB', 'en'];
    for (const p of prefer) {
      const exact = en.find(v => v.lang.replace('_', '-').toLowerCase() === p.toLowerCase());
      if (exact) return exact;
    }
    return en[0];
  },

  speak(text, opts = {}) {
    return new Promise((resolve) => {
      if (!text || !('speechSynthesis' in window)) return resolve(false);
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        const v = this.pickVoice();
        if (v) u.voice = v;
        u.lang = (v && v.lang) || 'en-US';
        u.rate = opts.rate || (window.Store && Store.state ? Store.state.settings.ttsRate : 0.9) || 0.9;
        u.pitch = 1;
        let done = false;
        const finish = (ok) => { if (done) return; done = true; resolve(ok); };
        u.onend = () => finish(true);
        u.onerror = () => finish(false);
        setTimeout(() => finish(true), Math.min(20000, 1500 + String(text).length * 90));
        speechSynthesis.speak(u);
      } catch (_) { resolve(false); }
    });
  },

  stop() { try { speechSynthesis.cancel(); } catch (_) {} },

  recognitionSupported() {
    return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  listen({ lang = 'en-US', timeout = 9000 } = {}) {
    return new Promise((resolve) => {
      const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Ctor) return resolve({ ok: false, error: 'unsupported' });
      try {
        this.cancelListen();
        const rec = new Ctor();
        this._currentRec = rec;
        rec.lang = lang;
        rec.interimResults = false;
        rec.maxAlternatives = 3;
        rec.continuous = false;
        let settled = false;
        const finish = (res) => {
          if (settled) return; settled = true;
          clearTimeout(timer);
          if (this._currentRec === rec) this._currentRec = null;
          try { rec.stop(); } catch (_) {}
          resolve(res);
        };
        const timer = setTimeout(() => finish({ ok: false, error: 'timeout' }), timeout);
        rec.onresult = (e) => {
          const results = e.results;
          if (!results || !results.length) return finish({ ok: false, error: 'no_speech' });
          const alts = [];
          for (let i = 0; i < results[0].length; i++) alts.push(results[0][i].transcript);
          finish({ ok: true, transcript: alts[0] || '', alternatives: alts });
        };
        rec.onerror = (e) => {
          const map = { 'not-allowed': 'mic_denied', 'service-not-allowed': 'mic_denied', 'no-speech': 'no_speech', 'audio-capture': 'no_mic', 'network': 'network', 'language-not-supported': 'unsupported' };
          finish({ ok: false, error: map[e.error] || e.error || 'error' });
        };
        rec.onend = () => { if (!settled) finish({ ok: false, error: 'no_speech' }); };
        rec.start();
      } catch (err) {
        resolve({ ok: false, error: 'error' });
      }
    });
  },

  cancelListen() {
    if (this._currentRec) {
      try { this._currentRec.abort(); } catch (_) {}
      this._currentRec = null;
    }
  },

  bestSim(transcript, alternatives, target) {
    const cands = [transcript, ...(alternatives || [])].filter(Boolean);
    let best = 0;
    for (const c of cands) {
      const a = U.lettersOnly(c), b = U.lettersOnly(target);
      best = Math.max(best, U.sim(a, b));
    }
    return best;
  }
};
window.Speech = Speech;
