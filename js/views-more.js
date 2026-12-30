/* ============ Views: Stats, Guide, Onboarding, Placement, Settings ============ */
window.Views = window.Views || {};

/* ---------------- STATS ---------------- */
Views.stats = function (el) {
  const s = Store.state;
  Store.syncHearts();
  const totalAnswers = s.stats.correct + s.stats.wrong;
  const acc = totalAnswers ? Math.round(s.stats.correct / totalAnswers * 100) : 0;
  const today = U.todayStr();
  const wd = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = U.addDays(today, -i);
    const [y, m, dd] = d.split('-').map(Number);
    const xp = d === today ? s.daily.xp : (s.weekXp[d] || 0);
    days.push({ d, label: wd[new Date(y, m - 1, dd).getDay()], xp, isToday: d === today });
  }
  const maxXp = Math.max(s.goal, ...days.map(x => x.xp), 10);
  const skillKeys = ['vocab', 'listening', 'speaking', 'writing', 'grammar'];
  const skillIcons = { vocab: '📚', listening: '👂', speaking: '🎙️', writing: '✍️', grammar: '🧩' };
  const unlocked = Object.keys(s.achievements).length;
  const earnedBadges = [];

  el.innerHTML = `
  <div class="page">
    <div class="page-head">
      <div>
        <h1>📊 تقدمي</h1>
        <p class="muted">صورة واضحة لكل خطوة — XP، الدقة، المهارات، والإنجازات.</p>
      </div>
      <span class="badge badge-soft">المستوى الحالي: ${Store.currentLevel()}</span>
    </div>

    <div class="stat-cards">
      <div class="stat-card accent"><div class="sc-num">${s.xp}</div><div class="sc-label">إجمالي XP</div></div>
      <div class="stat-card"><div class="sc-num">${Store.effectiveStreak()} 🔥</div><div class="sc-label">السلسلة الحالية (الأفضل: ${s.bestStreak || 0})</div></div>
      <div class="stat-card"><div class="sc-num">${acc}%</div><div class="sc-label">الدقة العامة (${totalAnswers} إجابة)</div></div>
      <div class="stat-card"><div class="sc-num">${Object.keys(s.srs).length}</div><div class="sc-label">كلمة وجملة في الذاكرة</div></div>
    </div>

    <div class="home-grid-2">
      <div class="card">
        <div class="card-head"><h3>📈 نشاط آخر 7 أيام</h3><span class="muted small">الهدف: ${s.goal} XP يومياً</span></div>
        <div class="chart">
          <div class="chart-goal" style="bottom:${Math.round(s.goal / maxXp * 100)}%"><span>الهدف</span></div>
          ${days.map(d => `<div class="chart-col">
            <div class="chart-val">${d.xp || ''}</div>
            <div class="chart-bar-wrap"><div class="chart-bar ${d.isToday ? 'today' : ''} ${d.xp >= s.goal ? 'met' : ''}" style="height:${Math.max(2, Math.round(d.xp / maxXp * 100))}%"></div></div>
            <div class="chart-label">${d.label}</div>
          </div>`).join('')}
        </div>
        <div class="muted small" style="margin-top:8px">إجمالي الأسبوع: <b>${days.reduce((a, b) => a + b.xp, 0)} XP</b> • دروس مكتملة: <b>${s.stats.totalLessons}</b> • محادثات: <b>${s.stats.dialogues || 0}</b></div>
      </div>

      <div class="card">
        <div class="card-head"><h3>🧠 خريطة المهارات</h3><span class="muted small">دقة كل مهارة</span></div>
        <div class="skills-list">
          ${skillKeys.map(k => {
            const v = s.skills[k] || { c: 0, w: 0 };
            const tot = v.c + v.w;
            const p = tot ? Math.round(v.c / tot * 100) : 0;
            return `<div class="skill-row">
              <div class="skill-name">${skillIcons[k]} ${Engine.skillLabel(k)}</div>
              <div class="bar"><div class="bar-fill ${p >= 80 ? 'good' : p >= 55 ? 'mid' : 'low'}" style="width:${tot ? p : 0}%"></div></div>
              <div class="skill-val">${tot ? p + '%' : '—'}<small>${tot ? `(${v.c}/${tot})` : 'لسه'}</small></div>
            </div>`;
          }).join('')}
        </div>
        <div class="muted small" style="margin-top:10px">الإجابات الأصح من أول مرة: <b>${s.stats.correct}</b> • الأخطاء: <b>${s.stats.wrong}</b> • دروس مثالية: <b>${s.stats.perfectLessons}</b></div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>🏅 الإنجازات</h3><span class="muted small">${unlocked} من ${ACHIEVEMENTS.length} • 💎 ${s.gems} جوهرة</span></div>
      <div class="badge-grid">
        ${ACHIEVEMENTS.map(a => {
          const got = !!s.achievements[a.id];
          if (got) earnedBadges.push(a);
          return `<div class="badge-card ${got ? 'got' : 'locked'}">
            <div class="badge-ico">${got ? a.icon : '🔒'}</div>
            <div class="badge-title">${U.esc(a.title)}</div>
            <div class="badge-desc">${U.esc(a.desc)}</div>
            <div class="badge-reward">${got ? '✅ مكتسب' : '+ ' + a.gems + ' 💎'}</div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;
};

/* ---------------- GUIDE (Grammar + Dictionary) ---------------- */
Views.guide = function (el) {
  const s = Store.state;
  let tab = Views._guideTab || 'grammar';
  let query = '';

  el.innerHTML = `
  <div class="page">
    <div class="page-head">
      <div>
        <h1>📚 القواعد والقاموس</h1>
        <p class="muted">مرجعك الكامل: كل قواعد المنهج مشروحة بالعربي، وقاموس ناطق لكل الكلمات.</p>
      </div>
    </div>
    <div class="tabs" id="guide-tabs">
      <button class="tab ${tab === 'grammar' ? 'active' : ''}" data-tab="grammar" type="button">🧩 القواعد (${Store.allLessons.length})</button>
      <button class="tab ${tab === 'dict' ? 'active' : ''}" data-tab="dict" type="button">📖 القاموس الناطق (${Store.vocabIndex ? Store.vocabIndex.length : (Store.buildVocabIndex(), Store.vocabIndex.length)})</button>
    </div>
    <div id="guide-content"></div>
  </div>`;

  const content = el.querySelector('#guide-content');
  el.querySelector('#guide-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    tab = b.dataset.tab; Views._guideTab = tab;
    U.qsa('#guide-tabs .tab', el).forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    renderTab();
  });

  function renderGrammar() {
    let html = '';
    for (const lv of LEVELS) {
      const items = Store.allLessons.filter(x => x.unit.level === lv.id);
      html += `<div class="guide-level"><h3 style="color:${lv.color}">${lv.icon} ${lv.title}</h3>`;
      for (const it of items) {
        const g = it.lesson.grammar;
        html += `<details class="grammar-card">
          <summary><span class="g-lvl" style="background:${lv.color}">${lv.id}</span><b>${U.esc(g.title)}</b><span class="muted small g-lesson">${U.esc(it.lesson.title)}</span></summary>
          <div class="grammar-body">
            <p>${U.esc(g.explain)}</p>
            <div class="examples">
              ${(g.examples || []).map(ex => `<div class="example-row"><span class="en" dir="ltr">${U.esc(ex)}</span><button class="speaker-mini" data-say="${U.esc(ex)}" type="button">🔊</button></div>`).join('')}
            </div>
            <button class="btn btn-mini-soft" data-route="#/lesson/${it.lesson.id}" type="button">📘 افتح الدرس: ${U.esc(it.lesson.title)}</button>
          </div>
        </details>`;
      }
      html += `</div>`;
    }
    content.innerHTML = html;
  }

  function renderDict() {
    content.innerHTML = `
      <div class="dict-search"><input id="dict-q" class="input" type="search" placeholder="ابحث بالعربي أو الإنجليزي... (مثال: coffee أو قهوة)" value="${U.esc(query)}" autocomplete="off"/>
      <span class="muted small" id="dict-count"></span></div>
      <div class="vocab-list" id="dict-list"></div>`;
    const q = content.querySelector('#dict-q');
    const list = content.querySelector('#dict-list');
    const count = content.querySelector('#dict-count');
    function paint() {
      const res = Store.searchVocab(query, 200);
      count.textContent = `${res.length} كلمة`;
      list.innerHTML = res.map(v => {
        const key = Store.srsKey('w', v.lessonId, v.en);
        const it = s.srs[key];
        const status = it ? (it.interval >= 3 * 86400000 ? '<span class="pill pill-green">⭐ متقنة</span>' : '<span class="pill pill-amber">📖 قيد التعلم</span>') : '<span class="pill">جديدة</span>';
        return `<div class="vocab-row">
          <div class="v-en en" dir="ltr">${U.esc(v.en)}</div>
          <button class="speaker-mini" data-say="${U.esc(v.en)}" type="button">🔊</button>
          <div class="v-ar">${U.esc(v.ar)}</div>
          <div class="v-meta"><span class="pill">${v.level}</span>${status}</div>
        </div>`;
      }).join('') || '<div class="empty-inline">مفيش نتائج مطابقة — جرّب كلمة تانية.</div>';
    }
    paint();
    q.addEventListener('input', () => { query = q.value; paint(); });
  }

  function renderTab() {
    if (tab === 'dict') { Store.buildVocabIndex(); renderDict(); } else renderGrammar();
  }
  renderTab();
};

/* ---------------- ONBOARDING ---------------- */
Views.onboarding = function (el) {
  const draft = { name: '', avatar: '🦉', goal: 30, step: 0, testIdx: 0, score: 0, answers: [], picked: null };
  const avatars = ['🦉', '🦊', '🐼', '🐯', '🚀', '🌟', '🎓', '🏆'];
  const goals = [
    { v: 10, t: 'هادئ', d: '5 دقايق يومياً', icon: '🌙' },
    { v: 20, t: 'منتظم', d: '10 دقايق يومياً', icon: '☀️' },
    { v: 30, t: 'موصى به', d: '15 دقيقة يومياً', icon: '🚀' },
    { v: 50, t: 'صاروخ', d: '25 دقيقة يومياً', icon: '🔥' }
  ];
  el.parentElement && el.parentElement.classList.add('onboarding-wrap');

  function complete() {
    const st = Store.state;
    st.onboarded = true;
    st.profile.name = draft.name.trim() || 'صديقي';
    st.profile.avatar = draft.avatar;
    st.goal = draft.goal;
    st.hearts = 5; st.heartsAt = Date.now();
    Store.makeQuests();
    Store.save(); Store.saveNow();
    document.body.classList.remove('onboarding-mode');
    App.navigate('#/home');
    UI.confetti(80);
  }

  function finishTest() {
    const total = window.PLACEMENT.length;
    const frac = draft.score / total;
    let level = 'A1';
    if (frac >= 0.8) level = 'C1';
    else if (frac >= 0.62) level = 'B2';
    else if (frac >= 0.45) level = 'B1';
    else if (frac >= 0.25) level = 'A2';
    draft.level = level;
    Store.state.placement.score = draft.score;
    Store.applyPlacement(level);
    Store.save();
    draft.step = 4;
    render();
  }

  function render() {
    document.body.classList.add('onboarding-mode');
    if (draft.step === 0) {
      el.innerHTML = `<div class="onboard-card">
        <div class="onboard-logo">🦉</div>
        <div class="onboard-brand">LingoAI</div>
        <h1>اتعلم إنجليزي بذكاء — من الصفر للاحتراف</h1>
        <p class="muted">مسار متكامل A1 → C1 • مدرّب ذكي يشرح بالعربي • محادثات بالنطق • مراجعة متباعدة تثبّت كل كلمة • يعمل بدون إنترنت.</p>
        <div class="onboard-features">
          <span>🎯 دروس تفاعلية</span><span>🤖 مدرّب ذكي</span><span>🎙️ نطق ومحادثة</span><span>🔁 مراجعة ذكية</span>
        </div>
        <label class="field-label" for="ob-name">اسمك إيه؟</label>
        <input id="ob-name" class="input input-lg" type="text" placeholder="اكتب اسمك..." maxlength="24" value="${U.esc(draft.name)}" autocomplete="off"/>
        <div class="field-label">اختار شخصيتك</div>
        <div class="avatar-pick" id="ob-avatars">
          ${avatars.map(a => `<button type="button" class="avatar-opt ${a === draft.avatar ? 'active' : ''}" data-av="${a}">${a}</button>`).join('')}
        </div>
        <button class="btn btn-primary btn-lg btn-block" id="ob-next" type="button" ${draft.name.trim() ? '' : 'disabled'}>يلا نبدأ 🚀</button>
      </div>`;
      const name = el.querySelector('#ob-name');
      name.addEventListener('input', () => { draft.name = name.value; el.querySelector('#ob-next').disabled = !draft.name.trim(); });
      name.addEventListener('keydown', (e) => { if (e.key === 'Enter' && draft.name.trim()) { draft.step = 1; render(); } });
      el.querySelector('#ob-avatars').addEventListener('click', (e) => {
        const b = e.target.closest('[data-av]'); if (!b) return;
        draft.avatar = b.dataset.av;
        U.qsa('.avatar-opt', el).forEach(x => x.classList.toggle('active', x.dataset.av === draft.avatar));
      });
      el.querySelector('#ob-next').onclick = () => { if (draft.name.trim()) { draft.step = 1; render(); } };
      setTimeout(() => name.focus({ preventScroll: true }), 50);
    } else if (draft.step === 1) {
      el.innerHTML = `<div class="onboard-card">
        <div class="ob-step">خطوة 2 من 3</div>
        <h1>إيه هدفك اليومي؟</h1>
        <p class="muted">هنبني عليك خطة ومهام يومية على مقاس هدفك. تقدر تغيّره في أي وقت.</p>
        <div class="goal-options" id="ob-goals">
          ${goals.map(g => `<button type="button" class="goal-opt ${g.v === draft.goal ? 'active' : ''}" data-goal="${g.v}">
            <span class="go-ico">${g.icon}</span>
            <span class="go-txt"><b>${g.t}</b><small>${g.d}</small></span>
            <span class="go-xp">${g.v} XP</span>
          </button>`).join('')}
        </div>
        <button class="btn btn-primary btn-lg btn-block" id="ob-next" type="button">التالي</button>
      </div>`;
      el.querySelector('#ob-goals').addEventListener('click', (e) => {
        const b = e.target.closest('[data-goal]'); if (!b) return;
        draft.goal = Number(b.dataset.goal);
        U.qsa('.goal-opt', el).forEach(x => x.classList.toggle('active', Number(x.dataset.goal) === draft.goal));
      });
      el.querySelector('#ob-next').onclick = () => { draft.step = 2; render(); };
    } else if (draft.step === 2) {
      el.innerHTML = `<div class="onboard-card">
        <div class="ob-step">خطوة 3 من 3</div>
        <h1>تعرف مستواك الحالي؟</h1>
        <p class="muted">اختبار سريع من 16 سؤال يحدد مستواك (A1–C1) في دقيقتين، ونفتحلك المسار من مكانك الصح. أو ابدأ من الصفر.</p>
        <button class="btn btn-primary btn-lg btn-block" id="ob-test" type="button">🧭 ابدأ اختبار تحديد المستوى</button>
        <button class="btn btn-soft btn-lg btn-block" id="ob-zero" type="button">🌱 أبدأ من الصفر — مستوى A1</button>
        <div class="muted small" style="text-align:center">الاختبار مش إجباري — تقدر تعمله في أي وقت من صفحة المسار.</div>
      </div>`;
      el.querySelector('#ob-test').onclick = () => { draft.step = 3; draft.testIdx = 0; draft.score = 0; render(); };
      el.querySelector('#ob-zero').onclick = complete;
    } else if (draft.step === 3) {
      const qs = window.PLACEMENT;
      const q = qs[draft.testIdx];
      el.innerHTML = `<div class="onboard-card onboard-test">
        <div class="test-top"><div class="ob-step">سؤال ${draft.testIdx + 1} من ${qs.length}</div><span class="pill">${q.level}</span></div>
        <div class="bar bar-lg"><div class="bar-fill" style="width:${Math.round(draft.testIdx / qs.length * 100)}%"></div></div>
        <h2 class="test-q">${U.esc(q.q)}</h2>
        <div class="options options-test" id="ob-options">
          ${q.options.map((o, i) => `<button class="option" type="button" data-i="${i}"><span class="opt-key">${i + 1}</span><span class="opt-text" dir="auto">${U.esc(o)}</span></button>`).join('')}
        </div>
      </div>`;
      let locked = false;
      el.querySelector('#ob-options').addEventListener('click', (e) => {
        const b = e.target.closest('.option'); if (!b || locked) return;
        locked = true;
        const i = Number(b.dataset.i);
        const ok = i === q.a;
        if (ok) draft.score++;
        draft.answers.push({ q: draft.testIdx, chosen: i, ok });
        U.qsa('#ob-options .option', el).forEach((x, idx) => {
          x.disabled = true;
          if (idx === q.a) x.classList.add('correct');
          else if (idx === i) x.classList.add('wrong');
        });
        setTimeout(() => {
          draft.testIdx++;
          if (draft.testIdx >= qs.length) finishTest(); else { render(); }
        }, 420);
      });
    } else if (draft.step === 4) {
      const lv = LEVELS.find(l => l.id === draft.level) || LEVELS[0];
      const total = window.PLACEMENT.length;
      el.innerHTML = `<div class="onboard-card" style="--lv:${lv.color}">
        <div class="result-emoji">${lv.icon}</div>
        <div class="ob-step">نتيجة اختبار تحديد المستوى</div>
        <h1>مستواك: ${lv.title}</h1>
        <div class="level-result-box"><b>${draft.score} / ${total}</b><span>إجابات صحيحة</span><div class="bar"><div class="bar-fill" style="width:${Math.round(draft.score / total * 100)}%;background:${lv.color}"></div></div></div>
        <p class="muted">${lv.desc}. المستويات الأقل من مستواك اتسجلت كمُجتازة، وهتبدأ رحلتك من مستوى ${lv.id} مباشرة.</p>
        <button class="btn btn-primary btn-lg btn-block" id="ob-finish" type="button">يلا نبدأ رحلتي 🚀</button>
      </div>`;
      el.querySelector('#ob-finish').onclick = complete;
    }
  }
  render();
};

/* ---------------- PLACEMENT (from Path) ---------------- */
Views.placement = function (el) {
  const qs = window.PLACEMENT;
  let idx = 0, score = 0, locked = false;
  const render = () => {
    if (idx >= qs.length) {
      const frac = score / qs.length;
      let level = 'A1';
      if (frac >= 0.8) level = 'C1'; else if (frac >= 0.62) level = 'B2'; else if (frac >= 0.45) level = 'B1'; else if (frac >= 0.25) level = 'A2';
      const lv = LEVELS.find(l => l.id === level);
      Store.state.placement.score = score;
      Store.applyPlacement(level);
      Store.save();
      el.innerHTML = `<div class="page"><div class="card empty-state" style="--lv:${lv.color}">
        <div class="result-emoji">${lv.icon}</div>
        <h1>مستواك المقترح: ${lv.title}</h1>
        <p class="muted">${score} من ${qs.length} إجابة صحيحة — ${lv.desc}. المستويات الأقل تم اجتيازها تلقائياً.</p>
        <div class="result-actions"><a class="btn btn-primary btn-lg" href="#/path">شوف مساري 🗺️</a><a class="btn btn-soft btn-lg" href="#/home">الرئيسية</a></div>
      </div></div>`;
      UI.confetti(80);
      return;
    }
    const q = qs[idx];
    el.innerHTML = `<div class="page placement-page">
      <div class="onboard-card onboard-test">
        <div class="test-top"><div class="ob-step">اختبار تحديد المستوى — سؤال ${idx + 1} من ${qs.length}</div><span class="pill">${q.level}</span></div>
        <div class="bar bar-lg"><div class="bar-fill" style="width:${Math.round(idx / qs.length * 100)}%"></div></div>
        <h2 class="test-q">${U.esc(q.q)}</h2>
        <div class="options options-test" id="pl-options">
          ${q.options.map((o, i) => `<button class="option" type="button" data-i="${i}"><span class="opt-key">${i + 1}</span><span class="opt-text" dir="auto">${U.esc(o)}</span></button>`).join('')}
        </div>
        <a href="#/path" class="muted small">إلغاء والرجوع للمسار</a>
      </div>
    </div>`;
    el.querySelector('#pl-options').addEventListener('click', (e) => {
      const b = e.target.closest('.option'); if (!b || locked) return;
      locked = true;
      const i = Number(b.dataset.i);
      if (i === q.a) score++;
      U.qsa('#pl-options .option', el).forEach((x, xi) => { x.disabled = true; if (xi === q.a) x.classList.add('correct'); else if (xi === i) x.classList.add('wrong'); });
      setTimeout(() => { locked = false; idx++; render(); }, 420);
    });
  };
  render();
};

/* ---------------- SETTINGS MODAL ---------------- */
window.applyTheme = function () {
  const t = (Store.state.settings && Store.state.settings.theme) || 'light';
  document.documentElement.setAttribute('data-theme', t);
};

window.openSettings = function () {
  const s = Store.state, st = s.settings;
  const avatars = ['🦉', '🦊', '🐼', '🐯', '🚀', '🌟', '🎓', '🏆'];
  const shareLink = U.shareLink();
  const shareUrl = shareLink || `${location.origin}${location.pathname}`;
  const m = UI.modal(`
    <div class="modal-head"><h3>⚙️ الإعدادات</h3><button class="icon-btn" data-close-modal type="button">✕</button></div>
    <div class="modal-body settings-body">
      <div class="set-section">
        <h4>الحساب والهدف</h4>
        <div class="set-row"><label>الاسم</label><input class="input" id="set-name" type="text" value="${U.esc(s.profile.name)}" maxlength="24"/></div>
        <div class="set-row"><label>الشخصية</label><div class="avatar-pick" id="set-avatars">${avatars.map(a => `<button type="button" class="avatar-opt ${a === s.profile.avatar ? 'active' : ''}" data-av="${a}">${a}</button>`).join('')}</div></div>
        <div class="set-row"><label>الهدف اليومي (XP)</label><input class="input" id="set-goal" type="number" min="10" max="200" step="5" value="${s.goal}"/></div>
        <div class="set-row check-row"><label for="set-unlimited">♾️ قلوب لا نهائية (بدون خسارة قلوب)</label><input type="checkbox" id="set-unlimited" ${s.unlimitedHearts ? 'checked' : ''}/></div>
      </div>
      <div class="set-section">
        <h4>المظهر والصوت</h4>
        <div class="set-row"><label>السِمة</label>
          <div class="seg" id="set-theme">
            <button type="button" class="seg-btn ${st.theme !== 'dark' ? 'active' : ''}" data-theme="light">☀️ فاتح</button>
            <button type="button" class="seg-btn ${st.theme === 'dark' ? 'active' : ''}" data-theme="dark">🌙 داكن</button>
          </div>
        </div>
        <div class="set-row check-row"><label for="set-sound">🔊 المؤثرات الصوتية</label><input type="checkbox" id="set-sound" ${st.sound !== false ? 'checked' : ''}/></div>
        <div class="set-row"><label>سرعة النطق <span id="rate-val">${st.ttsRate || 0.9}</span></label><input type="range" id="set-rate" min="0.6" max="1.2" step="0.05" value="${st.ttsRate || 0.9}"/></div>
      </div>
      <div class="set-section">
        <h4>🤖 الذكاء الاصطناعي (اختياري)</h4>
        <p class="muted small">اربط مفتاح OpenAI-compatible عشان تحصل على محادثة ذكاء اصطناعي مفتوحة مع المدرّب. المفتاح بيتخزن على جهازك فقط.</p>
        <div class="set-row"><label>API Key</label><input class="input" id="set-key" type="password" placeholder="sk-..." value="${U.esc(st.aiKey || '')}" autocomplete="off"/></div>
        <div class="set-row"><label>Base URL</label><input class="input" id="set-base" type="text" dir="ltr" value="${U.esc(st.aiBase || 'https://api.openai.com/v1')}"/></div>
        <div class="set-row"><label>Model</label><input class="input" id="set-model" type="text" dir="ltr" value="${U.esc(st.aiModel || 'gpt-4o-mini')}"/></div>
        ${Store.storageMode !== 'server' ? '<p class="muted small">📦 في نسخة الويب المستقلة (بدون الخادم المحلي) بيتصل المدرّب بالمزوّد مباشرة من المتصفح — لازم المزوّد يسمح بـ CORS.</p>' : ''}
      </div>
      <div class="set-section" id="set-mobile">
        <h4>📱 التطبيق على الجوال والمشاركة</h4>
        <p class="muted small">ثبّت LingoAI على شاشة جهازك كتطبيق مستقل (يعمل أوفلاين)، أو ابعت الرابط لصحابك.</p>
        <div class="backup-actions">
          <button class="btn btn-soft" id="set-install" type="button">📲 تثبيت التطبيق</button>
          <button class="btn btn-soft" id="set-share-app" type="button">📤 مشاركة التطبيق</button>
          <button class="btn btn-soft" id="set-copy-link" type="button">📋 نسخ الرابط</button>
        </div>
        <div class="set-row" style="margin-top:10px"><label>رابط التطبيق</label><input class="input en" dir="ltr" id="set-link" type="text" readonly value="${U.esc(shareUrl)}"/></div>
        <div class="muted small backup-hint" id="set-link-hint">${shareLink
          ? '🔗 شارك الرابط ده — أي حد يفتحه يقدر يثبّت التطبيق ويستخدمه على جهازه.'
          : '🔗 ده رابط محلي بيشتغل على الكمبيوتر ده بس. للجوال: شغّل <b>Share on Phone.bat</b> (نفس الواي فاي) أو انشر نسخة الويب أونلاين.'}${Store.storageMode !== 'server' ? '<br>📦 نسخة ويب مستقلة: تقدمك محفوظ في متصفح الجهاز ده — صدّر نسخة احتياطية قبل مسح بيانات المتصفح.' : ''}</div>
      </div>
      <div class="set-section">
        <h4>💾 النسخ الاحتياطي ونقل التقدم</h4>
        <p class="muted small">صدّر كل تقدمك (الدروس، الكلمات، الجواهر، الإنجازات…) في ملف واحد، وانقله لجهاز تاني أو احتفظ بيه كنسخة احتياطية.</p>
        <div class="backup-actions">
          <button class="btn btn-soft" id="set-export" type="button">⬇️ تصدير التقدم (JSON)</button>
          <button class="btn btn-soft" id="set-share-backup" type="button">📤 مشاركة النسخة</button>
          <button class="btn btn-soft" id="set-import" type="button">⬆️ استيراد من ملف</button>
          <input type="file" id="set-import-file" accept="application/json,.json" class="hidden"/>
        </div>
        <div class="muted small backup-hint" id="set-backup-hint"></div>
      </div>
      <div class="set-section danger-zone">
        <button class="btn btn-danger-soft" id="set-reset" type="button">🗑️ إعادة تعيين كل التقدم</button>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-ghost" data-close-modal type="button">إلغاء</button>
      <button class="btn btn-primary" id="set-save" type="button">حفظ التغييرات</button>
    </div>
  `, { wide: true });

  let theme = st.theme || 'light';
  let avatar = s.profile.avatar || '🦉';
  m.el.querySelector('#set-avatars').addEventListener('click', (e) => {
    const b = e.target.closest('[data-av]'); if (!b) return;
    avatar = b.dataset.av;
    U.qsa('#set-avatars .avatar-opt', m.el).forEach(x => x.classList.toggle('active', x.dataset.av === avatar));
  });
  m.el.querySelector('#set-theme').addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme]'); if (!b) return;
    theme = b.dataset.theme;
    U.qsa('#set-theme .seg-btn', m.el).forEach(x => x.classList.toggle('active', x.dataset.theme === theme));
    document.documentElement.setAttribute('data-theme', theme);
  });
  const rate = m.el.querySelector('#set-rate');
  rate.addEventListener('input', () => { m.el.querySelector('#rate-val').textContent = rate.value; });

  m.el.querySelector('#set-save').onclick = () => {
    s.profile.name = m.el.querySelector('#set-name').value.trim() || 'صديقي';
    s.profile.avatar = avatar;
    s.goal = U.clamp(Number(m.el.querySelector('#set-goal').value) || 30, 10, 200);
    s.unlimitedHearts = m.el.querySelector('#set-unlimited').checked;
    s.settings.theme = theme;
    s.settings.sound = m.el.querySelector('#set-sound').checked;
    s.settings.ttsRate = Number(rate.value) || 0.9;
    s.settings.aiKey = m.el.querySelector('#set-key').value.trim();
    s.settings.aiBase = m.el.querySelector('#set-base').value.trim() || 'https://api.openai.com/v1';
    s.settings.aiModel = m.el.querySelector('#set-model').value.trim() || 'gpt-4o-mini';
    if (s.quests.date !== U.todayStr()) Store.makeQuests();
    Store.save(); Store.saveNow();
    applyTheme();
    UI.closeModal();
    UI.toast('✅ تم حفظ الإعدادات', 'success');
    App.render();
  };
  const backupHint = m.el.querySelector('#set-backup-hint');
  const stamp = () => {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  };
  const doExport = () => {
    const payload = Store.exportPayload();
    const ok = U.download(`LingoAI-backup-${stamp()}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    const nLessons = Object.values(Store.state.lessons || {}).filter(x => x && x.done).length;
    backupHint.textContent = ok ? `✅ اتصدّر ${nLessons} درس و ${Object.keys(Store.state.srs || {}).length} عنصر مراجعة — احتفظ بالملف في مكان آمن.` : '❌ المتصفح منع التصدير — جرّب من متصفح تاني.';
    if (ok) { UI.toast('⬇️ تم تصدير نسخة احتياطية من تقدمك', 'success'); Sound.play('xp'); }
  };
  m.el.querySelector('#set-export').onclick = doExport;
  m.el.querySelector('#set-share-backup').onclick = async () => {
    const payload = Store.exportPayload();
    const fname = `LingoAI-backup-${stamp()}.json`;
    const content = JSON.stringify(payload, null, 2);
    const res = await U.share({
      title: 'نسخة احتياطية LingoAI',
      text: 'نسخة احتياطية من تقدمي في LingoAI — استوردها من الإعدادات ← النسخ الاحتياطي.',
      file: { name: fname, content, mime: 'application/json' }
    });
    if (res === 'shared') { backupHint.textContent = '✅ اتشاركت النسخة الاحتياطية.'; return; }
    if (res === 'cancelled') return;
    // no file sharing available on this device → normal download
    doExport();
  };
  /* ---------- mobile + sharing section ---------- */
  const installBtn = m.el.querySelector('#set-install');
  const syncInstallBtn = () => { if (!installBtn) return; installBtn.textContent = App.isStandalone() ? '✅ التطبيق مثبّت' : (App.deferredInstall ? '📲 تثبيت التطبيق' : '📲 كيفية التثبيت على جهازك'); };
  syncInstallBtn();
  if (installBtn) installBtn.onclick = () => { UI.closeModal(); App.promptInstall(); };
  m.el.querySelector('#set-share-app').onclick = () => { App.shareApp(); };
  const linkInput = m.el.querySelector('#set-link');
  if (linkInput) linkInput.addEventListener('focus', () => { try { linkInput.select(); } catch (_) {} });
  m.el.querySelector('#set-copy-link').onclick = async () => {
    const ok = await U.copy(shareUrl);
    UI.toast(ok ? '📋 اتنسخ رابط التطبيق' : '⚠️ مش قادر أنسخ الرابط — انسخه من الخانة يدوياً', ok ? 'success' : 'info');
  };
  const importFile = m.el.querySelector('#set-import-file');
  m.el.querySelector('#set-import').onclick = () => { importFile.value = ''; importFile.click(); };
  importFile.addEventListener('change', () => {
    const file = importFile.files && importFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = Store.normalizeImport(String(reader.result || ''));
      if (!parsed.ok) { UI.toast('⚠️ ' + parsed.error, 'info', 4200); backupHint.textContent = '❌ ' + parsed.error; return; }
      const sm = parsed.summary;
      const cur = Store.state;
      const curLessons = Object.values(cur.lessons || {}).filter(x => x && x.done).length;
      const ok = window.confirm(
        `نسخة احتياطية: ${sm.name}\n` +
        `• ${sm.lessonsDone} درس مكتمل • ${sm.words} عنصر مراجعة • ${sm.xp} XP • مستوى ${sm.level}\n` +
        (sm.exportedAt ? `• تاريخ التصدير: ${U.fmtDate(sm.exportedAt)}\n` : '') +
        `\n⚠️ هيحل محل تقدمك الحالي (${curLessons} درس • ${cur.xp} XP). متأكد؟`
      );
      if (!ok) { backupHint.textContent = 'تم إلغاء الاستيراد — تقدمك الحالي زي ما هو.'; return; }
      const r = Store.importState(parsed.state);
      if (!r.ok) { UI.toast('⚠️ ' + r.error, 'info', 4200); return; }
      applyTheme();
      UI.closeModal();
      App.render();
      UI.toast(`✅ تم استيراد التقدم: ${sm.lessonsDone} درس و ${sm.xp} XP — أهلاً بيك تاني!`, 'success', 4200);
    };
    reader.onerror = () => { UI.toast('⚠️ مش قادر أقرأ الملف', 'info'); };
    reader.readAsText(file, 'utf-8');
  });
  m.el.querySelector('#set-reset').onclick = async () => {
    const ok = await UI.confirm('إعادة تعيين كل التقدم؟', 'هيتحذف كل شيء: الدروس، XP، السلاسل، الكلمات، الإعدادات. مش هينفع ترجع.', 'امسح كل شيء', true);
    if (!ok) return;
    UI.closeModal();
    Store.reset();
    applyTheme();
    document.body.classList.remove('onboarding-mode');
    App.navigate('#/onboarding');
    App.render();
    UI.toast('تمت إعادة التعيين — بداية جديدة!', 'info');
  };
};
