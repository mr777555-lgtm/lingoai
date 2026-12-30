/* ============ Store: state, SRS, gamification ============ */
const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];

function defaultState() {
  return {
    version: 2,
    onboarded: false,
    profile: { name: '', avatar: '🦉', created: Date.now() },
    placement: { done: false, level: null, score: 0 },
    goal: 30,
    xp: 0,
    gems: 20,
    hearts: 5,
    heartsAt: Date.now(),
    unlimitedHearts: false,
    streak: 0,
    bestStreak: 0,
    lastGoalDate: null,
    daily: { date: U.todayStr(), xp: 0, lessons: 0, reviews: 0, minutes: 0, speaking: 0 },
    quests: { date: '', list: [] },
    lessons: {},
    srs: {},
    skills: { vocab: { c: 0, w: 0 }, listening: { c: 0, w: 0 }, speaking: { c: 0, w: 0 }, writing: { c: 0, w: 0 }, grammar: { c: 0, w: 0 } },
    stats: { perfectLessons: 0, dialogues: 0, speakingTurns: 0, totalLessons: 0, totalReviews: 0, correct: 0, wrong: 0, stories: 0, examsPassed: 0, examAttempts: 0 },
    achievements: {},
    history: [],
    weekXp: {},
    dialogueBest: {},
    stories: {},
    exams: {},
    chat: [],
    settings: { theme: 'light', sound: true, ttsRate: 0.9, aiKey: '', aiBase: 'https://api.openai.com/v1', aiModel: 'gpt-4o-mini' }
  };
}

function mergeDefaults(target, defaults) {
  if (!target || typeof target !== 'object' || Array.isArray(target)) return defaults;
  for (const k of Object.keys(defaults)) {
    const d = defaults[k];
    if (d && typeof d === 'object' && !Array.isArray(d)) {
      target[k] = mergeDefaults(target[k] && typeof target[k] === 'object' && !Array.isArray(target[k]) ? target[k] : {}, d);
    } else if (target[k] === undefined) {
      target[k] = d;
    }
  }
  return target;
}

const ACHIEVEMENTS = [
  { id: 'first_lesson', icon: '🎯', title: 'البداية الصح', desc: 'أكمل أول درس', gems: 10, check: s => s.stats.totalLessons >= 1 },
  { id: 'streak_3', icon: '🔥', title: '3 أيام متواصلة', desc: 'حافظ على هدفك 3 أيام', gems: 15, check: s => s.streak >= 3 },
  { id: 'streak_7', icon: '🚀', title: 'أسبوع كامل', desc: 'حافظ على هدفك 7 أيام', gems: 30, check: s => s.streak >= 7 },
  { id: 'streak_30', icon: '🏆', title: 'شهر بطل', desc: 'حافظ على هدفك 30 يوماً', gems: 100, check: s => s.streak >= 30 },
  { id: 'xp_500', icon: '⚡', title: '500 XP', desc: 'اجمع 500 نقطة خبرة', gems: 20, check: s => s.xp >= 500 },
  { id: 'xp_2000', icon: '💎', title: '2000 XP', desc: 'اجمع 2000 نقطة خبرة', gems: 50, check: s => s.xp >= 2000 },
  { id: 'words_50', icon: '📚', title: 'ذاكرة حديدية', desc: 'أضف 50 كلمة لنظام المراجعة', gems: 25, check: s => Object.keys(s.srs).length >= 50 },
  { id: 'reviews_100', icon: '🔁', title: 'المثابر', desc: 'أكمل 100 مراجعة', gems: 30, check: s => s.stats.totalReviews >= 100 },
  { id: 'speaker_10', icon: '🎙️', title: 'لسان طلق', desc: 'انطق 10 جمل بصوت عالي', gems: 20, check: s => s.stats.speakingTurns >= 10 },
  { id: 'perfect_5', icon: '✨', title: 'دقة عالية', desc: 'أكمل 5 دروس بدون أخطاء', gems: 30, check: s => s.stats.perfectLessons >= 5 },
  { id: 'first_dialogue', icon: '💬', title: 'أول محادثة', desc: 'أكمل أول محادثة واقعية', gems: 20, check: s => s.stats.dialogues >= 1 },
  { id: 'level_a1', icon: '🌱', title: 'أكملت A1', desc: 'أنهِ كل دروس مستوى A1', gems: 40, check: s => Store.levelDone('A1') },
  { id: 'level_a2', icon: '🌿', title: 'أكملت A2', desc: 'أنهِ كل دروس مستوى A2', gems: 60, check: s => Store.levelDone('A2') },
  { id: 'level_b1', icon: '🌳', title: 'أكملت B1', desc: 'أنهِ كل دروس مستوى B1', gems: 80, check: s => Store.levelDone('B1') },
  { id: 'level_b2', icon: '🔥', title: 'أكملت B2', desc: 'أنهِ كل دروس مستوى B2', gems: 100, check: s => Store.levelDone('B2') },
  { id: 'level_c1', icon: '👑', title: 'أكملت C1', desc: 'أنهِ كل دروس مستوى C1', gems: 200, check: s => Store.levelDone('C1') },
  { id: 'story_3', icon: '📖', title: 'قارئ نهم', desc: 'أكمل 3 قصص قراءة', gems: 20, check: s => Object.keys(s.stories || {}).filter(k => s.stories[k] && s.stories[k].done).length >= 3 },
  { id: 'story_10', icon: '📚', title: 'مكتبة متنقلة', desc: 'أكمل 10 قصص قراءة', gems: 50, check: s => Object.keys(s.stories || {}).filter(k => s.stories[k] && s.stories[k].done).length >= 10 },
  { id: 'exam_a1', icon: '🎓', title: 'شهادة A1', desc: 'انجح في اختبار نهاية مستوى A1', gems: 30, check: s => !!(s.exams && s.exams.A1 && s.exams.A1.passed) },
  { id: 'exam_a2', icon: '🎓', title: 'شهادة A2', desc: 'انجح في اختبار نهاية مستوى A2', gems: 40, check: s => !!(s.exams && s.exams.A2 && s.exams.A2.passed) },
  { id: 'exam_b1', icon: '🎓', title: 'شهادة B1', desc: 'انجح في اختبار نهاية مستوى B1', gems: 50, check: s => !!(s.exams && s.exams.B1 && s.exams.B1.passed) },
  { id: 'exam_b2', icon: '🎓', title: 'شهادة B2', desc: 'انجح في اختبار نهاية مستوى B2', gems: 60, check: s => !!(s.exams && s.exams.B2 && s.exams.B2.passed) },
  { id: 'exam_c1', icon: '🎓', title: 'شهادة C1', desc: 'انجح في اختبار نهاية مستوى C1', gems: 100, check: s => !!(s.exams && s.exams.C1 && s.exams.C1.passed) }
];

const Store = {
  state: null,
  allLessons: [],
  units: [],
  vocabIndex: null,
  vocabByEn: null,
  stories: [],
  exams: {},
  _dirty: false,
  _newAchievements: [],

  initIndex() {
    this.units = window.CURRICULUM || [];
    this.stories = window.STORIES || [];
    this.exams = window.EXAMS || {};
    this.allLessons = [];
    this.units.forEach((u) => {
      u.lessons.forEach((l, li) => {
        this.allLessons.push({ lesson: l, unit: u, index: this.allLessons.length, lessonIndex: li });
      });
    });
  },

  // 'server' = local Node server persists state/progress.json | 'local' = static web/PWA build persists in this browser only
  storageMode: 'local',

  async load() {
    this.initIndex();
    let saved = null;
    this.storageMode = 'local';
    try {
      const r = await fetch('/api/state');
      if (r.ok) {
        const j = await r.json();
        const st = j && typeof j === 'object' && 'state' in j ? j.state : j;
        this.storageMode = 'server';
        if (st && st.profile) saved = st;
      }
    } catch (_) { this.storageMode = 'local'; }
    if (!saved) {
      try { const raw = localStorage.getItem('lingoai_state'); if (raw) saved = JSON.parse(raw); } catch (_) {}
    }
    this.state = mergeDefaults(saved || {}, defaultState());
    this.sanitize();
    return this.state;
  },

  sanitize() {
    const s = this.state;
    s.version = 2; // current schema version (old v1 saves are upgraded in-place by mergeDefaults)
    const today = U.todayStr();
    if (s.daily.date !== today) {
      s.daily = { date: today, xp: 0, lessons: 0, reviews: 0, minutes: 0, speaking: 0 };
    }
    if (s.quests.date !== today) this.makeQuests();
    this.syncHearts();
    // effective streak display value: streak breaks if missed a full day
    if (s.lastGoalDate && s.lastGoalDate !== today && U.daysBetween(s.lastGoalDate, today) > 1) {
      s.streak = 0;
    }
  },

  effectiveStreak() {
    const s = this.state, today = U.todayStr();
    if (!s.lastGoalDate) return 0;
    const diff = U.daysBetween(s.lastGoalDate, today);
    return diff <= 1 ? s.streak : 0;
  },

  goalMetToday() { return this.state.daily.xp >= this.state.goal; },

  save() {
    try { localStorage.setItem('lingoai_state', JSON.stringify(this.state)); } catch (_) {}
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this.saveNow(), 350);
  },
  async saveNow() {
    if (this.storageMode === 'local') return;
    try {
      await fetch('/api/state', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(this.state) });
    } catch (_) {}
  },

  /* ---------- Curriculum helpers ---------- */
  lessonById(id) { return this.allLessons.find(x => x.lesson.id === id); },
  nextLesson() {
    for (const item of this.allLessons) {
      const st = this.state.lessons[item.lesson.id];
      if (!st || !st.done) return item;
    }
    return null;
  },
  nextUnlockedLesson() {
    for (const item of this.allLessons) {
      const st = this.state.lessons[item.lesson.id];
      if (!st || !st.done) return this.isLessonUnlocked(item.lesson.id) ? item : null;
    }
    return null;
  },
  isLessonUnlocked(id) {
    const item = this.lessonById(id);
    if (!item) return false;
    if (item.index === 0) return true;
    const prev = this.allLessons[item.index - 1];
    const prevSt = this.state.lessons[prev.lesson.id];
    return !!(prevSt && prevSt.done);
  },
  isUnitUnlocked(unitId) {
    const u = this.units.find(x => x.id === unitId);
    return u ? this.isLessonUnlocked(u.lessons[0].id) : false;
  },
  levelLessons(levelId) { return this.allLessons.filter(x => x.unit.level === levelId); },
  levelDone(levelId) {
    const ls = this.levelLessons(levelId);
    return ls.length > 0 && ls.every(x => this.state.lessons[x.lesson.id] && this.state.lessons[x.lesson.id].done);
  },
  levelProgress(levelId) {
    const ls = this.levelLessons(levelId);
    const done = ls.filter(x => this.state.lessons[x.lesson.id] && this.state.lessons[x.lesson.id].done).length;
    return { done, total: ls.length, pct: ls.length ? Math.round(done / ls.length * 100) : 0 };
  },
  currentLevel() {
    for (const lv of LEVEL_ORDER) {
      const ls = this.levelLessons(lv);
      if (ls.some(x => { const st = this.state.lessons[x.lesson.id]; return !(st && st.done); })) return lv;
    }
    return 'C1';
  },

  /* ---------- Vocab index ---------- */
  buildVocabIndex() {
    if (this.vocabIndex) return;
    this.vocabIndex = [];
    this.vocabByEn = new Map();
    for (const item of this.allLessons) {
      for (const v of item.lesson.vocab) {
        const info = { en: v.en, ar: v.ar, lessonId: item.lesson.id, level: item.unit.level, unitTitle: item.unit.title };
        this.vocabIndex.push(info);
        const k = U.normEn(v.en);
        if (!this.vocabByEn.has(k)) this.vocabByEn.set(k, info);
      }
    }
  },
  lookupVocab(text) {
    this.buildVocabIndex();
    const n = U.normEn(text);
    if (!n) return null;
    if (this.vocabByEn.has(n)) return this.vocabByEn.get(n);
    for (const [k, v] of this.vocabByEn) {
      if (k.length >= 4 && (n.includes(k) || k.includes(n))) return v;
    }
    return null;
  },
  searchVocab(q, limit = 400) {
    this.buildVocabIndex();
    const nq = U.normEn(q), aq = U.normAr(q);
    let list = this.vocabIndex;
    if (nq || aq) {
      list = list.filter(v => (nq && U.normEn(v.en).includes(nq)) || (aq && U.normAr(v.ar).includes(aq)));
    }
    return list.slice(0, limit);
  },

  /* ---------- Notebook (دفتر كلماتي) ---------- */
  storyById(id) { return this.stories.find(x => x.id === id) || null; },
  examByLevel(level) { return (this.exams || {})[level] || null; },
  _wordSource(lessonId) {
    const it = this.lessonById(lessonId);
    if (it) return { title: it.lesson.title, level: it.unit.level };
    if (lessonId === 'custom') return { title: 'كلمات مضافة', level: '' };
    const m = /^story:(.+)$/.exec(lessonId || '');
    if (m) { const st = this.storyById(m[1]); return { title: st ? st.titleAr : 'قصة', level: st ? st.level : '' }; }
    return { title: lessonId || '', level: '' };
  },
  wordStatus(w) {
    if (!w.inSrs) return { id: 'new', icon: '📘', label: 'من درس مكتمل' };
    if ((w.interval || 0) >= 3 * 86400000) return { id: 'mastered', icon: '⭐', label: 'متقنة' };
    if ((w.reps || 0) > 0) return { id: 'learning', icon: '📖', label: 'قيد التعلم' };
    return { id: 'new', icon: '🆕', label: 'جديدة' };
  },
  /* Every word the learner has met: SRS words (lessons, stories, custom) + vocab of completed lessons */
  notebookWords() {
    this.buildVocabIndex();
    const s = this.state;
    const map = new Map();
    for (const [key, it] of Object.entries(s.srs || {})) {
      if (it.kind !== 'w') continue;
      const src = this._wordSource(it.lessonId);
      map.set(U.normEn(it.en), {
        key, en: it.en, ar: it.ar, level: it.level || src.level || '', lessonId: it.lessonId, lessonTitle: src.title,
        inSrs: true, custom: it.lessonId === 'custom', due: it.due || 0, interval: it.interval || 0, reps: it.reps || 0,
        correct: it.correct || 0, wrong: it.wrong || 0, created: it.created || 0
      });
    }
    for (const item of this.allLessons) {
      const st = s.lessons[item.lesson.id];
      if (!st || !st.done || st.testedOut) continue;
      for (const v of item.lesson.vocab) {
        const k = U.normEn(v.en);
        if (map.has(k)) continue;
        map.set(k, {
          key: this.srsKey('w', item.lesson.id, v.en), en: v.en, ar: v.ar, level: item.unit.level, lessonId: item.lesson.id, lessonTitle: item.lesson.title,
          inSrs: false, custom: false, due: 0, interval: 0, reps: 0, correct: 0, wrong: 0, created: 0
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => (b.created || 0) - (a.created || 0) || a.en.localeCompare(b.en));
  },
  addWord(en, ar, { lessonId = 'custom', level = '' } = {}) {
    const e = String(en || '').trim().replace(/\s+/g, ' ');
    const a = String(ar || '').trim();
    if (!e || !a) return { ok: false, error: 'اكتب الكلمة ومعناها' };
    if (!/[A-Za-z]/.test(e)) return { ok: false, error: 'الكلمة لازم تكون بالإنجليزية' };
    const s = this.state;
    for (const [k, it] of Object.entries(s.srs)) {
      if (it.kind === 'w' && U.normEn(it.en) === U.normEn(e)) {
        if (!it.ar) it.ar = a;
        this.save();
        return { ok: true, existing: true, key: k };
      }
    }
    const key = this.srsKey('w', lessonId, e);
    const item = this.srsTouch('w', lessonId, e, a, level || 'A1');
    item.due = Date.now();
    this.checkAchievements();
    this.save();
    return { ok: true, existing: false, key };
  },
  removeWord(key) {
    if (!this.state.srs[key]) return false;
    delete this.state.srs[key];
    this.save();
    return true;
  },
  notebookCSV(list) {
    const rows = Array.isArray(list) ? list : this.notebookWords();
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const head = ['الكلمة', 'المعنى', 'المستوى', 'الدرس', 'الحالة', 'صح', 'غلط', 'المراجعة القادمة'];
    const lines = [head.map(q).join(',')];
    for (const w of rows) {
      const st = this.wordStatus(w).label;
      const due = w.inSrs && w.due ? new Date(w.due).toISOString().slice(0, 10) : '';
      lines.push([w.en, w.ar, w.level || '', w.lessonTitle || '', st, w.correct || 0, w.wrong || 0, due].map(q).join(','));
    }
    return '\uFEFF' + lines.join('\r\n');
  },
  notebookAnki(list) {
    const rows = Array.isArray(list) ? list : this.notebookWords();
    const clean = (v) => String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim();
    const lines = ['#separator:tab', '#html:false', '#tags column:3'];
    for (const w of rows) lines.push([clean(w.en), clean(w.ar), 'LingoAI::' + (w.level || 'A1')].join('\t'));
    return lines.join('\n') + '\n';
  },

  /* ---------- Progress backup (تصدير / استيراد) ---------- */
  exportPayload() {
    return { app: 'LingoAI', kind: 'progress', version: 2, exportedAt: new Date().toISOString(), state: JSON.parse(JSON.stringify(this.state)) };
  },
  normalizeImport(obj) {
    try {
      if (typeof obj === 'string') obj = JSON.parse(obj);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, error: 'الملف مش نسخة احتياطية صالحة.' };
      const wrapped = !!(obj.state && typeof obj.state === 'object' && !Array.isArray(obj.state));
      const raw = wrapped ? obj.state : obj;
      const score = ['profile', 'xp', 'lessons', 'srs', 'onboarded', 'stats'].filter(k => raw[k] !== undefined).length;
      if (score < 3 || typeof raw.xp !== 'number') return { ok: false, error: 'الملف ده مش نسخة احتياطية من LingoAI.' };
      const state = mergeDefaults(JSON.parse(JSON.stringify(raw)), defaultState());
      state.version = 2;
      const summary = {
        name: (state.profile && state.profile.name) || '—',
        xp: state.xp || 0,
        lessonsDone: Object.values(state.lessons || {}).filter(x => x && x.done).length,
        words: Object.keys(state.srs || {}).length,
        streak: state.streak || 0,
        level: (state.placement && state.placement.level) || 'A1',
        exportedAt: wrapped ? (obj.exportedAt || null) : null
      };
      return { ok: true, state, summary };
    } catch (e) { return { ok: false, error: 'مش قادر أقرأ الملف — تأكد إنه ملف JSON صحيح.' }; }
  },
  importState(obj) {
    const r = this.normalizeImport(obj);
    if (!r.ok) return r;
    this.state = r.state;
    this.sanitize();
    try { localStorage.setItem('lingoai_state', JSON.stringify(this.state)); } catch (_) {}
    this.saveNow();
    return r;
  },

  /* ---------- Gamification ---------- */
  makeQuests() {
    const s = this.state;
    const today = U.todayStr();
    s.quests = {
      date: today,
      list: [
        { id: 'xp', type: 'xp', icon: '⚡', title: `اكسب ${s.goal} XP`, target: s.goal, progress: 0, done: false, gems: 10 },
        { id: 'lesson', type: 'lessons', icon: '📘', title: 'أكمل درساً واحداً', target: 1, progress: 0, done: false, gems: 10 },
        { id: 'review', type: 'reviews', icon: '🔁', title: 'راجع 5 عناصر', target: 5, progress: 0, done: false, gems: 10 },
        { id: 'speaking', type: 'speaking', icon: '🎙️', title: 'انطق 3 جمل بصوت عالي', target: 3, progress: 0, done: false, gems: 10 }
      ]
    };
    if (s.quests.list[0]) s.quests.list[0].target = s.goal;
  },
  bumpQuest(type, n = 1) {
    const list = this.state.quests.list || [];
    for (const q of list) {
      if (q.type !== type || q.done) continue;
      q.progress = Math.min(q.target, q.progress + n);
      if (q.progress >= q.target) {
        q.done = true;
        this.state.gems += q.gems || 10;
        setTimeout(() => { UI.toast(`🎁 مهمة يومية مكتملة: <b>${U.esc(q.title)}</b> +${q.gems || 10} 💎`, 'success', 3800); Sound.play('xp'); }, 600);
      }
    }
  },
  addXp(n) {
    if (!n) return;
    const s = this.state;
    s.xp += n;
    s.daily.xp += n;
    s.weekXp[U.todayStr()] = (s.weekXp[U.todayStr()] || 0) + n;
    this.bumpQuest('xp', n);
    this.checkStreak();
    this.save();
  },
  checkStreak() {
    const s = this.state;
    if (s.daily.xp < s.goal) return;
    const today = U.todayStr();
    if (s.lastGoalDate === today) return;
    const yest = U.addDays(today, -1);
    if (s.lastGoalDate === yest) s.streak = (s.streak || 0) + 1;
    else s.streak = 1;
    s.lastGoalDate = today;
    s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
    Sound.play('complete');
    setTimeout(() => UI.toast(`🔥 هدف اليوم اكتمل! سلسلتك الآن <b>${s.streak} ${s.streak === 1 ? 'يوم' : 'أيام'}</b>`, 'success', 4000), 400);
  },
  syncHearts() {
    const s = this.state;
    if (s.unlimitedHearts) { s.hearts = 5; s.heartsAt = Date.now(); return; }
    const now = Date.now();
    const regenMs = 10 * 60 * 1000;
    if (s.hearts >= 5) { s.hearts = 5; s.heartsAt = now; return; }
    if (!s.heartsAt) { s.heartsAt = now; return; }
    const elapsed = now - s.heartsAt;
    if (elapsed >= regenMs) {
      const n = Math.floor(elapsed / regenMs);
      const add = Math.min(5 - s.hearts, n);
      s.hearts += add;
      s.heartsAt = s.hearts >= 5 ? now : s.heartsAt + n * regenMs;
    }
  },
  loseHeart() {
    const s = this.state;
    if (s.unlimitedHearts) return s.hearts;
    this.syncHearts();
    if (s.hearts === 5) s.heartsAt = Date.now();
    s.hearts = Math.max(0, s.hearts - 1);
    this.save();
    return s.hearts;
  },
  refillHeartsWithGems() {
    const s = this.state;
    if (s.gems < 50) return false;
    s.gems -= 50; s.hearts = 5; s.heartsAt = Date.now(); this.save();
    return true;
  },
  nextHeartInMs() {
    const s = this.state;
    if (s.unlimitedHearts || s.hearts >= 5) return 0;
    return Math.max(0, (s.heartsAt + 10 * 60 * 1000) - Date.now());
  },

  /* ---------- Skills & SRS ---------- */
  recordSkill(skill, ok) {
    const sk = this.state.skills[skill] || (this.state.skills[skill] = { c: 0, w: 0 });
    if (ok) sk.c++; else sk.w++;
    if (ok) this.state.stats.correct++; else this.state.stats.wrong++;
  },
  srsKey(kind, lessonId, en) { return `${kind}|${lessonId}|${U.normEn(en)}`; },
  srsGet(key) { return this.state.srs[key] || null; },
  srsTouch(kind, lessonId, en, ar, level) {
    const key = this.srsKey(kind, lessonId, en);
    if (!this.state.srs[key]) {
      this.state.srs[key] = {
        kind, en, ar, lessonId, level: level || 'A1',
        ease: 2.3, interval: 0, reps: 0, lapses: 0, due: Date.now(), correct: 0, wrong: 0, created: Date.now()
      };
    }
    return this.state.srs[key];
  },
  /* grade: 0 again, 1 hard, 2 good, 3 easy */
  srsReview(key, grade) {
    const it = this.state.srs[key];
    if (!it) return;
    const MIN = 60 * 1000, DAY = 86400000;
    const now = Date.now();
    if (grade === 0) {
      it.lapses++; it.wrong++; it.ease = Math.max(1.3, it.ease - 0.2);
      it.interval = MIN; it.reps = 0; it.due = now + MIN;
    } else if (grade === 1) {
      it.reps++; it.correct++; it.ease = Math.max(1.3, it.ease - 0.05);
      it.interval = it.interval < DAY ? 10 * MIN : it.interval * 1.2;
      it.due = now + it.interval;
    } else if (grade === 2) {
      it.reps++; it.correct++; it.ease = Math.min(2.8, it.ease + 0.05);
      if (!it.interval) it.interval = 10 * MIN;
      else if (it.interval < DAY) it.interval = DAY;
      else it.interval = it.interval * it.ease;
      it.due = now + it.interval;
    } else {
      it.reps++; it.correct++; it.ease = Math.min(2.8, it.ease + 0.12);
      it.interval = it.interval < DAY ? 4 * DAY : it.interval * it.ease * 1.3;
      it.due = now + it.interval;
    }
    it.lastReview = now;
    this.state.stats.totalReviews++;
    this.bumpQuest('reviews', 1);
    this.save();
  },
  srsDue(now = Date.now()) {
    const srs = this.state.srs;
    return Object.keys(srs).filter(k => srs[k].due <= now).sort((a, b) => srs[a].due - srs[b].due);
  },
  srsWeak(limit = 20) {
    const srs = this.state.srs;
    return Object.keys(srs)
      .filter(k => srs[k].wrong > 0 && srs[k].correct < srs[k].wrong * 2)
      .sort((a, b) => (srs[b].wrong - srs[b].correct) - (srs[a].wrong - srs[a].correct))
      .slice(0, limit);
  },
  srsMasteredCount() {
    const srs = this.state.srs;
    return Object.keys(srs).filter(k => srs[k].interval >= 86400000 * 3).length;
  },
  srsFindWord(en) {
    const n = U.normEn(en);
    for (const [k, it] of Object.entries(this.state.srs)) {
      if (it.kind === 'w' && U.normEn(it.en) === n) return k;
    }
    return null;
  },
  /* My mistakes: every SRS item that was ever answered wrongly, weakest first */
  srsMistakes(limit = 50) {
    const srs = this.state.srs;
    const errScore = (it) => (it.wrong || 0) - 0.5 * (it.correct || 0);
    return Object.keys(srs)
      .filter(k => (srs[k].wrong || 0) > 0)
      .sort((a, b) => {
        const d = errScore(srs[b]) - errScore(srs[a]);
        if (Math.abs(d) > 1e-9) return d;
        const accA = srs[a].correct / Math.max(1, srs[a].correct + srs[a].wrong);
        const accB = srs[b].correct / Math.max(1, srs[b].correct + srs[b].wrong);
        return accA - accB;
      })
      .slice(0, limit);
  },

  /* ---------- Lesson completion ---------- */
  completeLesson(lessonId, { score = 100, perfect = false, xp = 0, accuracy = 0 } = {}) {
    const item = this.lessonById(lessonId);
    const s = this.state;
    const prev = s.lessons[lessonId] || { done: false, crowns: 0, plays: 0, best: 0 };
    const firstTime = !prev.done;
    prev.done = true;
    prev.plays = (prev.plays || 0) + 1;
    prev.best = Math.max(prev.best || 0, score);
    prev.crowns = Math.min(5, (prev.crowns || 0) + 1);
    prev.lastDate = U.todayStr();
    s.lessons[lessonId] = prev;
    s.daily.lessons++;
    s.stats.totalLessons++;
    if (perfect) { s.stats.perfectLessons++; s.daily.perfect = (s.daily.perfect || 0) + 1; }
    this.bumpQuest('lessons', 1);
    this.addXp(xp);
    this.addHistory(accuracy);
    this.checkAchievements();
    this.save();
    return { firstTime };
  },
  addHistory(accuracy) {
    const s = this.state, today = U.todayStr();
    let h = s.history.find(x => x.date === today);
    if (!h) { h = { date: today, xp: 0, lessons: 0, reviews: 0, accSum: 0, accN: 0, minutes: 0 }; s.history.push(h); }
    h.xp = s.daily.xp;
    h.lessons = s.daily.lessons;
    h.reviews = s.daily.reviews;
    if (accuracy > 0) { h.accSum += accuracy; h.accN++; }
    if (s.history.length > 120) s.history = s.history.slice(-120);
  },
  checkAchievements() {
    for (const a of ACHIEVEMENTS) {
      if (this.state.achievements[a.id]) continue;
      let ok = false;
      try { ok = a.check(this.state); } catch (_) {}
      if (ok) {
        this.state.achievements[a.id] = Date.now();
        this.state.gems += a.gems;
        setTimeout(() => { UI.toast(`${a.icon} إنجاز جديد: <b>${U.esc(a.title)}</b> +${a.gems} 💎`, 'success', 4200); Sound.play('xp'); }, 900);
      }
    }
  },

  /* ---------- Placement ---------- */
  applyPlacement(startLevel) {
    const s = this.state;
    const lvIdx = LEVEL_ORDER.indexOf(startLevel);
    if (lvIdx <= 0) return;
    for (const item of this.allLessons) {
      if (LEVEL_ORDER.indexOf(item.unit.level) < lvIdx) {
        const id = item.lesson.id;
        if (!s.lessons[id]) s.lessons[id] = { done: true, crowns: 1, plays: 0, best: 100, testedOut: true };
      }
    }
    s.placement = { done: true, level: startLevel, score: s.placement.score || 0 };
  },

  /* ---------- Stories (قصص القراءة) ---------- */
  completeStory(story, { score = 100, correct = 0, total = 0 } = {}) {
    const s = this.state;
    if (!s.stories) s.stories = {};
    const prev = s.stories[story.id] || { done: false, best: 0, reads: 0 };
    const first = !prev.done;
    prev.done = true; prev.reads = (prev.reads || 0) + 1;
    prev.best = Math.max(prev.best || 0, score); prev.lastScore = score; prev.lastDate = U.todayStr();
    s.stories[story.id] = prev;
    let xp = 0;
    if (first) {
      xp = (story.xp || 15) + (total > 0 && correct === total ? 5 : 0);
      s.stats.stories = (s.stats.stories || 0) + 1;
      this.addXp(xp);
      this.addHistory(score);
    }
    let added = 0;
    for (const v of (story.vocab || [])) {
      if (this.srsFindWord(v.en)) continue;
      const it = this.srsTouch('w', 'story:' + story.id, v.en, v.ar, story.level);
      it.due = Date.now();
      added++;
    }
    this.checkAchievements();
    this.save();
    return { first, xp, added };
  },

  /* ---------- Level exams (اختبارات نهاية المستوى) ---------- */
  examUnlocked(level) { return this.levelDone(level); },
  recordExam(level, correct, total) {
    const s = this.state;
    if (!s.exams) s.exams = {};
    const ex = this.examByLevel(level) || {};
    const pct = total ? Math.round(correct / total * 100) : 0;
    const passMark = ex.pass || 70;
    const passed = pct >= passMark;
    const prev = s.exams[level] || { best: 0, passed: false, attempts: 0 };
    const firstPass = passed && !prev.passed;
    prev.attempts = (prev.attempts || 0) + 1;
    prev.best = Math.max(prev.best || 0, pct);
    prev.lastScore = pct; prev.lastCorrect = correct; prev.lastTotal = total; prev.lastDate = U.todayStr();
    if (passed) { prev.passed = true; if (firstPass) prev.passedDate = Date.now(); }
    s.exams[level] = prev;
    s.stats.examAttempts = (s.stats.examAttempts || 0) + 1;
    let xp = 0, gems = 0;
    if (passed) {
      xp = Math.round((ex.xp || 40) * pct / 100);
      if (firstPass) { xp += 15; gems = ex.gems || 20; s.gems += gems; s.stats.examsPassed = (s.stats.examsPassed || 0) + 1; }
      this.addXp(xp);
      this.addHistory(pct);
    }
    this.checkAchievements();
    this.save();
    return { pct, passed, firstPass, xp, gems, passMark };
  },

  /* ---------- AI context summary ---------- */
  summary() {
    const s = this.state;
    this.buildVocabIndex();
    const next = this.nextUnlockedLesson();
    const weak = {};
    for (const [k, v] of Object.entries(s.skills)) {
      const total = v.c + v.w;
      weak[k] = total ? Math.round(v.c / total * 100) : null;
    }
    return {
      name: s.profile.name || 'الطالب',
      level: this.currentLevel(),
      xp: s.xp,
      streak: this.effectiveStreak(),
      dueReviews: this.srsDue().length,
      words: Object.keys(s.srs).length,
      nextLesson: next ? next.lesson.title : null,
      weakSkills: weak,
      dailyXp: s.daily.xp,
      goal: s.goal,
      levelProgress: this.levelProgress(this.currentLevel())
    };
  },

  /* ---------- Reset ---------- */
  reset() {
    this.state = defaultState();
    this.makeQuests();
    localStorage.removeItem('lingoai_state');
    this.saveNow();
  }
};
window.Store = Store;
window.ACHIEVEMENTS = ACHIEVEMENTS;
