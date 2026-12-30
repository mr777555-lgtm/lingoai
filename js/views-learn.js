/* ============ Views: Home, Path, Lesson player, Review ============ */
window.Views = window.Views || {};

Views.en = function (t) { return `<bdi class="en" dir="ltr">${U.esc(t)}</bdi>`; };

Views.ring = function (pct, size = 84, stroke = 8, color = 'var(--brand)') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--ring-bg)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
};

/* ================= HOME ================= */
Views.home = function (el) {
  const s = Store.state;
  const sum = Store.summary();
  const rec = AI.recommend();
  const streak = Store.effectiveStreak();
  const pct = Math.min(100, Math.round(s.daily.xp / s.goal * 100));
  const due = Store.srsDue().length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'صباح الخير' : hour < 18 ? 'مساء الخير' : 'مساء الخير';
  const name = s.profile.name || 'يا بطل';
  const lv = LEVELS.find(l => l.id === sum.level) || LEVELS[0];
  const lp = sum.levelProgress;
  const quests = s.quests.list || [];
  const weak = Engine.weakestSkill();

  el.innerHTML = `
  <div class="page home-page">
    <div class="hero-row">
      <div>
        <div class="hello">${greet} يا ${U.esc(name)} <span class="wave">👋</span></div>
        <div class="sub-hello">${AI.dailyTip()}</div>
      </div>
      <div class="level-pill" style="--lv:${lv.color}">${lv.icon} مستوى ${lv.id} ${sum.level === 'C1' ? '' : ''}</div>
    </div>

    <div class="home-grid">
      <div class="card continue-card">
        <div class="continue-top">
          <div class="continue-icon">${rec.icon}</div>
          <div class="continue-text">
            <div class="eyebrow">خطوتك التالية</div>
            <h2>${U.esc(rec.title)}</h2>
            <p>${U.esc(rec.desc)}</p>
          </div>
        </div>
        <div class="continue-actions">
          <a class="btn btn-primary btn-lg" href="${rec.route}">${U.esc(rec.cta)} ←</a>
          ${due > 0 && rec.kind !== 'review' ? `<a class="btn btn-soft" href="#/review">🔁 راجع ${due} عنصر</a>` : ''}
        </div>
      </div>

      <div class="card goal-card">
        <div class="ring-wrap">
          ${Views.ring(pct, 104, 10, pct >= 100 ? 'var(--success)' : 'var(--brand)')}
          <div class="ring-center"><b>${pct}%</b><span>هدف اليوم</span></div>
        </div>
        <div class="goal-info">
          <div class="eyebrow">الهدف اليومي</div>
          <div class="goal-num"><span dir="ltr"><b>${s.daily.xp}</b> / ${s.goal}</span> XP</div>
          <div class="goal-note">${pct >= 100 ? '🎉 هدف النهارده اكتمل!' : `فاضلك ${s.goal - s.daily.xp} XP عشان تحافظ على السلسلة`}</div>
          <div class="streak-line"><span class="flame">🔥</span> سلسلة <b>${streak}</b> ${streak === 1 ? 'يوم' : 'أيام'} ${streak > 0 ? '' : '— ابدأ النهارده!'}</div>
        </div>
      </div>
    </div>

    <div class="home-grid-2">
      <div class="card">
        <div class="card-head"><h3>🎯 مهام اليوم</h3><span class="muted small">${quests.filter(q => q.done).length}/${quests.length} مكتملة</span></div>
        <div class="quest-list">
          ${quests.map(q => `
            <div class="quest ${q.done ? 'done' : ''}">
              <div class="quest-icon">${q.done ? '✅' : q.icon}</div>
              <div class="quest-main">
                <div class="quest-title">${U.esc(q.title)}</div>
                <div class="bar"><div class="bar-fill" style="width:${Math.round(q.progress / q.target * 100)}%"></div></div>
              </div>
              <div class="quest-reward">${q.progress}/${q.target} <span>💎</span></div>
            </div>`).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>${lv.icon} تقدّم مستوى ${lv.id}</h3><span class="muted small">${lp.done}/${lp.total} درس</span></div>
        <div class="bar bar-lg"><div class="bar-fill" style="width:${lp.pct}%;background:${lv.color}"></div></div>
        <div class="mini-stats">
          <div class="mini-stat"><b>${s.stats.correct + s.stats.wrong ? Math.round(s.stats.correct / (s.stats.correct + s.stats.wrong) * 100) : 0}%</b><span>الدقة</span></div>
          <div class="mini-stat"><b>${Object.keys(s.srs).length}</b><span>كلمة وجملة</span></div>
          <div class="mini-stat"><b>${Store.srsMasteredCount()}</b><span>متقنة</span></div>
          <div class="mini-stat"><b>💎 ${s.gems}</b><span>جوهرات</span></div>
        </div>
        <div class="weak-line">${weak ? `🎯 أضعف مهارة: <b>${Engine.skillLabel(weak.skill)}</b> (${weak.accuracy}%)` : '🎯 كمّل درسين عشان أحلل مهاراتك'}</div>
      </div>
    </div>

    <div class="quick-row">
      <a class="quick-card" href="#/review"><span class="q-ico">🔁</span><span><b>المراجعة الذكية</b><small>${due ? `${due} عنصر مستحق النهارده` : 'كل حاجة متظبطة'}</small></span></a>
      <a class="quick-card" href="#/words"><span class="q-ico">📒</span><span><b>دفتر كلماتي</b><small>${Store.notebookWords().length} كلمة — ابحث وصدّر</small></span></a>
      <a class="quick-card" href="#/library"><span class="q-ico">📖</span><span><b>القصص والاختبارات</b><small>قصص متدرجة وشهادات مستوى</small></span></a>
      <a class="quick-card" href="#/speak"><span class="q-ico">🎙️</span><span><b>محادثات واقعية</b><small>اتكلم في مواقف الحياة</small></span></a>
      <a class="quick-card" href="#/chat"><span class="q-ico">🤖</span><span><b>المدرّب الذكي</b><small>اسأل عن أي كلمة أو قاعدة</small></span></a>
      <a class="quick-card" href="#/guide"><span class="q-ico">🧩</span><span><b>القواعد والقاموس</b><small>مرجع كامل بين يديك</small></span></a>
    </div>
  </div>`;
};

/* ================= PATH ================= */
Views.path = function (el) {
  const s = Store.state;
  const curLevel = Store.currentLevel();
  const next = Store.nextUnlockedLesson();
  let html = `<div class="page path-page">
    <div class="page-head">
      <div>
        <h1>🗺️ مسار التعلم</h1>
        <p class="muted">رحلة متدرجة من الصفر للاحتراف على معيار CEFR — كل درس يفتح اللي بعده.</p>
      </div>
      <button class="btn btn-soft" id="placement-btn">🧭 ${s.placement.done ? 'إعادة اختبار تحديد المستوى' : 'اختبار تحديد المستوى'}</button>
    </div>`;

  for (const lv of LEVELS) {
    const units = Store.units.filter(u => u.level === lv.id);
    const prog = Store.levelProgress(lv.id);
    const isCur = lv.id === curLevel;
    html += `<section class="level-section" style="--lv:${lv.color}">
      <div class="level-banner ${isCur ? 'current' : ''}">
        <div class="level-icon">${lv.icon}</div>
        <div class="level-main">
          <div class="level-title-row"><h2>${lv.title}</h2>${isCur ? '<span class="badge badge-light">مستواك الحالي</span>' : ''}${prog.pct === 100 ? '<span class="badge badge-gold">مكتمل 🏆</span>' : ''}</div>
          <p>${lv.desc}</p>
          <div class="bar bar-light"><div class="bar-fill" style="width:${prog.pct}%"></div></div>
          <div class="level-meta">${prog.done} من ${prog.total} درس • ${prog.pct}%</div>
        </div>
      </div>`;

    for (const unit of units) {
      const unlockedUnit = Store.isUnitUnlocked(unit.id);
      html += `<div class="unit-block">
        <div class="unit-head" style="--u:${unit.color}">
          <div class="unit-ico">${unit.icon}</div>
          <div class="unit-txt"><h3>${U.esc(unit.title)}</h3><p>${U.esc(unit.desc)}</p></div>
          <div class="unit-count">${unit.lessons.length} دروس</div>
        </div>
        <div class="lesson-list">`;
      unit.lessons.forEach((l) => {
        const item = Store.lessonById(l.id);
        const st = s.lessons[l.id];
        const done = !!(st && st.done);
        const unlocked = Store.isLessonUnlocked(l.id);
        const isNext = next && next.lesson.id === l.id;
        const stateCls = done ? 'done' : unlocked ? (isNext ? 'current' : 'open') : 'locked';
        html += `<div class="lesson-node ${stateCls}" data-lesson="${l.id}" role="button" tabindex="0">
          <div class="node-circle">${done ? '✓' : unlocked ? (isNext ? '▶' : '★') : '🔒'}</div>
          <div class="node-main">
            <div class="node-title">${U.esc(l.title)} <span class="en-inline">${U.esc(l.en || '')}</span></div>
            <div class="node-goal">${U.esc(l.goal)}</div>
            ${st && st.crowns ? `<div class="crowns">${'👑'.repeat(Math.min(5, st.crowns))}${st.testedOut ? '<span class="badge badge-soft">تم الاجتياز بالاختبار</span>' : ''}</div>` : ''}
          </div>
          <div class="node-side">${unlocked ? `<span class="btn-mini">${done ? 'إعادة' : isNext ? 'ابدأ' : 'افتح'}</span>` : '<span class="lock-note">مقفل</span>'}</div>
        </div>`;
      });
      html += `</div></div>`;
    }

    const ex = Store.examByLevel(lv.id);
    if (ex) {
      const rec = s.exams && s.exams[lv.id];
      const unlocked = Store.examUnlocked(lv.id);
      html += `<div class="exam-banner ${rec && rec.passed ? 'passed' : unlocked ? 'open' : 'locked'}" style="--lv:${lv.color}">
        <div class="exam-banner-ico">${rec && rec.passed ? '🎓' : unlocked ? '🏅' : '🔒'}</div>
        <div class="exam-banner-main">
          <h3>${U.esc(ex.title)} ${rec && rec.passed ? `<span class="badge badge-gold">ناجح • أفضل نتيجة ${rec.best}%</span>` : ''}</h3>
          <p>${unlocked ? `${ex.questions.length} سؤال • ${ex.minutes} دقيقة • النجاح من ${ex.pass}% — اجتز الاختبار واحصل على شهادة إنجاز قابلة للطباعة.` : `أكمل كل دروس مستوى ${lv.id} (${prog.done}/${prog.total}) عشان تفتح الاختبار النهائي وتحصل على شهادة المستوى.`}</p>
        </div>
        <div class="exam-banner-actions">
          ${unlocked ? `<button class="btn btn-primary" data-exam="${lv.id}" type="button">${rec ? '🔁 إعادة الاختبار' : '🏅 ابدأ الاختبار'}</button>` : ''}
          ${rec && rec.passed ? `<button class="btn btn-soft" data-cert="${lv.id}" type="button">🎓 شهادتي</button>` : ''}
        </div>
      </div>`;
    }
    html += `</section>`;
  }
  html += `</div>`;
  el.innerHTML = html;

  U.on(el, 'click', '[data-lesson]', (e, t) => {
    const id = t.dataset.lesson;
    if (Store.isLessonUnlocked(id)) App.navigate('#/lesson/' + id);
    else UI.toast('🔒 أكمل الدرس اللي قبله الأول عشان تفتحه', 'info');
  });
  U.on(el, 'click', '[data-exam]', (e, t) => App.navigate('#/exam/' + t.dataset.exam));
  U.on(el, 'click', '[data-cert]', (e, t) => Views.openCertificate(t.dataset.cert));
  el.querySelector('#placement-btn').onclick = () => App.navigate('#/placement');
};

/* ================= LESSON / REVIEW PLAYER ================= */
Views.startSession = function (el, opts) {
  const S = {
    opts,
    queue: opts.exercises.slice(),
    total: opts.exercises.length,
    firstTry: {},
    requeued: {},
    done: 0,
    correctFirst: 0,
    wrongTotal: 0,
    cur: null,
    cs: null,
    start: Date.now(),
    finished: false,
    pendingHearts: false,
    isReview: opts.type === 'review' || opts.type === 'mistakes'
  };
  if (!S.total) { UI.toast('مفيش تمارين جاهزة', 'info'); return; }

  document.body.classList.add('focus-mode');
  el.innerHTML = `<div class="session" id="session">
    <header class="session-top">
      <button class="icon-btn" id="session-close" title="خروج">✕</button>
      <div class="session-progress"><div class="session-progress-fill" id="progress-fill" style="width:0%"></div></div>
      <div class="hearts-chip" id="hearts-chip"></div>
    </header>
    <div class="session-body" id="session-body"></div>
    <footer class="session-foot" id="session-foot"></footer>
  </div>`;

  Views._session = S;
  Views._cleanup = function () {
    document.body.classList.remove('focus-mode');
    Speech.cancelListen(); Speech.stop();
    window.removeEventListener('keydown', Views._onSessionKey);
    Views._session = null;
  };

  const $ = (sel) => el.querySelector(sel);
  const heartsText = () => {
    Store.syncHearts();
    const st = Store.state;
    return st.unlimitedHearts ? '♾️' : `❤️ ${st.hearts}`;
  };
  const paintHearts = () => { const h = $('#hearts-chip'); if (h) h.innerHTML = heartsText(); };
  const paintProgress = () => {
    const pct = S.done + S.queue.length + S.requeuedCount() ? Math.round(S.done / (S.done + S.queue.length) * 100) : 0;
    const f = $('#progress-fill'); if (f) f.style.width = Math.max(4, Math.min(100, S.done / Math.max(1, S.done + S.queue.length) * 100)) + '%';
  };
  S.requeuedCount = () => 0;
  paintHearts();

  $('#session-close').onclick = async () => {
    if (S.finished) return opts.onExit();
    const ok = await UI.confirm('تخرج من الجلسة؟', 'تقدّمك في الجلسة الحالية مش هيتحسب في النتيجة النهائية.', 'اخرج', true);
    if (ok) opts.onExit();
  };

  function freshState() {
    return { checked: false, ok: false, almost: false, sel: null, input: '', orderIds: [], choice: null, selfMode: false, note: '', transcript: '' };
  }

  function showNext() {
    if (!S.queue.length) return finish();
    S.cur = S.queue[0];
    S.cs = freshState();
    $('#session-body').innerHTML = '';
    paintProgress();
    paintQuestion();
  }

  function optionButtons(ex, cs) {
    return `<div class="options" id="options">
      ${ex.options.map((o, i) => `<button class="option" data-i="${i}" type="button"><span class="opt-key">${i + 1}</span><span class="opt-text" dir="auto">${U.esc(o.text)}</span></button>`).join('')}
    </div>`;
  }

  function paintQuestion() {
    const ex = S.cur, cs = S.cs;
    const body = $('#session-body');
    const card = (inner) => `<div class="q-wrap">${inner}</div>`;
    let html = '';
    if (['mcq-en', 'mcq-ar', 'listen-mcq', 'mcq-sentence'].includes(ex.kind)) {
      html = card(`
        <div class="q-instruction">${U.esc(ex.instruction)}</div>
        <div class="q-card">
          ${ex.kind === 'mcq-en' ? `<div class="q-word en" dir="ltr">${U.esc(ex.question)}</div><button class="speaker-btn" data-say="${U.esc(ex.speak)}" type="button">🔊 اسمع النطق</button>` : ''}
          ${ex.kind === 'mcq-ar' ? `<div class="q-word ar">${U.esc(ex.question)}</div>` : ''}
          ${ex.kind === 'listen-mcq' ? `<button class="speaker-btn big" data-say="${U.esc(ex.speak)}" type="button">🔊</button><div class="q-listen-hint">اضغط على السماعة للاستماع مرة أخرى</div>` : ''}
          ${ex.kind === 'mcq-sentence' ? `<div class="q-sentence en" dir="ltr">${U.esc(ex.question)}</div><button class="speaker-btn" data-say="${U.esc(ex.speak)}" type="button">🔊 اسمع</button>` : ''}
        </div>
        ${optionButtons(ex, cs)}
      `);
    } else if (['type-word', 'type-en', 'listen-type', 'listen-word', 'cloze-type', 'recall'].includes(ex.kind)) {
      const single = ['type-word', 'listen-word', 'cloze-type'].includes(ex.kind);
      const rows = single ? 1 : 2;
      const listen = ex.kind === 'listen-type' || ex.kind === 'listen-word';
      html = card(`
        <div class="q-instruction">${U.esc(ex.instruction)}</div>
        <div class="q-card">
          ${listen ? `<button class="speaker-btn big" data-say="${U.esc(ex.speak)}" type="button">🔊</button><div class="q-listen-hint">اضغط للاستماع مرة أخرى</div>` : ''}
          ${ex.kind === 'type-en' || ex.kind === 'recall' ? `<div class="q-sentence ar">${U.esc(ex.question)}</div>${ex.kind === 'recall' && ex.hint ? `<div class="q-hint en" dir="ltr">${U.esc(ex.hint)}</div>` : ''}` : ''}
          ${ex.kind === 'type-word' ? `<div class="q-word ar">${U.esc(ex.question)}</div>${ex.hint ? `<div class="q-hint en" dir="ltr">${U.esc(ex.hint)}</div>` : ''}` : ''}
          ${ex.kind === 'cloze-type' ? `<div class="q-sentence en cloze-sentence" dir="ltr">${U.esc(ex.display[0])}<span class="blank" id="cloze-blank">____</span>${U.esc(ex.display[1])}</div><div class="q-ar-sub">${U.esc(ex.question)}</div>${ex.hint ? `<div class="q-hint en" dir="ltr">${U.esc(ex.hint)}</div>` : ''}` : ''}
          ${ex.kind === 'listen-word' ? `<div class="q-listen-hint">اكتب الكلمة بالإنجليزية</div>` : ''}
        </div>
        <div class="type-area"><textarea id="type-input" class="type-input en" dir="ltr" lang="en" rows="${rows}" placeholder="اكتب بالإنجليزية..." autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></div>
      `);
    } else if (ex.kind === 'order') {
      html = card(`
        <div class="q-instruction">${U.esc(ex.instruction)}</div>
        <div class="q-card"><div class="q-sentence ar">${U.esc(ex.question)}</div></div>
        <div class="order-answer" id="order-answer"></div>
        <div class="order-bank" id="order-bank"></div>
      `);
    } else if (ex.kind === 'cloze') {
      html = card(`
        <div class="q-instruction">${U.esc(ex.instruction)}</div>
        <div class="q-card">
          <div class="q-sentence en cloze-sentence" dir="ltr">${U.esc(ex.display[0])}<span class="blank" id="cloze-blank">____</span>${U.esc(ex.display[1])}</div>
          <div class="q-ar-sub">${U.esc(ex.question)}</div>
        </div>
        <div class="word-bank" id="word-bank">
          ${ex.bank.map(w => `<button class="chip-word" data-w="${U.esc(w)}" type="button" dir="ltr">${U.esc(w)}</button>`).join('')}
        </div>
      `);
    } else if (ex.kind === 'speak') {
      const supported = Speech.recognitionSupported();
      html = card(`
        <div class="q-instruction">${U.esc(ex.instruction)}</div>
        <div class="q-card">
          <div class="q-sentence en big" dir="ltr">${U.esc(ex.showEn)}</div>
          <div class="q-ar-sub">${U.esc(ex.showAr)}</div>
          <button class="speaker-btn" data-say="${U.esc(ex.speak)}" type="button">🔊 اسمع الجملة</button>
        </div>
        <div class="speak-area">
          <button class="mic-btn ${supported ? '' : 'hidden'}" id="mic-btn" type="button" title="اضغط واتكلم">🎙️</button>
          <div class="mic-hint" id="mic-hint">${supported ? 'اضغط على الميكروفون وانطق الجملة' : 'التعرف على الصوت مش متاح هنا — انطق الجملة بصوت عالي وبعدين أكّد.'}</div>
          <div class="mic-result" id="mic-result"></div>
          ${supported ? '' : '<button class="btn btn-soft" id="self-btn" type="button">🎙️ قلتها بصوت عالي</button>'}
        </div>
      `);
    }
    body.innerHTML = html;
    bindQuestion();
    paintFoot();
    if (ex.autoplay) setTimeout(() => { if (S.cur === ex && !S.cs.checked) Speech.speak(ex.speak); }, 280);
    const ti = body.querySelector('#type-input');
    if (ti) { ti.value = S.cs.input; ti.focus({ preventScroll: true }); }
  }

  function setSelectedOption(i) {
    if (S.cs.checked) return;
    S.cs.sel = i;
    U.qsa('#options .option', el).forEach((b, idx) => b.classList.toggle('selected', idx === i));
    paintFoot();
  }

  function orderTokens(ex) {
    return ex.tokens.map((t, i) => ({ id: i, text: t }));
  }
  function paintOrder() {
    const ex = S.cur, cs = S.cs;
    const toks = orderTokens(ex);
    const used = new Set(cs.orderIds);
    const ans = el.querySelector('#order-answer'), bank = el.querySelector('#order-bank');
    if (!ans || !bank) return;
    const chosen = cs.orderIds.map(id => ({ id, text: ex.tokens[id] }));
    ans.innerHTML = chosen.length
      ? chosen.map(t => `<button class="chip-word selected" data-oid="${t.id}" type="button" dir="ltr">${U.esc(t.text)}</button>`).join('')
      : '<span class="order-placeholder">اضغط على الكلمات بالترتيب لتكوين الجملة</span>';
    bank.innerHTML = toks.filter(t => !used.has(t.id)).map(t => `<button class="chip-word" data-tid="${t.id}" type="button" dir="ltr">${U.esc(t.text)}</button>`).join('');
  }

  function canCheck() {
    const ex = S.cur, cs = S.cs;
    if (['mcq-en', 'mcq-ar', 'listen-mcq', 'mcq-sentence'].includes(ex.kind)) return cs.sel != null;
    if (['type-word', 'type-en', 'listen-type', 'listen-word', 'cloze-type', 'recall'].includes(ex.kind)) return cs.input.trim().length > 0;
    if (ex.kind === 'order') return cs.orderIds.length === ex.tokens.length;
    if (ex.kind === 'cloze') return !!cs.choice;
    return false;
  }

  function paintFoot() {
    const ex = S.cur, cs = S.cs;
    const foot = $('#session-foot');
    if (!foot) return;
    if (cs.checked) {
      const ok = cs.ok;
      const correctAns = ex.answerText || ex.answer || '';
      let fb;
      if (ok) {
        fb = `<div class="feedback good"><div class="fb-ico">✓</div><div><b>${cs.selfMode ? 'عاش! كمّل كده 💪' : 'إجابة صحيحة!'}</b>${cs.almost ? `<div class="fb-note">قريبة جداً — انتبه للإملاء: <span class="en" dir="ltr">${U.esc(correctAns)}</span></div>` : ''}${cs.transcript ? `<div class="fb-note">سمعتك: <span class="en" dir="ltr">${U.esc(cs.transcript)}</span></div>` : ''}</div></div>`;
      } else {
        fb = `<div class="feedback bad"><div class="fb-ico">✕</div><div><b>${cs.timeout ? 'ماسمعتش — جرّب تاني' : 'مش صح'}</b><div class="fb-note">الإجابة الصحيحة: <span class="en" dir="ltr">${U.esc(correctAns)}</span></div></div></div>`;
      }
      foot.innerHTML = `<div class="foot-row">${fb}<button class="btn btn-primary btn-lg" id="next-btn" type="button">${S.queue.length > 1 ? 'متابعة' : 'إنهاء'}</button></div>`;
      foot.querySelector('#next-btn').onclick = nextQuestion;
    } else {
      const skip = `<button class="btn btn-ghost" id="skip-btn" type="button">تخطي</button>`;
      let main;
      if (ex.kind === 'speak') {
        main = Speech.recognitionSupported()
          ? '<button class="btn btn-primary btn-lg" id="check-btn" type="button" disabled>🎙️ استخدم الميكروفون</button>'
          : '<button class="btn btn-primary btn-lg" id="check-btn" type="button">قلتها بصوت عالي ✓</button>';
      } else {
        main = `<button class="btn btn-primary btn-lg" id="check-btn" type="button" ${canCheck() ? '' : 'disabled'}>تحقق</button>`;
      }
      foot.innerHTML = `<div class="foot-row">${skip}${main}</div>`;
      foot.querySelector('#skip-btn').onclick = () => { if (!S.cs.checked) evaluate(false, { skipped: true }); };
      const cb = foot.querySelector('#check-btn');
      if (cb) cb.onclick = () => { if (!S.cs.checked && canCheck()) checkCurrent(); };
    }
  }

  function checkCurrent() {
    const ex = S.cur, cs = S.cs;
    let ok = false, almost = false;
    if (['mcq-en', 'mcq-ar', 'listen-mcq', 'mcq-sentence'].includes(ex.kind)) {
      ok = !!(ex.options[cs.sel] && ex.options[cs.sel].ok);
    } else if (['type-word', 'type-en', 'listen-type', 'listen-word', 'cloze-type', 'recall'].includes(ex.kind)) {
      const r = Engine.checkType(cs.input, ex); ok = r.ok; almost = !!r.almost;
    } else if (ex.kind === 'cloze') {
      ok = Engine.loose(cs.choice) === Engine.loose(ex.answer);
    } else if (ex.kind === 'order') {
      const joined = cs.orderIds.map(id => ex.tokens[id]).join(' ');
      const cands = [ex.answer, ...(ex.accept || [])];
      ok = cands.some(a => Engine.loose(a) === Engine.loose(joined));
    }
    evaluate(ok, { almost });
  }

  function evaluate(ok, meta = {}) {
    const ex = S.cur, cs = S.cs;
    if (cs.checked) return;
    cs.checked = true; cs.ok = ok; cs.almost = !!meta.almost;
    if (meta.transcript) cs.transcript = meta.transcript;
    if (meta.self) cs.selfMode = true;
    const first = !(ex.id in S.firstTry) && !ex._seenInSession;
    if (!ex._seenInSession) {
      ex._seenInSession = true;
      S.firstTry[ex.id] = ok;
      Engine.recordResult(ex, ok);
      if (ok) S.correctFirst++;
    }
    if (ok) {
      Sound.play('correct');
      if (ex.kind === 'speak') {
        Store.state.stats.speakingTurns++;
        Store.state.daily.speaking = (Store.state.daily.speaking || 0) + 1;
        Store.bumpQuest('speaking', 1);
        Store.checkAchievements();
      }
    } else {
      S.wrongTotal++;
      Sound.play('wrong');
      if (!S.requeued[ex.id]) { S.requeued[ex.id] = true; S.queue.push(ex); }
      if (!S.isReview) {
        Store.loseHeart();
        const st = Store.state;
        if (!st.unlimitedHearts && st.hearts <= 0) S.pendingHearts = true;
      }
    }
    Store.save();
    paintHearts();
    paintFoot();
    // Visual state on the answer area
    if (['mcq-en', 'mcq-ar', 'listen-mcq', 'mcq-sentence'].includes(ex.kind)) {
      U.qsa('#options .option', el).forEach((b, idx) => {
        b.disabled = true;
        if (ex.options[idx].ok) b.classList.add('correct');
        else if (idx === S.cs.sel) b.classList.add('wrong');
      });
    }
    const ti = el.querySelector('#type-input'); if (ti) ti.disabled = true;
    U.qsa('.chip-word', el).forEach(c => { c.disabled = true; });
    const mic = el.querySelector('#mic-btn'); if (mic) mic.classList.add('hidden');
    const self = el.querySelector('#self-btn'); if (self) self.classList.add('hidden');
    const hint = el.querySelector('#mic-hint'); if (hint && ex.kind === 'speak') hint.textContent = ok ? 'ممتاز! نطقك واضح 👏' : '';
    if (!ok) {
      setTimeout(() => { if (S.cur === ex) Speech.speak(ex.answer || ex.speak || ex.answerText || ''); }, 200);
    }
  }

  function nextQuestion() {
    if (S.pendingHearts && !Store.state.unlimitedHearts && Store.state.hearts <= 0) {
      showHeartsModal(() => { S.pendingHearts = false; advance(); }, () => opts.onExit());
      return;
    }
    S.pendingHearts = false;
    advance();
  }
  function advance() {
    S.queue.shift();
    S.done++;
    if (!S.queue.length) finish();
    else showNext();
  }

  function showHeartsModal(onResume, onLeave) {
    const st = Store.state;
    const m = UI.modal(`
      <div class="modal-head"><h3>خلصت القلوب 💔</h3></div>
      <div class="modal-body">
        <p>القلوب بترجع لوحدها كل 10 دقايق. تقدر كمان تعبّيها بـ 50 💎، أو تفعّل القلوب اللانهائية وتتعلم من غير ما تقلق.</p>
        <p class="muted small">جوهراتك: 💎 ${st.gems}</p>
      </div>
      <div class="modal-foot modal-foot-col">
        <button class="btn btn-primary btn-block" data-act="gems">💎 استخدم 50 جوهرة لتعبئة القلوب</button>
        <button class="btn btn-soft btn-block" data-act="unlimited">♾️ تفعيل القلوب اللانهائية</button>
        <button class="btn btn-ghost btn-block" data-act="leave">الخروج من الجلسة</button>
      </div>`);
    m.el.querySelector('[data-act="gems"]').onclick = () => {
      if (Store.refillHeartsWithGems()) { UI.closeModal(); paintHearts(); onResume(); }
      else UI.toast('محتاج 50 جوهرة على الأقل — كمّل مهام يومية أو استخدم القلوب اللانهائية', 'info', 3200);
    };
    m.el.querySelector('[data-act="unlimited"]').onclick = () => {
      st.unlimitedHearts = true; st.hearts = 5; Store.save(); UI.closeModal(); paintHearts();
      UI.toast('♾️ تم تفعيل القلوب اللانهائية — ركّز في التعلم!', 'success'); onResume();
    };
    m.el.querySelector('[data-act="leave"]').onclick = () => { UI.closeModal(); onLeave(); };
  }

  function finish() {
    if (S.finished) return;
    S.finished = true;
    const accuracy = S.total ? Math.round(S.correctFirst / S.total * 100) : 100;
    const perfect = S.correctFirst === S.total;
    const mins = Math.max(1, Math.round((Date.now() - S.start) / 60000));
    Store.state.daily.minutes = (Store.state.daily.minutes || 0) + mins;
    let xp;
    const type = opts.type || 'lesson';
    if (S.isReview) {
      xp = 5 + S.correctFirst + (perfect ? 3 : 0);
      if (type === 'mistakes') Store.state.stats.mistakeRuns = (Store.state.stats.mistakeRuns || 0) + 1;
      Store.addXp(xp);
      Store.addHistory(accuracy);
      Store.checkAchievements();
      Store.save();
    } else {
      const firstTime = !(Store.state.lessons[opts.lessonId] && Store.state.lessons[opts.lessonId].done);
      xp = 10 + S.correctFirst * 2 + (perfect ? 5 : 0) + (firstTime ? 5 : 0);
      Store.completeLesson(opts.lessonId, { score: accuracy, perfect, xp, accuracy });
    }
    Speech.stop();
    Sound.play('complete');
    setTimeout(() => UI.confetti(perfect ? 140 : 90), 150);
    const st = Store.state;
    const el2 = el.querySelector('#session');
    if (el2) el2.classList.add('session-result-mode');
    el.innerHTML = `
      <div class="session result-screen">
        <div class="result-card">
          <div class="result-emoji">${perfect ? '🏆' : type === 'mistakes' ? '🎯' : S.isReview ? '🔁' : '🎉'}</div>
          <h2>${perfect ? 'أداء مثالي! بدون أي غلطة' : type === 'mistakes' ? 'خلصت تمرين غلطاتي!' : S.isReview ? 'خلصت المراجعة!' : 'برافو! كمّلت الجلسة'}</h2>
          <p class="muted">${U.esc(opts.title)}</p>
          <div class="result-stats">
            <div class="rs-item"><b>+${xp}</b><span>XP</span></div>
            <div class="rs-item"><b>${accuracy}%</b><span>الدقة</span></div>
            <div class="rs-item"><b>${mins}</b><span>دقيقة</span></div>
            <div class="rs-item"><b>${S.correctFirst}/${S.total}</b><span>صح من أول مرة</span></div>
          </div>
          ${!S.isReview && st.lessons[opts.lessonId] ? `<div class="result-extra">👑 كؤوس الدرس: ${'👑'.repeat(Math.min(5, st.lessons[opts.lessonId].crowns || 0))} ${perfect ? ' • مكافأة الإتقان +5 XP' : ''}</div>` : ''}
          <div class="result-extra">🔥 سلسلتك: ${Store.effectiveStreak()} ${Store.effectiveStreak() === 1 ? 'يوم' : 'أيام'} • 💎 ${st.gems} جوهرة ${Store.goalMetToday() ? '• ✅ هدف اليوم اكتمل' : ''}</div>
          <div class="result-actions">
            <button class="btn btn-primary btn-lg" id="result-ok" type="button">متابعة ←</button>
            ${S.isReview ? '<button class="btn btn-soft btn-lg" id="result-again" type="button">🔁 جولة تانية</button>' : ''}
          </div>
        </div>
      </div>`;
    el.querySelector('#result-ok').onclick = () => opts.onExit();
    const again = el.querySelector('#result-again');
    if (again) again.onclick = () => {
      const ex = typeof opts.rebuild === 'function' ? opts.rebuild() : Engine.buildReview({ limit: 10 });
      if (!ex || !ex.length) { UI.toast('مفيش عناصر جديدة للمراجعة الآن — تمام!', 'info'); opts.onExit(); return; }
      Views.startSession(el, Object.assign({}, opts, { exercises: ex }));
    };
  }

  function bindQuestion() {
    const ex = S.cur;
    if (['mcq-en', 'mcq-ar', 'listen-mcq', 'mcq-sentence'].includes(ex.kind)) {
      U.qsa('#options .option', el).forEach((b) => {
        b.onclick = () => setSelectedOption(Number(b.dataset.i));
      });
    } else if (['type-word', 'type-en', 'listen-type', 'listen-word', 'cloze-type', 'recall'].includes(ex.kind)) {
      const ti = el.querySelector('#type-input');
      ti.addEventListener('input', () => {
        if (S.cs.checked) return;
        S.cs.input = ti.value; paintFoot();
      });
    } else if (ex.kind === 'order') {
      paintOrder();
      U.on(el, 'click', '[data-tid]', (e, t) => {
        if (S.cs.checked || !t.dataset.tid) return;
        S.cs.orderIds.push(Number(t.dataset.tid)); paintOrder(); paintFoot();
      });
      U.on(el, 'click', '[data-oid]', (e, t) => {
        if (S.cs.checked || !t.dataset.oid) return;
        S.cs.orderIds = S.cs.orderIds.filter(id => id !== Number(t.dataset.oid)); paintOrder(); paintFoot();
      });
      paintFoot();
    } else if (ex.kind === 'cloze') {
      U.qsa('#word-bank .chip-word', el).forEach((b) => {
        b.onclick = () => {
          if (S.cs.checked) return;
          const w = b.dataset.w;
          S.cs.choice = S.cs.choice === w ? null : w;
          U.qsa('#word-bank .chip-word', el).forEach(x => x.classList.toggle('selected', x.dataset.w === S.cs.choice));
          const blank = el.querySelector('#cloze-blank');
          blank.textContent = S.cs.choice || '____';
          blank.classList.toggle('filled', !!S.cs.choice);
          paintFoot();
        };
      });
    } else if (ex.kind === 'speak') {
      const mic = el.querySelector('#mic-btn');
      const self = el.querySelector('#self-btn');
      const result = el.querySelector('#mic-result');
      const hint = el.querySelector('#mic-hint');
      const doSelf = () => { if (!S.cs.checked) evaluate(true, { self: true, transcript: '' }); };
      if (self) self.onclick = doSelf;
      if (mic) mic.onclick = async () => {
        if (S.cs.checked || S._listening) return;
        S._listening = true;
        mic.classList.add('listening');
        hint.textContent = 'جاري الاستماع... انطق الجملة الآن';
        result.textContent = '';
        const res = await Speech.listen({ timeout: 9000 });
        S._listening = false;
        mic.classList.remove('listening');
        if (S.cur !== ex || S.cs.checked) return;
        if (res.ok) {
          const sim = Speech.bestSim(res.transcript, res.alternatives, ex.answer);
          result.innerHTML = `<div class="mic-heard">سمعتك: <span class="en" dir="ltr">${U.esc(res.transcript)}</span></div>`;
          if (sim >= 0.72) {
            evaluate(true, { transcript: res.transcript });
          } else {
            hint.innerHTML = `قريب! جرّب تنطقها أوضح شوية (تشابه ${Math.round(sim * 100)}%) — اسمع الجملة مرة تانية وكررها.`;
          }
        } else if (res.error === 'no_speech' || res.error === 'timeout') {
          hint.textContent = 'ماسمعتش حاجة — اضغط على الميكروفون تاني وانطق بصوت واضح.';
        } else {
          const msgs = { unsupported: 'التعرف على الصوت مش مدعوم هنا.', network: 'خدمة التعرف على الصوت محتاجة إنترنت.', mic_denied: 'محتاج تسمح للميكروفون من إعدادات المتصفح.', no_mic: 'مفيش ميكروفون متاح.' };
          hint.textContent = (msgs[res.error] || 'حصلت مشكلة في الاستماع.') + ' تقدر تنطق الجملة بصوت عالي وتأكد بنفسك.';
          if (!el.querySelector('#self-btn')) {
            const b = document.createElement('button');
            b.id = 'self-btn'; b.className = 'btn btn-soft'; b.type = 'button'; b.textContent = '🎙️ قلتها بصوت عالي';
            b.onclick = doSelf;
            result.after(b);
          }
        }
      };
    }
  }

  Views._onSessionKey = function (e) {
    const S2 = Views._session;
    if (!S2 || S2.finished || !S2.cur) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'TEXTAREA' || tag === 'INPUT') {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!S2.cs.checked) { if (canCheck()) checkCurrent(); }
        else nextQuestion();
      }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (S2.cs.checked) { e.preventDefault(); nextQuestion(); }
      else if (tag !== 'BUTTON' && canCheck() && S2.cur.kind !== 'speak') { e.preventDefault(); checkCurrent(); }
    } else if (/^[1-4]$/.test(e.key) && !S2.cs.checked && S2.cur.options) {
      setSelectedOption(Number(e.key) - 1);
    }
  };
  window.addEventListener('keydown', Views._onSessionKey);

  showNext();
};

Views.lesson = function (el, lessonId) {
  const item = Store.lessonById(lessonId);
  if (!item) { el.innerHTML = '<div class="page"><div class="card">الدرس غير موجود.</div></div>'; return; }
  const st = Store.state;
  if (!Store.isLessonUnlocked(lessonId) && !(st.lessons[lessonId] && st.lessons[lessonId].done)) {
    el.innerHTML = `<div class="page"><div class="card empty-state"><div class="big-emoji">🔒</div><h2>الدرس ده مقفل</h2><p class="muted">أكمل الدرس اللي قبله عشان تفتحه.</p><a class="btn btn-primary" href="#/path">العودة للمسار</a></div></div>`;
    return;
  }
  Store.syncHearts();
  if (!st.unlimitedHearts && st.hearts <= 0) {
    const m = UI.modal(`
      <div class="modal-head"><h3>قلوبك خلصت 💔</h3></div>
      <div class="modal-body"><p>القلوب بترجع لوحدها كل 10 دقايق (باقي ${Math.ceil(Store.nextHeartInMs() / 60000)} دقيقة). أو عبّيها بـ 50 💎 أو فعّل القلوب اللانهائية.</p></div>
      <div class="modal-foot modal-foot-col">
        <button class="btn btn-primary btn-block" data-act="gems">💎 تعبئة القلوب (50)</button>
        <button class="btn btn-soft btn-block" data-act="unlimited">♾️ قلوب لا نهائية</button>
        <button class="btn btn-ghost btn-block" data-act="back">رجوع</button>
      </div>`);
    m.el.querySelector('[data-act="gems"]').onclick = () => { if (Store.refillHeartsWithGems()) { UI.closeModal(); Views.lesson(el, lessonId); } else UI.toast('محتاج 50 💎', 'info'); };
    m.el.querySelector('[data-act="unlimited"]').onclick = () => { st.unlimitedHearts = true; st.hearts = 5; Store.save(); UI.closeModal(); Views.lesson(el, lessonId); };
    m.el.querySelector('[data-act="back"]').onclick = () => { UI.closeModal(); App.navigate('#/path'); };
    return;
  }
  const exercises = Engine.buildLesson(item);
  Views.startSession(el, {
    type: 'lesson', lessonId, title: `${item.lesson.title} • ${item.unit.title}`, exercises,
    onExit: () => App.navigate('#/path')
  });
};

/* ================= REVIEW ================= */
Views.review = function (el) {
  const s = Store.state;
  Store.syncHearts();
  const due = Store.srsDue();
  const weak = Store.srsWeak(12);
  const total = Object.keys(s.srs).length;
  const mastered = Store.srsMasteredCount();
  const keys = Object.keys(s.srs);
  const list = keys.slice().sort((a, b) => s.srs[b].due - s.srs[a].due).slice(0, 40);
  const mistakeKeys = Store.srsMistakes(200);
  const mistakeTotal = mistakeKeys.length;

  const statusOf = (it) => it.interval >= 3 * 86400000 ? ['⭐', 'متقنة'] : it.reps > 0 ? ['📖', 'قيد التعلم'] : ['🆕', 'جديدة'];

  el.innerHTML = `
  <div class="page">
    <div class="page-head">
      <div>
        <h1>🔁 المراجعة الذكية</h1>
        <p class="muted">نظام تكرار متباعد (SM-2) بيراجع كل كلمة أو جملة في اللحظة المناسبة قبل ما تنساها — بالظبط زي اللي بيحصل في عقلك.</p>
      </div>
    </div>

    <div class="stat-cards">
      <div class="stat-card accent"><div class="sc-num">${due.length}</div><div class="sc-label">مستحق للمراجعة الآن</div></div>
      <div class="stat-card"><div class="sc-num">${total}</div><div class="sc-label">إجمالي الكلمات والجمل</div></div>
      <div class="stat-card"><div class="sc-num">${mastered}</div><div class="sc-label">متقنة (ليست نسيان قريب)</div></div>
      <div class="stat-card"><div class="sc-num">${s.stats.totalReviews || 0}</div><div class="sc-label">مراجعات مكتملة</div></div>
    </div>

    <div class="card review-cta">
      <div>
        <h3>${due.length ? `عندك ${due.length} عنصر محتاج مراجعة` : total ? 'مفيش مراجعات مستحقة دلوقتي 🎉' : 'لسه محتاج تتعلم كلمات الأول'}</h3>
        <p class="muted">${due.length ? 'جولة قصيرة من 10 تمارين هتثبّت اللي اتعلمته.' : total ? 'تقدر تعمل تمرين إضافي على كلماتك المستحقة قريباً أو الضعيفة.' : 'كمّل أول درس عشان الكلمات تدخل نظام المراجعة الذكية تلقائياً.'}</p>
      </div>
      <div class="review-cta-actions">
        ${due.length ? `<button class="btn btn-primary btn-lg" id="start-review">🔁 ابدأ المراجعة (${Math.min(10, Math.max(due.length, 5))})</button>` : ''}
        ${total ? `<button class="btn ${due.length ? 'btn-soft' : 'btn-primary'} btn-lg" id="start-quick">🔥 تمرين سريع</button>` : '<a class="btn btn-primary btn-lg" href="#/path">📘 ابدأ أول درس</a>'}
      </div>
    </div>

    ${mistakeTotal ? `<div class="card mistakes-card">
      <div class="card-head"><h3>🎯 غلطاتي</h3><span class="muted small">${mistakeTotal} عنصر غلطت فيه قبل كده</span></div>
      <p class="muted mistakes-desc">تمرين مخصص على الكلمات والجمل اللي غلطت فيها — بأسئلة أصعب (كتابة، إملاء، استماع، ترتيب) عشان تتثبت في دماغك.</p>
      <div class="vocab-list">
        ${mistakeKeys.slice(0, 5).map(k => { const it = s.srs[k]; const acc = it.correct + it.wrong ? Math.round(it.correct / (it.correct + it.wrong) * 100) : 0; return `<div class="vocab-row">
          <div class="v-en en" dir="ltr">${U.esc(it.en)}${it.kind === 's' ? ' <span class="pill">جملة</span>' : ''}</div>
          <button class="speaker-mini" data-say="${U.esc(it.en)}" type="button">🔊</button>
          <div class="v-ar">${U.esc(it.ar)}</div>
          <div class="v-meta"><span class="pill pill-red">غلط ${it.wrong}</span><span class="pill ${acc >= 70 ? 'pill-green' : 'pill-amber'}">دقة ${acc}%</span></div>
        </div>`; }).join('')}
      </div>
      <div class="mistakes-foot">
        <button class="btn btn-primary btn-lg" id="start-mistakes" type="button">🎯 تدرّب على غلطاتي (${Math.min(10, mistakeTotal)})</button>
        ${mistakeTotal > 5 ? `<span class="muted small">و${mistakeTotal - 5} عنصر تاني في القائمة</span>` : ''}
      </div>
    </div>` : ''}

    ${weak.length ? `<div class="card">
      <div class="card-head"><h3>🔥 كلمات محتاجة تركيز</h3><span class="muted small">الأكتر أخطاءً عندك</span></div>
      <div class="vocab-list">
        ${weak.map(k => { const it = s.srs[k]; return `<div class="vocab-row">
          <div class="v-en en" dir="ltr">${U.esc(it.en)}</div>
          <button class="speaker-mini" data-say="${U.esc(it.en)}" type="button">🔊</button>
          <div class="v-ar">${U.esc(it.ar)}</div>
          <div class="v-meta"><span class="pill pill-red">غلط ${it.wrong}</span><span class="pill pill-green">صح ${it.correct}</span><span class="pill">${it.level || ''}</span></div>
        </div>`; }).join('')}
      </div>
    </div>` : ''}

    ${list.length ? `<div class="card">
      <div class="card-head"><h3>📚 كلماتي وجملي</h3><a class="btn-mini-soft" href="#/words">📒 افتح دفتر كلماتي (${Store.notebookWords().length} كلمة) ←</a></div>
      <div class="vocab-list">
        ${list.map(k => { const it = s.srs[k]; const [icon, label] = statusOf(it); const dueTxt = it.due <= Date.now() ? 'الآن' : _relTime(it.due); return `<div class="vocab-row">
          <div class="v-en en" dir="ltr">${U.esc(it.en)}</div>
          <button class="speaker-mini" data-say="${U.esc(it.en)}" type="button">🔊</button>
          <div class="v-ar">${U.esc(it.ar)}</div>
          <div class="v-meta"><span class="pill">${icon} ${label}</span><span class="pill ${it.due <= Date.now() ? 'pill-amber' : ''}">⏰ ${dueTxt}</span></div>
        </div>`; }).join('')}
      </div>
    </div>` : `<div class="card empty-state"><div class="big-emoji">🧠</div><h3>ذاكرتك هتبدأ تمتلئ هنا</h3><p class="muted">كل كلمة أو جملة تتعلمها في الدروس هتتسجل تلقائياً هنا مع موعد المراجعة الأمثل.</p></div>`}
  </div>`;

  const start = () => {
    const limit = 10;
    const ex = Engine.buildReview({ limit });
    if (!ex.length) { UI.toast('مفيش عناصر جاهزة للمراجعة', 'info'); return; }
    Views.startSession(el, { type: 'review', title: 'جلسة مراجعة ذكية', exercises: ex, onExit: () => App.navigate('#/review'), rebuild: () => Engine.buildReview({ limit: 10 }) });
  };
  const sr = el.querySelector('#start-review'); if (sr) sr.onclick = start;
  const sq = el.querySelector('#start-quick'); if (sq) sq.onclick = start;
  const sm = el.querySelector('#start-mistakes');
  if (sm) sm.onclick = () => {
    const ex = Engine.buildMistakes({ limit: 10 });
    if (!ex.length) { UI.toast('مفيش غلطات مسجلة — تمام كده!', 'info'); return; }
    Views.startSession(el, { type: 'mistakes', title: 'تمرين غلطاتي', exercises: ex, onExit: () => App.navigate('#/review'), rebuild: () => Engine.buildMistakes({ limit: 10 }) });
  };
};

function _relTime(ts) {
  const diff = ts - Date.now();
  if (diff <= 0) return 'الآن';
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `بعد ${mins} دقيقة`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `بعد ${hrs} ساعة`;
  const days = Math.round(hrs / 24);
  return `بعد ${days} ${days === 1 ? 'يوم' : 'أيام'}`;
}
