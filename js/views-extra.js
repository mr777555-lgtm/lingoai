/* ============ Views: Notebook (دفتر كلماتي), Library (قصص + اختبارات المستوى) ============ */
window.Views = window.Views || {};

function _extraRel(ts) {
  const diff = ts - Date.now();
  if (diff <= 0) return 'الآن';
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `بعد ${mins} دقيقة`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `بعد ${hrs} ساعة`;
  const days = Math.round(hrs / 24);
  return `بعد ${days} ${days === 1 ? 'يوم' : 'أيام'}`;
}

/* ================= NOTEBOOK (دفتر كلماتي) ================= */
Views.words = function (el) {
  let filter = Views._wordsFilter || 'all';
  let query = Views._wordsQuery || '';
  let sort = Views._wordsSort || 'recent';
  let limit = 60;
  const FILTERS = [
    { id: 'all', label: 'الكل' }, { id: 'srs', label: 'في المراجعة' }, { id: 'new', label: 'جديدة' },
    { id: 'learning', label: 'قيد التعلم' }, { id: 'mastered', label: 'متقنة' }
  ];

  el.innerHTML = `
  <div class="page words-page">
    <div class="page-head">
      <div>
        <h1>📒 دفتر كلماتي</h1>
        <p class="muted">كل الكلمات اللي اتعلمتها في مكان واحد — ابحث فيها، اسمع نطقها، أضف كلماتك الخاصة، وصدّرها لـ Excel أو Anki.</p>
      </div>
      <div class="words-export">
        <button class="btn btn-soft" id="exp-share" type="button">📤 مشاركة</button>
        <button class="btn btn-soft" id="exp-csv" type="button">⬇️ CSV (Excel)</button>
        <button class="btn btn-soft" id="exp-anki" type="button">🃏 تصدير Anki</button>
      </div>
    </div>

    <div class="stat-cards" id="words-stats"></div>

    <div class="card add-word-card">
      <div class="card-head"><h3>➕ أضف كلمة خاصة بك</h3><span class="muted small">هتتضاف للمراجعة الذكية على طول</span></div>
      <div class="add-word-row">
        <input id="aw-en" class="input en" dir="ltr" type="text" placeholder="English word or phrase..." maxlength="60" autocomplete="off"/>
        <input id="aw-ar" class="input" type="text" placeholder="المعنى بالعربي..." maxlength="80" autocomplete="off"/>
        <button class="btn btn-primary" id="aw-add" type="button">أضف</button>
      </div>
    </div>

    <div class="card">
      <div class="words-toolbar">
        <div class="filter-chips" id="words-filters"></div>
        <div class="words-tools">
          <input id="words-q" class="input" type="search" placeholder="ابحث بالعربي أو الإنجليزي..." value="${U.esc(query)}" autocomplete="off"/>
          <select id="words-sort" class="input words-sort" title="ترتيب">
            <option value="recent">الأحدث أولاً</option>
            <option value="az">أبجدياً A → Z</option>
            <option value="hard">الأصعب أولاً</option>
            <option value="due">الأقرب للمراجعة</option>
          </select>
        </div>
      </div>
      <div class="words-count muted small" id="words-count"></div>
      <div class="vocab-list" id="words-list"></div>
      <div class="words-more" id="words-more"></div>
    </div>
  </div>`;

  const token = (Views._wordsToken = (Views._wordsToken || 0) + 1);
  const $ = (sel) => el.querySelector(sel);
  const allWords = () => Store.notebookWords();

  function filtered(all) {
    const nq = U.normEn(query), aq = U.normAr(query);
    const list = all.filter(w => {
      const st = Store.wordStatus(w).id;
      if (filter === 'srs' && !w.inSrs) return false;
      if (filter !== 'all' && filter !== 'srs' && st !== filter) return false;
      if (nq || aq) {
        const okEn = nq && U.normEn(w.en).includes(nq);
        const arText = U.normAr(w.ar);
        const okAr = aq && (arText.includes(aq) || arText.replace(/(^|\s)ال/g, '$1').includes(aq));
        if (!okEn && !okAr) return false;
      }
      return true;
    });
    if (sort === 'az') list.sort((a, b) => a.en.localeCompare(b.en));
    else if (sort === 'hard') list.sort((a, b) => (b.wrong - a.wrong) || ((a.correct / Math.max(1, a.correct + a.wrong)) - (b.correct / Math.max(1, b.correct + b.wrong))));
    else if (sort === 'due') list.sort((a, b) => (a.inSrs && a.due ? a.due : Infinity) - (b.inSrs && b.due ? b.due : Infinity));
    return list;
  }

  function paintStats(all) {
    const inSrs = all.filter(w => w.inSrs).length;
    const mastered = all.filter(w => Store.wordStatus(w).id === 'mastered').length;
    const custom = all.filter(w => w.custom).length;
    $('#words-stats').innerHTML = `
      <div class="stat-card accent"><div class="sc-num">${all.length}</div><div class="sc-label">كلمة في الدفتر</div></div>
      <div class="stat-card"><div class="sc-num">${inSrs}</div><div class="sc-label">في المراجعة الذكية</div></div>
      <div class="stat-card"><div class="sc-num">${mastered}</div><div class="sc-label">متقنة ⭐</div></div>
      <div class="stat-card"><div class="sc-num">${custom}</div><div class="sc-label">كلمات أضفتها بنفسك</div></div>`;
  }

  function paintFilters(all) {
    const counts = { all: all.length, srs: all.filter(w => w.inSrs).length, new: 0, learning: 0, mastered: 0 };
    for (const w of all) { const id = Store.wordStatus(w).id; counts[id] = (counts[id] || 0) + 1; }
    $('#words-filters').innerHTML = FILTERS.map(f => `<button type="button" class="chip-filter ${filter === f.id ? 'active' : ''}" data-filter="${f.id}">${f.label} <small>${counts[f.id] || 0}</small></button>`).join('');
  }

  function paintList() {
    const all = allWords();
    paintStats(all); paintFilters(all);
    const list = filtered(all);
    const slice = list.slice(0, limit);
    const isFiltered = !!(U.normEn(query) || U.normAr(query) || filter !== 'all');
    $('#words-count').innerHTML = list.length ? `عرض <b>${slice.length}</b> من <b>${list.length}</b> كلمة${isFiltered ? ' (نتيجة البحث / الفلتر)' : ''}` : '';
    $('#words-list').innerHTML = slice.length ? slice.map(w => {
      const st = Store.wordStatus(w);
      const removeable = w.inSrs && (w.custom || /^story:/.test(w.lessonId || ''));
      return `<div class="vocab-row word-row">
        <div class="v-en en" dir="ltr">${U.esc(w.en)}</div>
        <button class="speaker-mini" data-say="${U.esc(w.en)}" type="button" title="اسمع النطق">🔊</button>
        <div class="v-ar">${U.esc(w.ar)}<small class="v-src">${U.esc(w.lessonTitle || '')}</small></div>
        <div class="v-meta">
          ${w.custom ? '<span class="pill pill-violet">مضافة</span>' : w.level ? `<span class="pill">${U.esc(w.level)}</span>` : ''}
          <span class="pill ${st.id === 'mastered' ? 'pill-green' : st.id === 'learning' ? 'pill-amber' : ''}">${st.icon} ${st.label}</span>
          ${w.wrong ? `<span class="pill pill-red">غلط ${w.wrong}</span>` : ''}
          ${w.inSrs && w.due ? `<span class="pill ${w.due <= Date.now() ? 'pill-amber' : ''}">⏰ ${w.due <= Date.now() ? 'الآن' : _extraRel(w.due)}</span>` : ''}
        </div>
        ${!w.inSrs ? `<button class="btn-mini-soft" data-add-en="${U.esc(w.en)}" data-add-ar="${U.esc(w.ar)}" data-add-lesson="${U.esc(w.lessonId)}" data-add-level="${U.esc(w.level || '')}" type="button">➕ للمراجعة</button>` : ''}
        ${removeable ? `<button class="icon-mini" data-del-key="${U.esc(w.key)}" title="إزالة من المراجعة" type="button">✕</button>` : ''}
      </div>`;
    }).join('') : `<div class="empty-inline">${all.length ? 'مفيش كلمات مطابقة للبحث أو الفلتر.' : 'لسه مفيش كلمات — كمّل أول درس أو أضف كلمة من فوق.'}</div>`;
    $('#words-more').innerHTML = list.length > slice.length ? `<button class="btn btn-soft" id="words-more-btn" type="button">عرض المزيد (${list.length - slice.length} متبقية)</button>` : '';
    const mb = $('#words-more-btn'); if (mb) mb.onclick = () => { limit += 60; paintList(); };
  }

  el.addEventListener('click', (e) => {
    if (token !== Views._wordsToken) return;
    const f = e.target.closest('[data-filter]');
    if (f) { filter = f.dataset.filter; Views._wordsFilter = filter; limit = 60; paintList(); return; }
    const add = e.target.closest('[data-add-en]');
    if (add) {
      const r = Store.addWord(add.dataset.addEn, add.dataset.addAr, { lessonId: add.dataset.addLesson, level: add.dataset.addLevel });
      if (r.ok) { UI.toast(r.existing ? 'الكلمة موجودة في المراجعة بالفعل' : '✅ اتضافت للمراجعة الذكية', 'success'); if (!r.existing) Sound.play('xp'); paintList(); }
      else UI.toast(U.esc(r.error || 'مش قادر أضيف الكلمة'), 'info');
      return;
    }
    const del = e.target.closest('[data-del-key]');
    if (del) {
      if (Store.removeWord(del.dataset.delKey)) { UI.toast('اتشالت من المراجعة الذكية', 'info'); paintList(); }
    }
  });

  const q = $('#words-q');
  q.addEventListener('input', () => { query = q.value; Views._wordsQuery = query; limit = 60; paintList(); });
  const sortSel = $('#words-sort');
  sortSel.value = sort;
  sortSel.onchange = () => { sort = sortSel.value; Views._wordsSort = sort; limit = 60; paintList(); };

  const awEn = $('#aw-en'), awAr = $('#aw-ar');
  const addOwn = () => {
    const r = Store.addWord(awEn.value, awAr.value, { lessonId: 'custom', level: '' });
    if (!r.ok) { UI.toast(U.esc(r.error || 'اكتب الكلمة ومعناها'), 'info'); return; }
    awEn.value = ''; awAr.value = '';
    UI.toast(r.existing ? 'الكلمة موجودة في الدفتر بالفعل' : '✅ اتضافت كلمتك للمراجعة الذكية', 'success');
    if (!r.existing) Sound.play('xp');
    limit = 60; paintList();
    awEn.focus({ preventScroll: true });
  };
  $('#aw-add').onclick = addOwn;
  [awEn, awAr].forEach(inp => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addOwn(); } }));

  $('#exp-csv').onclick = () => {
    const list = allWords();
    if (!list.length) { UI.toast('الدفتر فاضي لسه', 'info'); return; }
    U.download(`LingoAI-words-${U.todayStr()}.csv`, Store.notebookCSV(list), 'text/csv;charset=utf-8');
    UI.toast(`⬇️ تم تصدير ${list.length} كلمة — افتح الملف في Excel`, 'success', 3600);
  };
  $('#exp-anki').onclick = () => {
    const list = allWords();
    if (!list.length) { UI.toast('الدفتر فاضي لسه', 'info'); return; }
    U.download(`LingoAI-anki-${U.todayStr()}.txt`, Store.notebookAnki(list), 'text/plain;charset=utf-8');
    UI.toast(`🃏 تم تصدير ${list.length} بطاقة — في Anki: File ← Import واختار الفاصل Tab`, 'success', 4600);
  };
  $('#exp-share').onclick = async () => {
    const list = filtered(allWords());
    if (!list.length) { UI.toast('الدفتر فاضي لسه', 'info'); return; }
    const shown = list.slice(0, 50);
    const lines = shown.map(w => `• ${w.en} — ${w.ar}`).join('\n');
    const more = list.length > shown.length ? `\n… و${list.length - shown.length} كلمة كمان` : '';
    const link = U.shareLink();
    const text = `📒 كلماتي في LingoAI (${list.length} كلمة):\n${lines}${more}`;
    const res = await U.share({ title: 'كلماتي في LingoAI', text: text + (link ? '\n\n🦉 جرّب LingoAI: ' + link : '') });
    if (res === 'shared' || res === 'cancelled') return;
    const ok = await U.copy(text);
    UI.toast(ok ? `📋 اتنسخت ${shown.length} كلمة — الصقها في أي مكان` : '⚠️ المشاركة مش متاحة هنا', ok ? 'success' : 'info', 3200);
  };

  paintList();
};

/* ================= LIBRARY (قصص + اختبارات المستوى) ================= */
Views.library = function (el, param) {
  const s = Store.state;
  if (param === 'exams' || param === 'stories') Views._libTab = param;
  let tab = Views._libTab || 'stories';
  const storiesDone = Store.stories.filter(x => s.stories && s.stories[x.id] && s.stories[x.id].done).length;
  const examsPassed = LEVELS.filter(lv => s.exams && s.exams[lv.id] && s.exams[lv.id].passed).length;

  el.innerHTML = `
  <div class="page library-page">
    <div class="page-head">
      <div>
        <h1>📚 المكتبة</h1>
        <p class="muted">قصص قصيرة متدرجة على مستواك تقرأها وتسمعها وتتعلم كلماتها، واختبارات نهاية مستوى بشهادة إنجاز قابلة للطباعة.</p>
      </div>
      <span class="badge badge-soft">📖 ${storiesDone}/${Store.stories.length} قصة • 🎓 ${examsPassed}/${LEVELS.length} شهادة</span>
    </div>
    <div class="tabs" id="lib-tabs">
      <button class="tab ${tab === 'stories' ? 'active' : ''}" data-lib="stories" type="button">📖 القصص القصيرة (${Store.stories.length})</button>
      <button class="tab ${tab === 'exams' ? 'active' : ''}" data-lib="exams" type="button">🏅 اختبارات المستوى (${LEVELS.length})</button>
    </div>
    <div id="lib-content"></div>
  </div>`;

  const content = el.querySelector('#lib-content');

  el.querySelector('#lib-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lib]');
    if (!b) return;
    tab = b.dataset.lib; Views._libTab = tab;
    U.qsa('#lib-tabs .tab', el).forEach(t => t.classList.toggle('active', t.dataset.lib === tab));
    renderTab();
  });

  function renderStories() {
    let html = '';
    for (const lv of LEVELS) {
      const list = Store.stories.filter(x => x.level === lv.id);
      if (!list.length) continue;
      const done = list.filter(x => s.stories && s.stories[x.id] && s.stories[x.id].done).length;
      html += `<section class="level-section" style="--lv:${lv.color}">
        <div class="lib-level-head"><span class="g-lvl" style="background:${lv.color}">${lv.id}</span><h2>${lv.icon} ${lv.title}</h2><span class="muted small">${done}/${list.length} قصة مكتملة</span></div>
        <div class="story-grid">
          ${list.map(st => {
            const rec = s.stories && s.stories[st.id];
            const isDone = !!(rec && rec.done);
            return `<div class="story-card ${isDone ? 'done' : ''}" data-story="${st.id}" tabindex="0" role="button" style="--lv:${lv.color}">
              <div class="story-cover"><span class="story-ico">${st.icon}</span><span class="story-lv">${st.level}</span></div>
              <div class="story-body">
                <div class="story-en en" dir="ltr">${U.esc(st.title)}</div>
                <h3>${U.esc(st.titleAr)}</h3>
                <p>${U.esc(st.desc)}</p>
                <div class="dlg-foot">
                  <span class="muted small">⏱️ ${st.minutes} دقيقة • ${st.lines.length} سطر • ${st.questions.length} أسئلة</span>
                  ${isDone ? `<span class="pill pill-green">✅ مقروءة • ${rec.best}%</span>` : '<span class="pill">جديدة</span>'}
                </div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </section>`;
    }
    content.innerHTML = html || '<div class="card empty-state"><div class="big-emoji">📖</div><h3>مفيش قصص بعد</h3></div>';
    U.qsa('.story-card', content).forEach(c => {
      const go = () => App.navigate('#/story/' + c.dataset.story);
      c.onclick = go;
      c.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
  }

  function renderExams() {
    let html = `<div class="exam-grid">`;
    for (const lv of LEVELS) {
      const ex = Store.examByLevel(lv.id);
      if (!ex) continue;
      const rec = s.exams && s.exams[lv.id];
      const unlocked = Store.examUnlocked(lv.id);
      const prog = Store.levelProgress(lv.id);
      const passed = !!(rec && rec.passed);
      html += `<div class="exam-card ${passed ? 'passed' : ''} ${unlocked ? '' : 'locked'}" style="--lv:${lv.color}">
        <div class="exam-card-top"><span class="exam-lv-ico">${passed ? '🎓' : lv.icon}</span><span class="pill">${lv.id}</span>${passed ? '<span class="badge badge-gold">ناجح</span>' : ''}</div>
        <h3>${U.esc(ex.title)}</h3>
        <p>${U.esc(ex.desc)}</p>
        <div class="exam-facts"><span>📝 ${ex.questions.length} سؤال</span><span>⏱️ ${ex.minutes} دقيقة</span><span>🎯 النجاح ${ex.pass}%</span><span>⚡ +${ex.xp} XP</span></div>
        ${rec ? `<div class="exam-best">أفضل نتيجة: <b>${rec.best}%</b> • محاولات: ${rec.attempts}</div>` : ''}
        ${unlocked
          ? `<div class="exam-actions"><button class="btn btn-primary" data-exam="${lv.id}" type="button">${rec ? '🔁 إعادة الاختبار' : '🏅 ابدأ الاختبار'}</button>${passed ? `<button class="btn btn-soft" data-cert="${lv.id}" type="button">🎓 شهادتي</button>` : ''}</div>`
          : `<div class="exam-locked-note"><span>🔒 مقفل — أكمل دروس مستوى ${lv.id} (${prog.done}/${prog.total})</span><div class="bar"><div class="bar-fill" style="width:${prog.pct}%"></div></div></div>`}
      </div>`;
    }
    html += `</div>`;
    html += `<div class="card tip-card"><div class="tip-ico">💡</div><div><b>نصيحة:</b> اختبار المستوى بيفتح لما تخلّص كل دروس المستوى. لو النتيجة أقل من ${70}%، راجع الدروس والقصص وكرر المحاولة — المحاولات مش محدودة، وأفضل نتيجة هي اللي بتتحفظ.</div></div>`;
    content.innerHTML = html;
    U.on(content, 'click', '[data-exam]', (e, t) => App.navigate('#/exam/' + t.dataset.exam));
    U.on(content, 'click', '[data-cert]', (e, t) => Views.openCertificate(t.dataset.cert));
  }

  function renderTab() {
    if (tab === 'exams') renderExams(); else renderStories();
  }
  renderTab();
};

/* ================= STORY READER ================= */
Views.story = function (el, id) {
  const st = Store.storyById(id);
  if (!st) {
    el.innerHTML = `<div class="page"><div class="card empty-state"><div class="big-emoji">🔍</div><h2>القصة غير موجودة</h2><a class="btn btn-primary" href="#/library">العودة للمكتبة</a></div></div>`;
    return;
  }
  const s = Store.state;
  const lv = LEVELS.find(l => l.id === st.level) || { color: '#6C5CE7', id: st.level };
  const qs = st.questions || [];
  let showAr = false;
  let reading = false, readToken = 0;
  let activeWord = null;
  const answers = new Array(qs.length).fill(null);
  let quizDone = false;

  /* glossary for tap-to-translate */
  const gloss = {};
  for (const v of (st.vocab || [])) {
    gloss[U.normEn(v.en)] = { en: v.en, ar: v.ar };
    for (const w of v.en.split(/\s+/)) if (w.length > 2) gloss[U.normEn(w)] = { en: v.en, ar: v.ar };
  }
  function findMeaning(raw) {
    const w = String(raw || '').toLowerCase();
    const tries = [w];
    if (/ies$/.test(w)) tries.push(w.replace(/ies$/, 'y'));
    if (/es$/.test(w)) tries.push(w.replace(/es$/, ''));
    if (/s$/.test(w)) tries.push(w.replace(/s$/, ''));
    if (/ied$/.test(w)) tries.push(w.replace(/ied$/, 'y'));
    if (/ed$/.test(w)) { tries.push(w.replace(/ed$/, '')); tries.push(w.replace(/d$/, '')); }
    if (/ing$/.test(w)) { tries.push(w.replace(/ing$/, '')); tries.push(w.replace(/ing$/, 'e')); if (/([a-z])\1ing$/.test(w)) tries.push(w.replace(/ing$/, '').slice(0, -1)); }
    for (const t of tries) {
      const k = U.normEn(t);
      if (!k) continue;
      if (gloss[k]) return gloss[k];
      const v = Store.lookupVocab(t);
      if (v) return { en: v.en, ar: v.ar };
    }
    return null;
  }
  function wordsHTML(text) {
    return U.esc(text).split(/(\s+)/).map(tok => {
      if (/^\s+$/.test(tok)) return tok;
      return tok.replace(/[A-Za-z][A-Za-z\u2019'\-]*/g, (w) => `<span class="sw" data-w="${U.esc(w.replace(/[\u2019']s$/i, '').toLowerCase())}">${w}</span>`);
    }).join('');
  }

  el.innerHTML = `
  <div class="page story-page" style="--lv:${lv.color}">
    <div class="page-head">
      <div>
        <a class="btn btn-ghost btn-sm" href="#/library">→ رجوع للمكتبة</a>
        <h1>${st.icon} ${U.esc(st.titleAr)}</h1>
        <p class="muted"><span class="en" dir="ltr">${U.esc(st.title)}</span> • مستوى ${st.level} • ⏱️ ${st.minutes} دقيقة</p>
      </div>
      <div class="story-tools">
        <button class="btn btn-soft btn-sm" id="toggle-ar" type="button">👁️ إظهار الترجمة</button>
        <button class="btn btn-soft btn-sm" id="read-aloud" type="button">▶️ اسمع القصة كاملة</button>
        <button class="btn btn-ghost btn-sm" id="stop-aloud" type="button">⏹️ إيقاف</button>
      </div>
    </div>

    <div class="story-layout">
      <div class="card story-reader" id="story-reader">
        <div class="story-lines">
          ${st.lines.map((ln, i) => `<div class="story-line ${i === 0 ? 'current' : ''}" data-line="${i}">
            <span class="line-no">${i + 1}</span>
            <div class="line-main">
              <div class="line-en en" dir="ltr">${wordsHTML(ln.en)}</div>
              <div class="line-ar hidden-ar" data-ar="${i}">${U.esc(ln.ar)}</div>
            </div>
            <button class="speaker-mini" data-say="${U.esc(ln.en)}" type="button" title="اسمع الجملة">🔊</button>
          </div>`).join('')}
        </div>
        <div class="word-tip" id="word-tip">💡 اضغط على أي كلمة إنجليزية عشان تشوف معناها هنا.</div>
      </div>

      <aside class="story-side">
        <div class="card story-glossary">
          <div class="card-head"><h3>🔑 كلمات مهمة</h3><span class="muted small">${(st.vocab || []).length} كلمة</span></div>
          <div class="gloss-list">
            ${(st.vocab || []).map(v => `<div class="gloss-row">
              <div class="gloss-txt"><b class="en" dir="ltr">${U.esc(v.en)}</b><span>${U.esc(v.ar)}</span></div>
              <button class="speaker-mini" data-say="${U.esc(v.en)}" type="button" title="اسمع">🔊</button>
            </div>`).join('')}
          </div>
          <div class="muted small gloss-note">لما تخلّص القصة والأسئلة، الكلمات دي هتتضاف تلقائياً للمراجعة الذكية.</div>
        </div>
      </aside>
    </div>

    <div class="card story-quiz" id="story-quiz"></div>
  </div>`;

  const quiz = el.querySelector('#story-quiz');
  const tip = el.querySelector('#word-tip');
  const reader = el.querySelector('#story-reader');

  /* ----- Arabic translation toggle ----- */
  const toggleBtn = el.querySelector('#toggle-ar');
  toggleBtn.onclick = () => {
    showAr = !showAr;
    U.qsa('.line-ar', el).forEach(x => x.classList.toggle('hidden-ar', !showAr));
    toggleBtn.textContent = showAr ? '🙈 إخفاء الترجمة' : '👁️ إظهار الترجمة';
  };

  /* ----- Read aloud ----- */
  async function readAloud() {
    if (reading) { reading = false; readToken++; Speech.stop(); return; }
    reading = true; const token = ++readToken;
    const lines = U.qsa('.story-line', el);
    const btn = el.querySelector('#read-aloud');
    if (btn) btn.textContent = '⏸️ إيقاف القراءة';
    for (let i = 0; i < st.lines.length; i++) {
      if (!reading || token !== readToken) break;
      lines.forEach(l => l.classList.remove('reading'));
      lines[i].classList.add('reading');
      try { lines[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {}
      await Speech.speak(st.lines[i].en);
    }
    if (token === readToken) {
      lines.forEach(l => l.classList.remove('reading'));
      reading = false;
      if (btn) btn.textContent = '▶️ اسمع القصة كاملة';
    }
  }
  el.querySelector('#read-aloud').onclick = readAloud;
  el.querySelector('#stop-aloud').onclick = () => {
    reading = false; readToken++; Speech.stop();
    U.qsa('.story-line', el).forEach(l => l.classList.remove('reading'));
    const btn = el.querySelector('#read-aloud'); if (btn) btn.textContent = '▶️ اسمع القصة كاملة';
  };
  Views._cleanup = function () { reading = false; readToken++; Speech.stop(); Speech.cancelListen(); };

  /* ----- Tap a word ----- */
  reader.addEventListener('click', (e) => {
    const sw = e.target.closest('.sw');
    if (!sw) return;
    U.qsa('.sw.active', reader).forEach(x => x.classList.remove('active'));
    sw.classList.add('active');
    const w = sw.dataset.w;
    const m = findMeaning(w);
    if (!m) {
      activeWord = null;
      tip.innerHTML = `💡 مفيش ترجمة جاهزة لكلمة <b class="en" dir="ltr">${U.esc(w)}</b> في القاموس المدمج — جرّب كلمة تانية.`;
      return;
    }
    activeWord = { en: sw.textContent.replace(/[^A-Za-z\u2019'\-]/g, ''), base: m.en, ar: m.ar };
    tip.innerHTML = `💡 <b class="en" dir="ltr">${U.esc(activeWord.en)}</b> = <b>${U.esc(m.ar)}</b>
      <button class="speaker-mini" data-say="${U.esc(activeWord.en)}" type="button" title="اسمع">🔊</button>
      <button class="btn-mini-soft" id="tip-add" type="button">➕ أضف للمراجعة</button>`;
    const add = tip.querySelector('#tip-add');
    if (add) add.onclick = () => {
      const r = Store.addWord(activeWord.en, activeWord.ar, { lessonId: 'story:' + st.id, level: st.level });
      if (r.ok) { UI.toast(r.existing ? 'الكلمة موجودة في المراجعة بالفعل' : '✅ اتضافت للمراجعة الذكية', 'success'); if (!r.existing) Sound.play('xp'); }
      add.textContent = '✓ في المراجعة';
      add.disabled = true;
    };
  });

  /* ----- Comprehension quiz ----- */
  function paintQuiz() {
    quiz.innerHTML = `
      <div class="card-head"><h3>🧠 أسئلة الفهم</h3><span class="muted small" id="quiz-count"></span></div>
      <div class="story-qs">
        ${qs.map((q, qi) => `<div class="story-q" data-qi="${qi}">
          <div class="sq-title"><span class="sq-num">${qi + 1}</span><span>${U.esc(q.q)}</span></div>
          <div class="options options-test sq-options">
            ${q.options.map((o, oi) => `<button class="option" data-qi="${qi}" data-oi="${oi}" type="button"><span class="opt-key">${oi + 1}</span><span class="opt-text" dir="auto">${U.esc(o)}</span></button>`).join('')}
          </div>
        </div>`).join('')}
      </div>
      <div id="quiz-result"></div>`;
    updateQuizCount();
  }
  function updateQuizCount() {
    const c = quiz.querySelector('#quiz-count');
    if (c) c.textContent = `${answers.filter(x => x != null).length}/${qs.length} تمت الإجابة${quizDone ? ' ✅' : ''}`;
  }
  function finishQuiz() {
    quizDone = true;
    const correct = answers.reduce((a, x, i) => a + (x === qs[i].a ? 1 : 0), 0);
    const score = Math.round(correct / Math.max(1, qs.length) * 100);
    const res = Store.completeStory(st, { score, correct, total: qs.length });
    const rec = Store.state.stories[st.id];
    const next = Store.stories[Store.stories.indexOf(st) + 1];
    Sound.play(score >= 60 ? 'complete' : 'click');
    if (score === 100) setTimeout(() => UI.confetti(110), 150);
    App.updateHud();
    const box = quiz.querySelector('#quiz-result');
    if (box) {
      box.innerHTML = `<div class="story-result ${score === 100 ? 'perfect' : ''}">
        <div class="sr-emoji">${score === 100 ? '🏆' : score >= 60 ? '🎉' : '📖'}</div>
        <div class="sr-main">
          <h3>${score === 100 ? 'ممتاز! فهمت القصة بالكامل' : score >= 60 ? 'أحسنت! أكملت القصة' : 'كمّلت القصة — جرّب تقراها تاني'}</h3>
          <p class="muted">${correct} من ${qs.length} إجابات صحيحة (${score}%)${rec ? ` • أفضل نتيجة: ${rec.best}%` : ''}</p>
          <div class="sr-reward">
            ${res.first ? `<span class="pill pill-green">+${res.xp} XP</span>` : '<span class="pill">قراءة إضافية — مفيش XP جديد</span>'}
            ${res.added ? `<span class="pill pill-amber">📒 +${res.added} كلمة جديدة في المراجعة الذكية</span>` : '<span class="pill">🔁 كلمات القصة في المراجعة بالفعل</span>'}
          </div>
          <div class="result-actions">
            ${next ? `<a class="btn btn-primary" href="#/story/${next.id}">القصة التالية: ${U.esc(next.titleAr)} ←</a>` : '<a class="btn btn-primary" href="#/library">المكتبة ←</a>'}
            <a class="btn btn-soft" href="#/review">🔁 راجع كلمات القصة</a>
            <a class="btn btn-ghost" href="#/library">📚 كل القصص</a>
          </div>
        </div>
      </div>`;
      box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    updateQuizCount();
  }
  quiz.addEventListener('click', (e) => {
    const b = e.target.closest('.option');
    if (!b || quizDone) return;
    const qi = Number(b.dataset.qi), oi = Number(b.dataset.oi);
    if (answers[qi] != null) return;
    answers[qi] = oi;
    const q = qs[qi];
    U.qsa(`.story-q[data-qi="${qi}"] .option`, quiz).forEach((x, xi) => {
      x.disabled = true;
      if (xi === q.a) x.classList.add('correct');
      else if (xi === oi) x.classList.add('wrong');
    });
    Sound.play(oi === q.a ? 'correct' : 'wrong');
    updateQuizCount();
    if (answers.every(x => x != null)) setTimeout(finishQuiz, 350);
  });
  paintQuiz();
};

/* ================= CERTIFICATE ================= */
Views.certHTML = function (level, rec) {
  const lv = LEVELS.find(l => l.id === level) || { id: level, title: level, icon: '🎓', color: '#6C5CE7' };
  const name = (Store.state.profile && Store.state.profile.name) || 'الطالب';
  const date = rec && rec.passedDate ? U.fmtDate(rec.passedDate) : U.fmtDate(Date.now());
  const score = rec && rec.best != null ? rec.best : '';
  const ref = 'LAI-' + lv.id + '-' + (rec && rec.passedDate ? new Date(rec.passedDate).getTime() : Date.now()).toString(36).toUpperCase().slice(-6);
  return `<div id="cert-wrap" class="certificate" style="--lv:${lv.color}">
    <div class="cert-inner">
      <div class="cert-ornament cert-ornament-1">★</div>
      <div class="cert-ornament cert-ornament-2">★</div>
      <div class="cert-brand"><span class="cert-logo">🦉</span><span><b>LingoAI</b><small>اتعلم إنجليزي بذكاء</small></span></div>
      <div class="cert-kicker">شهادة إنجاز</div>
      <div class="cert-title">Certificate of Achievement</div>
      <div class="cert-text">تشهد منصة <b>LingoAI</b> بأن</div>
      <div class="cert-name">${U.esc(name)}</div>
      <div class="cert-text">قد اجتاز بنجاح <b>${U.esc(lv.title)}</b> (${U.esc(lv.id)}) بتقدير <b>${U.esc(String(score))}%</b><br>في اختبار نهاية المستوى وفق الإطار الأوروبي المرجعي للغات (CEFR).</div>
      <div class="cert-medal">${lv.icon}</div>
      <div class="cert-foot">
        <div><span>التاريخ</span><b>${U.esc(date)}</b></div>
        <div class="cert-seal">🎓<small>شهادة LingoAI</small></div>
        <div><span>الرقم المرجعي</span><b class="en" dir="ltr">${U.esc(ref)}</b></div>
      </div>
    </div>
  </div>`;
};

Views.openCertificate = function (level) {
  const ex = Store.examByLevel(level);
  const rec = Store.state.exams && Store.state.exams[level];
  if (!ex || !rec || !rec.passed) { UI.toast('لسه مفيش شهادة للمستوى ده — انجح في الاختبار الأول', 'info'); return; }
  const m = UI.modal(`
    <div class="modal-head"><h3>🎓 شهادة مستوى ${U.esc(level)}</h3><button class="icon-btn" data-close-modal type="button">✕</button></div>
    <div class="modal-body cert-modal-body">${Views.certHTML(level, rec)}</div>
    <div class="modal-foot">
      <button class="btn btn-ghost" data-close-modal type="button">إغلاق</button>
      <button class="btn btn-soft" id="cert-share" type="button">📤 مشاركة</button>
      <button class="btn btn-primary" id="cert-print" type="button">🖨️ طباعة / حفظ PDF</button>
    </div>`);
  m.el.classList.add('modal-cert');
  m.el.querySelector('#cert-print').onclick = () => { try { window.print(); } catch (_) {} };
  m.el.querySelector('#cert-share').onclick = () => Views.shareCert(level);
};

// Share a passed-level certificate (Web Share API when available, otherwise copies a ready message)
Views.shareCert = async function (level) {
  const lv = LEVELS.find(l => l.id === level) || { id: level, title: level };
  const rec = Store.state.exams && Store.state.exams[level];
  if (!rec || !rec.passed) { UI.toast('لسه مفيش شهادة للمستوى ده', 'info'); return; }
  const link = U.shareLink();
  const text = `🎓 حصلت على شهادة LingoAI في مستوى ${lv.title} (${lv.id}) بتقدير ${rec.best}%!\n🦉 LingoAI: اتعلم إنجليزي من A1 لـ C1 — دروس تفاعلية، قصص، اختبارات وشهادات.${link ? '\n' + link : ''}`;
  const res = await U.share({ title: `شهادة LingoAI — مستوى ${lv.id}`, text });
  if (res === 'shared' || res === 'cancelled') return;
  const ok = await U.copy(text);
  UI.toast(ok ? '📋 اتنسخت رسالة الشهادة — الصقها في أي مكان' : '⚠️ المشاركة مش متاحة هنا — استخدم «طباعة / حفظ PDF»', ok ? 'success' : 'info', 3600);
};

/* ================= LEVEL EXAM ================= */
Views.exam = function (el, level) {
  const ex = Store.examByLevel(level);
  if (!ex) {
    el.innerHTML = `<div class="page"><div class="card empty-state"><div class="big-emoji">🔍</div><h2>الاختبار غير موجود</h2><a class="btn btn-primary" href="#/library">العودة للمكتبة</a></div></div>`;
    return;
  }
  const s = Store.state;
  const qs = ex.questions;
  const n = qs.length;
  const lv = LEVELS.find(l => l.id === level) || { id: level, title: level, icon: '🏅', color: '#6C5CE7', desc: '' };
  const SKILLS = [['grammar', '🧩', 'التراكيب'], ['vocab', '📚', 'المفردات'], ['reading', '📖', 'القراءة'], ['listening', '👂', 'الاستماع']];
  const skillName = (k) => { const f = SKILLS.find(x => x[0] === k); return f ? f[2] : 'عام'; };
  let timer = null, endAt = 0, startedAt = 0;

  Views._cleanup = function () { if (timer) { clearInterval(timer); timer = null; } Speech.stop(); Speech.cancelListen(); };

  function fmtLeft(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }

  function paintIntro() {
    if (timer) { clearInterval(timer); timer = null; }
    const rec = s.exams && s.exams[level];
    const unlocked = Store.examUnlocked(level);
    const prog = Store.levelProgress(level);
    if (!unlocked && !(rec && rec.passed)) {
      el.innerHTML = `<div class="page exam-page"><div class="card empty-state">
        <div class="big-emoji">🔒</div>
        <h2>${U.esc(ex.title)} — مقفل</h2>
        <p class="muted">أكمل كل دروس مستوى ${level} الأول عشان تفتح الاختبار النهائي وتحصل على شهادة المستوى. أنجزت ${prog.done} من ${prog.total} درس.</p>
        <div class="bar bar-lg" style="max-width:420px;margin:0 auto 18px"><div class="bar-fill" style="width:${prog.pct}%;background:${lv.color}"></div></div>
        <div class="result-actions"><a class="btn btn-primary btn-lg" href="#/path">🗺️ اكمل دروس المستوى</a><a class="btn btn-soft btn-lg" href="#/library">📚 المكتبة</a></div>
      </div></div>`;
      return;
    }
    el.innerHTML = `<div class="page exam-page" style="--lv:${lv.color}">
      <div class="page-head">
        <div>
          <a class="btn btn-ghost btn-sm" href="#/library">→ رجوع للمكتبة</a>
          <h1>🏅 ${U.esc(ex.title)}</h1>
          <p class="muted">${U.esc(ex.desc)}</p>
        </div>
        <span class="pill" style="background:${lv.color};color:#fff">${lv.icon} ${U.esc(lv.title)}</span>
      </div>
      <div class="card exam-intro">
        <div class="exam-intro-grid">
          <div class="ei-item"><b>${n}</b><span>سؤال</span></div>
          <div class="ei-item"><b>${ex.minutes}</b><span>دقيقة</span></div>
          <div class="ei-item"><b>${ex.pass}%</b><span>درجة النجاح</span></div>
          <div class="ei-item"><b>+${ex.xp} XP</b><span>+ ${ex.gems || 20} 💎 عند أول نجاح</span></div>
        </div>
        <div class="exam-skills">
          ${SKILLS.map(([k, icon, label]) => { const c = qs.filter(q => (q.skill || 'grammar') === k).length; return c ? `<span class="pill">${icon} ${label}: ${c}</span>` : ''; }).join('')}
        </div>
        <ul class="exam-rules">
          <li>الأسئلة اختيار من متعدد — سؤال واحد في كل شاشة، وتقدر ترجع لأي سؤال قبل التسليم.</li>
          <li>أسئلة الاستماع 📻 بتشتغل بصوت المتصفح — تقدر تسمعها أكتر من مرة.</li>
          <li>لما الوقت يخلص، الاختبار بيتسلّم تلقائياً. النجاح من ${ex.pass}% وبعدها بتحصل على <b>شهادة إنجاز قابلة للطباعة / حفظ PDF</b>.</li>
          <li>المحاولات غير محدودة وأفضل نتيجة هي اللي بتتحفظ.</li>
        </ul>
        ${rec ? `<div class="exam-prev">📊 محاولاتك السابقة: ${rec.attempts} • أفضل نتيجة: <b>${rec.best}%</b>${rec.passed ? ' • ✅ ناجح' : ''}</div>` : ''}
        <div class="result-actions">
          <button class="btn btn-primary btn-lg" id="exam-start" type="button">🏅 ابدأ الاختبار</button>
          ${rec && rec.passed ? '<button class="btn btn-soft btn-lg" id="exam-cert" type="button">🎓 شهادتي</button>' : ''}
          <a class="btn btn-ghost btn-lg" href="#/library">رجوع</a>
        </div>
      </div>
    </div>`;
    el.querySelector('#exam-start').onclick = startExam;
    const cp = el.querySelector('#exam-cert');
    if (cp) cp.onclick = () => Views.openCertificate(level);
  }

  function startExam() {
    const answers = new Array(n).fill(null);
    let idx = 0, done = false;
    startedAt = Date.now(); endAt = startedAt + (ex.minutes || 10) * 60000;
    Speech.stop(); Sound.play('click');

    function tick() {
      if (done) return;
      const left = endAt - Date.now();
      const t = el.querySelector('#exam-timer');
      if (t) { t.textContent = '⏱️ ' + fmtLeft(left); t.classList.toggle('low', left <= 60000); }
      if (left <= 0) finishExam(true);
    }

    function paint() {
      const q = qs[idx];
      const answered = answers.filter(x => x != null).length;
      const sel = answers[idx];
      el.innerHTML = `<div class="page exam-page" style="--lv:${lv.color}">
        <div class="card exam-top">
          <div class="exam-top-main"><b>${U.esc(ex.title)}</b><span class="muted small">سؤال ${idx + 1} من ${n} • تمت الإجابة عن ${answered}</span></div>
          <div class="exam-timer" id="exam-timer">⏱️ --:--</div>
        </div>
        <div class="bar bar-lg"><div class="bar-fill" style="width:${Math.round(answered / n * 100)}%;background:${lv.color}"></div></div>
        <div class="card exam-q-card">
          <div class="exam-q-top"><span class="pill">${skillName(q.skill || 'grammar')}</span><span class="muted small">${idx + 1} / ${n}</span></div>
          ${q.say ? `<div class="exam-listen"><button class="speaker-btn big" data-say="${U.esc(q.say)}" type="button" title="اسمع">🔊</button><div class="q-listen-hint">اضغط للاستماع — تقدر تسمعها أكتر من مرة</div></div>` : ''}
          <h2 class="exam-q"><span dir="auto">${U.esc(q.q)}</span></h2>
          <div class="options options-test" id="exam-options">
            ${q.options.map((o, i) => `<button class="option ${sel === i ? 'selected' : ''}" data-i="${i}" type="button"><span class="opt-key">${i + 1}</span><span class="opt-text" dir="auto">${U.esc(o)}</span></button>`).join('')}
          </div>
          <div class="exam-dots" title="حالة الأسئلة">
            ${qs.map((_, i) => `<button type="button" class="exam-dot ${answers[i] != null ? 'done' : ''} ${i === idx ? 'cur' : ''}" data-jump="${i}" title="سؤال ${i + 1}">${i + 1}</button>`).join('')}
          </div>
          <div class="exam-nav">
            <button class="btn btn-ghost" id="exam-prev" type="button" ${idx === 0 ? 'disabled' : ''}>→ السابق</button>
            <button class="btn btn-primary btn-lg" id="exam-next" type="button" ${sel == null ? 'disabled' : ''}>${idx === n - 1 ? '✅ إنهاء وتسليم' : 'التالي ←'}</button>
          </div>
          <div class="muted small exam-tip">${sel == null ? 'اختار إجابة عشان تكمّل — أو ارجع لسؤال تاني من الأرقام.' : '✅ اخترت إجابتك. تقدر تغيّرها أو تكمل.'}</div>
        </div>
      </div>`;
      tick();
      U.qsa('#exam-options .option', el).forEach(b => {
        b.onclick = () => {
          if (done) return;
          answers[idx] = Number(b.dataset.i);
          Sound.play('click');
          paint();
        };
      });
      U.qsa('.exam-dot', el).forEach(b => { b.onclick = () => { if (!done) go(Number(b.dataset.jump)); }; });
      const prev = el.querySelector('#exam-prev'); if (prev) prev.onclick = () => { if (idx > 0) go(idx - 1); };
      const next = el.querySelector('#exam-next'); if (next) next.onclick = () => {
        if (answers[idx] == null) return;
        if (idx < n - 1) { go(idx + 1); return; }
        const left = answers.filter(x => x == null).length;
        if (!left) { finishExam(false); return; }
        UI.confirm('تسليم الاختبار؟', `فيه ${left} سؤال لسه من غير إجابة وهيتحسبوا غلط. تحب ترجع لهم ولا تسلّم؟`, 'سلّم الاختبار', false).then((ok) => {
          if (ok && !done) finishExam(false);
          else if (!done) { const first = answers.findIndex(x => x == null); if (first >= 0) go(first); }
        });
      };
    }

    function go(i) {
      idx = U.clamp(i, 0, n - 1);
      paint();
      const q = qs[idx];
      if (q && q.say) setTimeout(() => { if (!done) Speech.speak(q.say); }, 280);
    }

    function finishExam(auto) {
      if (done) return;
      done = true;
      if (timer) { clearInterval(timer); timer = null; }
      UI.closeModal();
      Speech.stop();
      const secs = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const correct = answers.reduce((a, x, i) => a + (x === qs[i].a ? 1 : 0), 0);
      const res = Store.recordExam(level, correct, n);
      const rec = Store.state.exams[level];
      const skillStats = SKILLS.map(([k, icon, label]) => {
        const list = qs.map((q, i) => ({ q, i })).filter(x => (x.q.skill || 'grammar') === k);
        return { k, icon, label, total: list.length, right: list.filter(x => answers[x.i] === x.q.a).length };
      }).filter(x => x.total);
      const weakSkills = skillStats.filter(x => x.right / x.total < 0.7).map(x => x.label);
      const wrong = qs.map((q, i) => ({ q, i, chosen: answers[i] })).filter(x => x.chosen !== x.q.a);

      el.innerHTML = `<div class="page exam-page exam-result-page" style="--lv:${lv.color}">
        <div class="card exam-result-card">
          <div class="result-emoji">${res.passed ? '🎓' : '📘'}</div>
          <h1>${res.passed ? (res.firstPass ? 'مبروك! نجحت وحصلت على الشهادة' : 'أحسنت! نجحت في الاختبار') : 'لسه محتاج شوية مراجعة'}</h1>
          <p class="muted">${U.esc(ex.title)} • ${auto ? 'انتهى الوقت وتم التسليم تلقائياً' : 'تم التسليم'} • النجاح من ${ex.pass}%</p>
          <div class="result-stats">
            <div class="rs-item"><b>${res.pct}%</b><span>النتيجة</span></div>
            <div class="rs-item"><b>${correct}/${n}</b><span>إجابات صحيحة</span></div>
            <div class="rs-item"><b>${res.xp ? '+' + res.xp : '—'}</b><span>XP</span></div>
            <div class="rs-item"><b>${res.gems ? '+' + res.gems + ' 💎' : (rec.passed ? 'أفضل: ' + rec.best + '%' : '—')}</b><span>${res.gems ? 'مكافأة أول نجاح' : 'أفضل نتيجة'}</span></div>
          </div>
          <div class="exam-skill-bars">
            ${skillStats.map(sk => { const p = Math.round(sk.right / sk.total * 100); return `<div class="skill-row">
              <div class="skill-name">${sk.icon} ${sk.label}</div>
              <div class="bar"><div class="bar-fill ${p >= 80 ? 'good' : p >= 55 ? 'mid' : 'low'}" style="width:${p}%"></div></div>
              <div class="skill-val">${p}%<small>(${sk.right}/${sk.total})</small></div>
            </div>`; }).join('')}
          </div>
          ${res.passed ? '' : `<div class="exam-advice">💡 ${weakSkills.length ? `ركّز على: <b>${weakSkills.join('، ')}</b> — راجع دروس المستوى والقصص وجرّب تاني.` : 'إجاباتك قريبة جداً من النجاح — راجع أخطاءك وجرّب تاني.'}</div>`}
          <div class="result-actions">
            ${res.passed ? '<button class="btn btn-primary btn-lg" id="cert-print" type="button">🖨️ طباعة الشهادة / حفظ PDF</button><button class="btn btn-soft btn-lg" id="cert-share" type="button">📤 مشاركة الإنجاز</button>' : ''}
            <button class="btn ${res.passed ? 'btn-soft' : 'btn-primary'} btn-lg" id="exam-retry" type="button">🔁 إعادة الاختبار</button>
            <a class="btn btn-soft btn-lg" href="#/path">🗺️ راجع دروس المستوى</a>
            <a class="btn btn-ghost btn-lg" href="#/library">📚 المكتبة</a>
          </div>
        </div>

        ${res.passed ? `<div class="cert-preview-wrap">${Views.certHTML(level, rec)}</div>` : ''}

        ${wrong.length ? `<details class="card exam-review" ${res.passed ? '' : 'open'}>
          <summary>📋 راجع أخطاءك (${wrong.length} سؤال)</summary>
          <div class="exam-review-list">
            ${wrong.map((x, wi) => `<div class="exam-review-item">
              <div class="eri-q"><b>${wi + 1}.</b> ${x.q.say ? `<span class="en" dir="ltr">“${U.esc(x.q.say)}”</span> — ` : ''}${U.esc(x.q.q)}</div>
              <div class="eri-a bad">✕ إجابتك: ${x.chosen == null ? '<i>لم تُجب</i>' : `<span dir="auto">${U.esc(x.q.options[x.chosen])}</span>`}</div>
              <div class="eri-a good">✓ الصحيحة: <span dir="auto">${U.esc(x.q.options[x.q.a])}</span></div>
            </div>`).join('')}
          </div>
        </details>` : ''}
        ${rec && rec.attempts ? `<div class="muted small" style="text-align:center">📊 محاولة رقم ${rec.attempts} • أفضل نتيجة: ${rec.best}% • الوقت المستغرق: ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</div>` : ''}
      </div>`;

      App.updateHud();
      if (res.passed) { Sound.play('complete'); setTimeout(() => UI.confetti(res.firstPass ? 150 : 80), 150); }
      else Sound.play('wrong');

      const cp = el.querySelector('#cert-print'); if (cp) cp.onclick = () => { try { window.print(); } catch (_) {} };
      const cs = el.querySelector('#cert-share'); if (cs) cs.onclick = () => Views.shareCert(level);
      const rt = el.querySelector('#exam-retry'); if (rt) rt.onclick = () => paintIntro();
      window.scrollTo(0, 0); const vw = document.querySelector('.view'); if (vw) vw.scrollTop = 0;
    }

    paint();
    const q0 = qs[0];
    if (q0 && q0.say) setTimeout(() => { if (!done) Speech.speak(q0.say); }, 350);
    timer = setInterval(tick, 500);
    tick();
  }

  paintIntro();
};
