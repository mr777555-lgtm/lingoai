/* ============ App shell + router ============ */
const App = {
  navItems: [
    { id: 'home', href: '#/home', icon: '🏠', label: 'الرئيسية' },
    { id: 'path', href: '#/path', icon: '🗺️', label: 'مسار التعلم' },
    { id: 'review', href: '#/review', icon: '🔁', label: 'المراجعة الذكية', badge: true },
    { id: 'words', href: '#/words', icon: '📒', label: 'كلماتي' },
    { id: 'library', href: '#/library', icon: '📚', label: 'المكتبة' },
    { id: 'speak', href: '#/speak', icon: '🎙️', label: 'المحادثات' },
    { id: 'chat', href: '#/chat', icon: '🤖', label: 'المدرّب الذكي' },
    { id: 'guide', href: '#/guide', icon: '🧩', label: 'القواعد والقاموس' },
    { id: 'stats', href: '#/stats', icon: '📊', label: 'تقدمي' }
  ],
  titles: { home: 'الرئيسية', path: 'مسار التعلم', review: 'المراجعة الذكية', words: 'دفتر كلماتي', library: 'المكتبة', story: 'قصة قصيرة', exam: 'اختبار المستوى', speak: 'المحادثات', chat: 'المدرّب الذكي', guide: 'القواعد والقاموس', stats: 'تقدمي', lesson: 'درس', placement: 'اختبار تحديد المستوى', onboarding: 'مرحباً بك' },

  deferredInstall: null,

  async init() {
    Speech.init();
    App.initPwa();
    UI.closeModal();
    try { await Store.load(); } catch (e) { console.error(e); Store.state = defaultState(); Store.sanitize(); }
    applyTheme();
    App.bindGlobal();
    if (!location.hash || location.hash === '#' || location.hash === '#/') {
      history.replaceState(null, '', Store.state.onboarded ? '#/home' : '#/onboarding');
    }
    window.addEventListener('hashchange', () => App.render());
    App.render();
    setInterval(() => {
      if (!Store.state) return;
      Store.syncHearts();
      App.updateHud();
      const view = document.getElementById('view');
      if (view && Views._session) { const h = document.getElementById('hearts-chip'); if (h) h.textContent = Store.state.unlimitedHearts ? '♾️' : '❤️ ' + Store.state.hearts; }
    }, 20000);
    window.addEventListener('beforeunload', () => {
      if (Store.storageMode !== 'server') return;
      try { navigator.sendBeacon('/api/state', new Blob([JSON.stringify(Store.state)], { type: 'application/json' })); } catch (_) {}
    });
    // self-test mode
    if (new URLSearchParams(location.search).has('selftest')) {
      setTimeout(() => {
        const res = Engine.selfTest();
        document.body.innerHTML = '<pre id="selftest-result">' + U.esc(JSON.stringify(res, null, 2)) + '</pre>';
        document.title = res.ok ? 'SELFTEST_OK' : 'SELFTEST_FAIL';
      }, 300);
    }
  },

  /* ---------- PWA install + sharing ---------- */
  initPwa() {
    try {
      window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); App.deferredInstall = e; App.updateInstallUI(); });
      window.addEventListener('appinstalled', () => { App.deferredInstall = null; App.updateInstallUI(); UI.toast('📲 اتثبّت التطبيق! تقدر تفتحه من شاشة الجهاز', 'success', 3600); });
      const mq = window.matchMedia ? window.matchMedia('(display-mode: standalone)') : null;
      if (mq && mq.addEventListener) mq.addEventListener('change', () => App.updateInstallUI());
    } catch (_) {}
  },
  isStandalone() {
    try {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    } catch (_) { return false; }
  },
  isIOS() {
    try { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (_) { return false; }
  },
  // show the sidebar install button only when the browser offers installation (and the app is not already installed)
  updateInstallUI() {
    const b = document.getElementById('side-install'); if (!b) return;
    const show = !!App.deferredInstall && !App.isStandalone();
    if (show) b.removeAttribute('hidden'); else b.setAttribute('hidden', '');
  },
  // returns 'installed' | 'accepted' | 'dismissed' | 'help'
  async promptInstall() {
    if (App.isStandalone()) { UI.toast('📲 التطبيق مثبّت بالفعل على الجهاز ده', 'success'); return 'installed'; }
    const dp = App.deferredInstall;
    if (dp) {
      try {
        dp.prompt();
        const ch = await dp.userChoice;
        App.deferredInstall = null; App.updateInstallUI();
        return ch && ch.outcome === 'accepted' ? 'accepted' : 'dismissed';
      } catch (_) {}
    }
    App.showInstallHelp();
    return 'help';
  },
  showInstallHelp() {
    const standalone = App.isStandalone();
    const link = U.shareLink();
    const m = UI.modal(`
      <div class="modal-head"><h3>📲 ثبّت LingoAI على جهازك</h3><button class="icon-btn" data-close-modal type="button">✕</button></div>
      <div class="modal-body">
        ${standalone ? '<p class="muted">التطبيق مفتوح حالياً كتطبيق مثبّت ✅</p>' : ''}
        <div class="install-os"><b>🤖 أندرويد (Chrome / Edge)</b><p class="muted small">افتح التطبيق ← قائمة المتصفح <b>⋮</b> ← <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</p></div>
        <div class="install-os"><b>🍎 آيفون / آيباد (Safari)</b><p class="muted small">افتح التطبيق في Safari ← زر المشاركة <b>⬆️</b> ← <b>«إضافة إلى الشاشة الرئيسية»</b> ← «إضافة».</p></div>
        <div class="install-os"><b>💻 كمبيوتر (Edge / Chrome)</b><p class="muted small">أيقونة التثبيت <b>⊕</b> في شريط العنوان، أو قائمة المتصفح <b>⋮</b> ← <b>«تثبيت LingoAI»</b>.</p></div>
        <div class="install-note">💡 على الجوال: لو التطبيق مش منشور أونلاين، شغّل <b>Share on Phone.bat</b> على الكمبيوتر وافتح الرابط الظاهر على نفس شبكة الواي فاي (ده يشتغل طول ما الكمبيوتر شغال). للنشر الدائم انشر مجلد <b>public</b> على أي استضافة ثابتة مجانية (Netlify / Cloudflare Pages / GitHub Pages).</div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-close-modal type="button">إغلاق</button>
        ${link ? '<button class="btn btn-soft" id="install-copy-link" type="button">📋 نسخ الرابط</button>' : ''}
      </div>`);
    const cp = m.el.querySelector('#install-copy-link');
    if (cp) cp.onclick = async () => { const ok = await U.copy(link); UI.toast(ok ? '📋 اتنسخ رابط التطبيق' : '⚠️ مش قادر أنسخ الرابط', ok ? 'success' : 'info'); };
  },
  async shareApp() {
    const link = U.shareLink();
    const text = '🦉 جرّب LingoAI: تطبيق مجاني لتعلم الإنجليزية من A1 لـ C1 — دروس تفاعلية، قصص، اختبارات وشهادات!';
    const res = await U.share({ title: 'LingoAI — اتعلم إنجليزي بذكاء', text, url: link || undefined });
    if (res === 'shared' || res === 'cancelled') return res;
    const copied = await U.copy(link ? text + '\n' + link : text);
    if (copied) { UI.toast('📋 اتنسخت رسالة المشاركة — الصقها في أي شات', 'success', 3200); return 'copied'; }
    UI.toast('⚠️ المشاركة مش متاحة هنا — انسخ الرابط بنفسك', 'info'); return 'none';
  },

  bindGlobal() {
    document.addEventListener('click', (e) => {
      const say = e.target.closest('[data-say]');
      if (say) { e.preventDefault(); e.stopPropagation(); Sound.play('click'); Speech.speak(say.dataset.say); return; }
      const rt = e.target.closest('[data-route]');
      if (rt) {
        e.preventDefault();
        const r = rt.dataset.route;
        if (r === 'settings') openSettings(); else App.navigate(r);
        return;
      }
      // close mobile sidebar when clicking outside
      const sb = document.getElementById('sidebar');
      if (sb && sb.classList.contains('open') && !e.target.closest('#sidebar') && !e.target.closest('#menu-btn')) sb.classList.remove('open');
    });
  },

  navigate(hash) {
    if (location.hash === hash) App.render();
    else location.hash = hash;
  },

  ensureShell() {
    const app = document.getElementById('app');
    if (document.getElementById('sidebar')) return;
    app.innerHTML = `
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="#/home">
          <span class="brand-logo">🦉</span>
          <span class="brand-text"><b>LingoAI</b><small>اتعلم إنجليزي بذكاء</small></span>
        </a>
        <nav class="nav" id="main-nav">
          ${App.navItems.map(n => `<a class="nav-item" data-nav="${n.id}" href="${n.href}"><span class="nav-ico">${n.icon}</span><span class="nav-label">${n.label}</span>${n.badge ? '<span class="nav-badge" id="nav-badge"></span>' : ''}</a>`).join('')}
        </nav>
        <div class="side-foot">
          <div class="side-tip">💡 <span id="side-tip-text"></span></div>
          <div class="side-actions">
            <button class="side-act side-act-install" id="side-install" type="button" hidden>📲 ثبّت التطبيق</button>
            <button class="side-act" id="side-share" type="button">📤 شارك التطبيق</button>
          </div>
          <button class="side-profile" id="open-settings" type="button">
            <span class="sp-avatar" id="sp-avatar">🦉</span>
            <span class="sp-info"><b id="sp-name">—</b><small id="sp-level">—</small></span>
            <span class="sp-gear">⚙️</span>
          </button>
        </div>
      </aside>
      <div class="main-wrap">
        <header class="topbar">
          <button class="icon-btn menu-btn" id="menu-btn" type="button" aria-label="القائمة">☰</button>
          <div class="topbar-title" id="topbar-title"></div>
          <div class="hud">
            <div class="hud-chip hud-streak" title="السلسلة">🔥 <b id="hud-streak">0</b></div>
            <div class="hud-chip hud-gems" title="الجوهرات">💎 <b id="hud-gems">0</b></div>
            <div class="hud-chip hud-hearts" title="القلوب">❤️ <b id="hud-hearts">5</b></div>
            <div class="hud-chip hud-xp" title="نقاط الخبرة">⚡ <b id="hud-xp">0</b></div>
          </div>
        </header>
        <main id="view" class="view" tabindex="-1"></main>
      </div>`;
    document.getElementById('menu-btn').onclick = () => document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('open-settings').onclick = () => openSettings();
    const si = document.getElementById('side-install'); if (si) si.onclick = () => App.promptInstall();
    const ss = document.getElementById('side-share'); if (ss) ss.onclick = () => App.shareApp();
    App.updateInstallUI();
  },

  updateHud() {
    const s = Store.state;
    if (!s) return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    Store.syncHearts();
    set('hud-streak', Store.effectiveStreak());
    set('hud-gems', s.gems);
    set('hud-hearts', s.unlimitedHearts ? '∞' : s.hearts);
    set('hud-xp', s.xp);
    const badge = document.getElementById('nav-badge');
    if (badge) {
      const due = Store.srsDue().length;
      badge.textContent = due > 99 ? '99+' : due;
      badge.style.display = due ? 'inline-flex' : 'none';
    }
    const nameEl = document.getElementById('sp-name'), lvEl = document.getElementById('sp-level'), avEl = document.getElementById('sp-avatar'), tipEl = document.getElementById('side-tip-text');
    if (nameEl) nameEl.textContent = s.profile.name || 'صديقي';
    if (avEl) avEl.textContent = s.profile.avatar || '🦉';
    if (lvEl) { const lv = LEVELS.find(l => l.id === Store.currentLevel()); lvEl.textContent = lv ? `${lv.icon} ${lv.title}` : ''; }
    if (tipEl) tipEl.textContent = s.daily.xp >= s.goal ? 'هدف اليوم اكتمل! حافظ على السلسلة 🔥' : `فاضلك ${s.goal - s.daily.xp} XP لهدف النهارده`;
    App.updateInstallUI();
  },

  render() {
    if (!Store.state) return;
    if (Views._cleanup) { try { Views._cleanup(); } catch (_) {} Views._cleanup = null; }
    UI.closeModal();
    Speech.cancelListen(); Speech.stop();
    Speech.stop();
    const raw = location.hash.replace(/^#\/?/, '');
    const parts = raw.split('/');
    let route = parts[0] || 'home';
    const param = parts[1] ? decodeURIComponent(parts[1]) : null;
    const valid = ['home', 'path', 'review', 'words', 'library', 'story', 'exam', 'speak', 'chat', 'guide', 'stats', 'lesson', 'placement', 'onboarding'];
    if (!valid.includes(route)) route = 'home';

    const app = document.getElementById('app');
    const s = Store.state;

    if (!s.onboarded) {
      route = 'onboarding';
      if (location.hash !== '#/onboarding') history.replaceState(null, '', '#/onboarding');
      document.body.classList.remove('focus-mode');
      app.innerHTML = '<div id="view" class="view"></div>';
      Views.onboarding(document.getElementById('view'));
      return;
    }
    if (route === 'onboarding') {
      history.replaceState(null, '', '#/home');
      route = 'home';
    }
    document.body.classList.remove('onboarding-mode');
    App.ensureShell();
    document.body.classList.toggle('focus-mode', route === 'lesson');
    // fresh #view element on every render — drops delegated listeners of the previous view
    let view = document.getElementById('view');
    if (view && view.parentNode) {
      const fresh = document.createElement('main');
      fresh.id = 'view'; fresh.className = 'view'; fresh.tabIndex = -1;
      view.parentNode.replaceChild(fresh, view);
      view = fresh;
    }

    // nav active state
    const navId = route === 'lesson' ? 'path' : route === 'placement' ? 'path' : (route === 'story' || route === 'exam') ? 'library' : route;
    U.qsa('.nav-item').forEach(a => a.classList.toggle('active', a.dataset.nav === navId));
    const titleEl = document.getElementById('topbar-title');
    if (titleEl) titleEl.textContent = App.titles[route] || 'LingoAI';
    App.updateHud();
    const sb = document.getElementById('sidebar'); if (sb) sb.classList.remove('open');

    try {
      if (route === 'lesson') Views.lesson(view, param);
      else if (route === 'speak' && param) Views.speakDetail(view, param);
      else if (typeof Views[route] === 'function') Views[route](view, param);
      else Views.home(view);
    } catch (err) {
      console.error(err);
      view.innerHTML = `<div class="page"><div class="card empty-state"><div class="big-emoji">😵</div><h2>حصل خطأ غير متوقع</h2><p class="muted">${U.esc(err.message || String(err))}</p><a class="btn btn-primary" href="#/home">العودة للرئيسية</a></div></div>`;
    }
    App.bindViewScroll && App.bindViewScroll();
    window.scrollTo(0, 0);
    const vw = document.querySelector('.view'); if (vw) vw.scrollTop = 0;
  }
};
window.App = App;
window.addEventListener('DOMContentLoaded', () => App.init());
