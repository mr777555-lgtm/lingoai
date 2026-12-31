/* Node self-test: validates curriculum, exercise generation, options, cloze, etc. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
global.window = global;
global.document = {
  getElementById() { return null; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  addEventListener() {},
  createElement() { return { classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, addEventListener() {}, style: {}, querySelector() { return null; } }; },
  body: { classList: { add() {}, remove() {}, toggle() {} }, appendChild() {} },
  documentElement: { setAttribute() {} }
};

function load(rel) {
  const code = fs.readFileSync(path.join(root, rel), 'utf8');
  vm.runInThisContext(code, { filename: rel });
}

load('public/data/placement.js');
['a1', 'a2', 'b1', 'b2', 'c1'].forEach(l => load('public/data/curriculum-' + l + '.js'));
load('public/data/dialogues.js');
load('public/data/stories.js');
load('public/data/exams.js');
load('public/js/util.js');
load('public/js/store.js');
load('public/js/engine.js');

// silent UI / Sound for headless reward callbacks (setTimeout in addXp/checkAchievements)
if (typeof UI !== 'undefined') { UI.toast = () => {}; UI.confirm = () => Promise.resolve(false); UI.modal = () => ({ el: {}, close() {} }); UI.closeModal = () => {}; UI.confetti = () => {}; }
if (typeof Sound !== 'undefined') Sound.play = () => {};

Store.initIndex();
Store.state = defaultState();
Store.state.onboarded = true;
Store.state.daily.date = U.todayStr();
Store.makeQuests();
Store.buildVocabIndex();

const res = Engine.selfTest();
const extra = [];
// validate placement
if (!Array.isArray(window.PLACEMENT) || window.PLACEMENT.length < 10) extra.push('placement too short');
for (const q of window.PLACEMENT) {
  if (!q.options || q.options.length !== 4) extra.push('placement options: ' + q.q);
  if (q.a < 0 || q.a >= q.options.length) extra.push('placement answer idx: ' + q.q);
}
// validate dialogues
for (const d of window.DIALOGUES) {
  if (!d.steps || d.steps.length < 3) extra.push('dialogue steps: ' + d.id);
  for (const st of d.steps) {
    if (!st.bot || !st.bot.en || !st.bot.ar) extra.push('dialogue bot: ' + d.id);
    if (!st.accept || !st.accept.length) extra.push('dialogue accept: ' + d.id);
    if (!st.bot.final && (!st.model || !st.hint)) extra.push('dialogue hint/model: ' + d.id);
    if (st.bot.final && !st.accept.some(g => g.includes('thank'))) extra.push('dialogue final accept: ' + d.id);
  }
}
// vocab duplicates across curriculum
const seen = new Map();
for (const it of Store.allLessons) for (const v of it.lesson.vocab) {
  const k = U.normEn(v.en);
  if (!seen.has(k)) seen.set(k, []);
  seen.get(k).push(it.lesson.id + ' -> ' + v.ar);
}
// review generation sanity
Store.state.srs['w|a1-u1-l1|hello'] = { kind: 'w', en: 'hello', ar: 'أهلاً', lessonId: 'a1-u1-l1', level: 'A1', ease: 2.3, interval: 0, reps: 0, lapses: 0, due: Date.now() - 1000, correct: 0, wrong: 0 };
Store.state.srs['s|a1-u1-l1|Hello, my name is Omar.'] = { kind: 's', en: 'Hello, my name is Omar.', ar: 'أهلاً، اسمي عمر.', lessonId: 'a1-u1-l1', level: 'A1', ease: 2.3, interval: 0, reps: 2, lapses: 0, due: Date.now() - 1000, correct: 2, wrong: 0 };
const rev = Engine.buildReview({ limit: 10 });
if (rev.length < 2) extra.push('review build returned ' + rev.length);
for (const e of rev) if (!e.kind) extra.push('review ex missing kind');
// answer checking
const checks = [
  ["I'm a student", { answer: 'I am a student.' }, true],
  ['She has already finished her work', { answer: 'She has already finished her work.' }, true],
  ["She has'nt finished", { answer: 'She has already finished her work.' }, false],
  ['hello', { answer: 'hello' }, true],
  ['helo', { answer: 'hello' }, true],
  ['', { answer: 'hello' }, false]
];
for (const [input, ex, expected] of checks) {
  const r = Engine.checkType(input, ex);
  if (!!r.ok !== expected) extra.push(`checkType("${input}") => ${r.ok}, expected ${expected}`);
}
/* ================= v1.1: stories + exams content ================= */
const stories = window.STORIES || [];
if (stories.length !== 15) extra.push('stories count: ' + stories.length);
const sIds = new Set(), perLv = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
const AR = /[\u0600-\u06FF]/;
for (const st of stories) {
  if (sIds.has(st.id)) extra.push('dup story id: ' + st.id);
  sIds.add(st.id);
  perLv[st.level] = (perLv[st.level] || 0) + 1;
  if (!st.title || !st.titleAr || !st.icon || !st.desc || !(st.minutes > 0)) extra.push('story meta: ' + st.id);
  if (!Array.isArray(st.lines) || st.lines.length < 8) extra.push('story lines < 8: ' + st.id);
  for (const ln of (st.lines || [])) {
    if (!ln.en || !ln.ar) extra.push('story line missing en/ar: ' + st.id);
    if (AR.test(ln.en || '')) extra.push('story line en contains arabic: ' + st.id);
    if (!/[A-Za-z]/.test(ln.en || '')) extra.push('story line not english: ' + st.id);
  }
  if (!Array.isArray(st.vocab) || st.vocab.length < 5) extra.push('story vocab < 5: ' + st.id);
  for (const v of (st.vocab || [])) {
    if (!v.en || !v.ar || !/[A-Za-z]/.test(v.en)) extra.push('story vocab entry: ' + st.id + ' -> ' + JSON.stringify(v));
  }
  if (!Array.isArray(st.questions) || st.questions.length < 3) extra.push('story questions < 3: ' + st.id);
  for (const q of (st.questions || [])) {
    if (!q.q || !Array.isArray(q.options) || q.options.length !== 4) extra.push('story q options: ' + st.id);
    if (!(q.a >= 0 && q.a < (q.options || []).length)) extra.push('story q answer idx: ' + st.id);
    if (new Set(q.options || []).size !== (q.options || []).length) extra.push('story q dup options: ' + st.id);
  }
}
for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) if (perLv[lv] !== 3) extra.push(`stories in ${lv}: ${perLv[lv]}`);

const exams = window.EXAMS || {};
const SKILLS_OK = ['grammar', 'vocab', 'reading', 'listening'];
let examQTotal = 0, transcript = [];
for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) {
  const ex = exams[lv];
  if (!ex) { extra.push('missing exam ' + lv); continue; }
  if (!Array.isArray(ex.questions) || ex.questions.length !== 15) extra.push(`exam ${lv} questions count: ${ex.questions && ex.questions.length}`);
  if (!(ex.pass > 0 && ex.pass <= 100)) extra.push('exam pass mark ' + lv);
  if (!(ex.minutes >= 5)) extra.push('exam minutes ' + lv);
  const skills = {};
  for (const q of (ex.questions || [])) {
    examQTotal++;
    if (!SKILLS_OK.includes(q.skill)) extra.push(`exam ${lv} bad skill: ${q.skill}`);
    skills[q.skill] = (skills[q.skill] || 0) + 1;
    if (!q.q) extra.push(`exam ${lv} empty q`);
    if (!Array.isArray(q.options) || q.options.length !== 4) extra.push(`exam ${lv} options != 4: ${q.q}`);
    if (!(q.a >= 0 && q.a < (q.options || []).length)) extra.push(`exam ${lv} answer idx: ${q.q}`);
    if (new Set(q.options || []).size !== (q.options || []).length) extra.push(`exam ${lv} dup options: ${q.q}`);
    if (q.skill === 'listening') {
      if (!q.say) extra.push(`exam ${lv} listening without say: ${q.q}`);
      else if (AR.test(q.say)) extra.push(`exam ${lv} say contains arabic: ${q.say}`);
      transcript.push(q.say || '');
    }
    if (q.skill === 'grammar' && AR.test(q.q + (q.options || []).join(''))) extra.push(`exam ${lv} grammar has arabic: ${q.q}`);
  }
  for (const k of ['grammar', 'vocab', 'reading', 'listening']) if (!skills[k]) extra.push(`exam ${lv} missing skill ${k}`);
  if (!(skills.listening >= 2)) extra.push(`exam ${lv} listening questions < 2`);
}

/* ================= v1.1: richer review + mistakes ================= */
Store.state = defaultState();
Store.state.onboarded = true;
Store.state.daily.date = U.todayStr();
Store.makeQuests();
const mk = (kind, en, ar, lessonId, reps, wrong, correct) => {
  const key = Store.srsKey(kind, lessonId, en);
  Store.state.srs[key] = { kind, en, ar, lessonId, level: 'A1', ease: 2.3, interval: 0, reps: reps || 0, lapses: 0, due: Date.now() - 1000, correct: correct || 0, wrong: wrong || 0, created: Date.now() };
  return key;
};
const wk = mk('w', 'hello', 'أهلاً', 'a1-u1-l1', 1, 3, 0);
const sk = mk('s', 'Hello, my name is Omar.', 'أهلاً، اسمي عمر.', 'a1-u1-l1', 2, 2, 0);
const hardKinds = new Set();
for (let i = 0; i < 40; i++) {
  const a = Engine.buildFromSrsKey(wk, i, { hard: true });
  const b = Engine.buildFromSrsKey(sk, i, { hard: true });
  if (!a || !b) { extra.push('hard review returned null'); break; }
  hardKinds.add(a.kind); hardKinds.add(b.kind);
  if (!a.srs || !a.srs.length) extra.push('hard word ex has no srs: ' + a.kind);
  if (!b.srs || !b.srs.length) extra.push('hard sentence ex has no srs: ' + b.kind);
}
for (const k of ['type-word', 'listen-word', 'mcq-en', 'listen-mcq']) if (!hardKinds.has(k)) extra.push('hard word review never produced ' + k);
for (const k of ['recall', 'cloze-type', 'order', 'listen-type', 'type-en', 'mcq-sentence']) if (!hardKinds.has(k)) extra.push('hard sentence review never produced ' + k);
// fresh item should not get the hard production types
const freshK = mk('w', 'water', 'ماء', 'a1-u1-l1', 0, 0, 0);
const freshKinds = new Set();
for (let i = 0; i < 9; i++) freshKinds.add(Engine.buildFromSrsKey(freshK, i, {}).kind);
if (freshKinds.has('type-word') || freshKinds.has('listen-word')) extra.push('fresh word got production exercise: ' + [...freshKinds].join(','));
// direct builders
const lw = Engine.buildListenWordEx({ en: 'hello', ar: 'أهلاً' }, { lessonId: 'a1-u1-l1', level: 'A1' });
if (lw.kind !== 'listen-word' || lw.speak !== 'hello' || lw.answer !== 'hello' || !lw.autoplay) extra.push('buildListenWordEx fields');
if (!Engine.checkType('hello', lw).ok || Engine.checkType('yellow', lw).ok) extra.push('listen-word checkType');
const a1Item = Store.lessonById('a1-u1-l1');
let clozeSrc = null, clozeTarget = null;
for (const s of a1Item.lesson.sentences) { const t = Engine.findClozeTarget(s, a1Item.lesson.vocab); if (t) { clozeSrc = s; clozeTarget = t; break; } }
if (clozeSrc) {
  const ct = Engine.buildClozeTypeEx(clozeSrc, clozeTarget, { lessonId: 'a1-u1-l1', level: 'A1' });
  if (ct.kind !== 'cloze-type' || !Array.isArray(ct.display) || ct.display.length !== 2) extra.push('buildClozeTypeEx display');
  if (!Engine.checkType(clozeTarget.en, ct).ok) extra.push('cloze-type should accept target: ' + clozeTarget.en);
  if (Engine.checkType('zzzz', ct).ok) extra.push('cloze-type accepted nonsense');
} else extra.push('no cloze target found in a1-u1-l1');
const rc = Engine.buildRecallEx(a1Item.lesson.sentences[0], { lessonId: 'a1-u1-l1', level: 'A1' });
if (rc.kind !== 'recall' || !rc.hint || !rc.accept || !rc.accept.length) extra.push('buildRecallEx fields');
if (!Engine.checkType(a1Item.lesson.sentences[0].en, rc).ok) extra.push('recall should accept original sentence');
if (Engine.checkType('completely different sentence', rc).ok) extra.push('recall accepted unrelated sentence');
// mistakes
const mkKeys = Store.srsMistakes(10);
if (mkKeys[0] !== wk) extra.push('srsMistakes order (most wrong first): ' + mkKeys.join(','));
if (!mkKeys.includes(sk)) extra.push('srsMistakes missing sentence');
if (Store.srsMistakes(10).includes(freshK)) extra.push('srsMistakes included item with no mistakes');
const mEx = Engine.buildMistakes({ limit: 5 });
if (mEx.length !== 2) extra.push('buildMistakes length: ' + mEx.length);
if (!mEx.every(e => e.mistake === true && e.srs && e.srs.length)) extra.push('buildMistakes flags');
if (mEx[0].srs[0].key !== wk) extra.push('buildMistakes first should be weakest item');

/* ================= v1.1: notebook + CSV/Anki + custom words ================= */
Store.state.lessons['a1-u1-l1'] = { done: true, crowns: 1, plays: 1, best: 100 };
const nb = Store.notebookWords();
if (nb.length < 6) extra.push('notebook words too few: ' + nb.length);
if (!nb.some(w => w.en === 'hello' && w.inSrs && w.lessonTitle)) extra.push('notebook missing SRS word');
if (!nb.some(w => w.inSrs === false && w.lessonId === 'a1-u1-l1')) extra.push('notebook missing completed-lesson vocab');
if (new Set(nb.map(w => U.normEn(w.en))).size !== nb.length) extra.push('notebook duplicate words');
// tested-out lessons should be excluded
Store.state.lessons['a1-u1-l2'] = { done: true, testedOut: true };
if (Store.notebookWords().some(w => w.lessonId === 'a1-u1-l2')) extra.push('notebook included tested-out lesson vocab');
const csv = Store.notebookCSV();
if (!csv.startsWith('\uFEFF') || !csv.includes('"الكلمة"') || csv.split('\r\n').length !== nb.length + 1) extra.push('notebook CSV malformed');
const anki = Store.notebookAnki();
if (!anki.startsWith('#separator:tab') || anki.trim().split('\n').length !== nb.length + 3) extra.push('notebook Anki malformed');
if (!anki.split('\n').some(l => l.startsWith('hello\tأهلاً\tLingoAI::A1'))) extra.push('notebook Anki missing hello row');
const add1 = Store.addWord('serendipity', 'حسن الحظ', { lessonId: 'custom' });
if (!add1.ok || add1.existing) extra.push('addWord custom failed');
if (!Store.notebookWords().some(w => w.en === 'serendipity' && w.custom)) extra.push('custom word missing from notebook');
Store.state.lessons['a1-u1-l1'] = { done: true };
const add2 = Store.addWord('serendipity', 'حسن الحظ');
if (!add2.ok || !add2.existing) extra.push('addWord duplicate not detected');
const add3 = Store.addWord('hello', 'أهلاً');
if (!add3.ok || !add3.existing) extra.push('addWord existing SRS word not detected');
if (Store.addWord('123', 'x').ok || Store.addWord('', 'x').ok || Store.addWord('word', '').ok) extra.push('addWord accepted invalid input');
const wst = Store.wordStatus({ inSrs: true, interval: 4 * 86400000, reps: 2 });
if (wst.id !== 'mastered') extra.push('wordStatus mastered');
if (Store.wordStatus({ inSrs: true, interval: 0, reps: 1 }).id !== 'learning') extra.push('wordStatus learning');
if (Store.wordStatus({ inSrs: true, interval: 0, reps: 0 }).id !== 'new') extra.push('wordStatus new');
if (Store.removeWord(Store.srsFindWord('serendipity')) !== true) extra.push('removeWord failed');

/* ================= v1.1: export / import ================= */
Store.state.xp = 321; Store.state.profile.name = 'Test User';
const payload = Store.exportPayload();
if (payload.app !== 'LingoAI' || payload.version !== 2 || payload.state.xp !== 321 || !payload.exportedAt) extra.push('exportPayload malformed');
const round = Store.normalizeImport(JSON.stringify(payload));
if (!round.ok || round.state.xp !== 321 || round.summary.name !== 'Test User' || round.summary.words < 3) extra.push('normalizeImport roundtrip failed: ' + JSON.stringify(round.ok ? round.summary : round));
const flat = Store.normalizeImport(JSON.stringify(Store.state));
if (!flat.ok || flat.state.xp !== 321) extra.push('normalizeImport flat state failed');
for (const bad of ['not json', '', '{}', '[]', 'null', '{"xp":"a"}', '{"profile":{},"xp":"a","lessons":{}}', '{"foo":1,"bar":2,"baz":3,"xp":5}']) {
  if (Store.normalizeImport(bad).ok) extra.push('normalizeImport accepted invalid: ' + bad);
}
Store.state.xp = 1;
const imp = Store.importState(payload);
if (!imp.ok || Store.state.xp !== 321) extra.push('importState did not restore xp');
if (!Store.state.stories || !Store.state.exams || !Store.state.stats || Store.state.stats.examAttempts === undefined) extra.push('importState missing v1.1 collections');
if (!Store.state.profile || Store.state.profile.name !== 'Test User') extra.push('importState lost profile');
// old v1 backup (no stories / exams / stats) must migrate
const legacy = { profile: { name: 'Old', avatar: '🦉' }, xp: 50, onboarded: true, lessons: { 'a1-u1-l1': { done: true, crowns: 1 } }, srs: {}, stats: { correct: 2 } };
const leg = Store.normalizeImport(JSON.stringify(legacy));
if (!leg.ok || !leg.state.stories || !leg.state.exams || !leg.state.stats || leg.state.stats.examAttempts !== 0 || leg.state.stats.stories !== 0) extra.push('legacy v1 backup migration failed');

/* ================= v1.1: stories completion ================= */
const st0 = Store.storyById('a1-first-day');
if (!st0) extra.push('storyById failed');
else {
  const xpB = Store.state.xp, srsB = Object.keys(Store.state.srs).length;
  const c1 = Store.completeStory(st0, { score: 100, correct: 3, total: 3 });
  if (!c1.first || c1.xp !== (st0.xp || 15) + 5 || c1.added < 5) extra.push('completeStory first run wrong: ' + JSON.stringify(c1));
  if (!Store.state.stories[st0.id] || !Store.state.stories[st0.id].done || Store.state.stories[st0.id].best !== 100) extra.push('completeStory not recorded');
  if (Store.state.xp !== xpB + c1.xp) extra.push('completeStory xp not added');
  if (Object.keys(Store.state.srs).length !== srsB + c1.added) extra.push('completeStory srs count mismatch');
  if (!Store.state.srs[Store.srsFindWord(st0.vocab[0].en)] || !/^story:/.test(Store.state.srs[Store.srsFindWord(st0.vocab[0].en)].lessonId)) extra.push('story vocab not tagged story:<id>');
  const c2 = Store.completeStory(st0, { score: 67, correct: 2, total: 3 });
  if (c2.first || c2.xp !== 0 || c2.added !== 0) extra.push('completeStory second run wrong: ' + JSON.stringify(c2));
  if (Store.state.stories[st0.id].best !== 100 || Store.state.stories[st0.id].reads !== 2) extra.push('completeStory repeat stats wrong');
  for (const st of stories.slice(1, 3)) Store.completeStory(st, { score: 100, correct: st.questions.length, total: st.questions.length });
  if (!Store.state.achievements.story_3) extra.push('story_3 achievement not unlocked');
  if (Store.state.achievements.story_10) extra.push('story_10 unlocked too early');
}

/* ================= v1.1: level exams ================= */
Store.state = defaultState();
Store.state.onboarded = true; Store.state.daily.date = U.todayStr(); Store.makeQuests();
if (Store.examUnlocked('A1')) extra.push('A1 exam should start locked');
if (Store.examUnlocked('B1')) extra.push('B1 exam should start locked');
for (const item of Store.levelLessons('A1')) Store.state.lessons[item.lesson.id] = { done: true, crowns: 1, plays: 1, best: 100 };
if (!Store.examUnlocked('A1')) extra.push('A1 exam should unlock after all A1 lessons');
if (Store.examUnlocked('A2')) extra.push('A2 exam should stay locked');
const xpE = Store.state.xp;
const rFail = Store.recordExam('A1', 9, 15);
if (rFail.passed || rFail.pct !== 60 || rFail.xp !== 0 || rFail.gems !== 0) extra.push('recordExam fail wrong: ' + JSON.stringify(rFail));
if (Store.state.xp !== xpE) extra.push('failed exam granted xp');
if (Store.state.exams.A1.passed || Store.state.exams.A1.best !== 60 || Store.state.exams.A1.attempts !== 1) extra.push('failed exam record wrong');
const rPass = Store.recordExam('A1', 12, 15);
if (!rPass.passed || rPass.pct !== 80 || !rPass.firstPass || rPass.xp <= 0 || rPass.gems <= 0) extra.push('recordExam pass wrong: ' + JSON.stringify(rPass));
if (Store.state.xp !== xpE + rPass.xp) extra.push('exam pass xp not added');
if (!Store.state.exams.A1.passed || Store.state.exams.A1.best !== 80 || Store.state.exams.A1.attempts !== 2 || !Store.state.exams.A1.passedDate) extra.push('passed exam record wrong');
if (!Store.state.achievements.exam_a1) extra.push('exam_a1 achievement not unlocked');
if (Store.state.stats.examsPassed !== 1 || Store.state.stats.examAttempts !== 2) extra.push('exam stats wrong');
const xpE2 = Store.state.xp;
const rPass2 = Store.recordExam('A1', 11, 15);
if (!rPass2.passed || rPass2.firstPass || rPass2.gems !== 0 || rPass2.xp <= 0) extra.push('recordExam repeat pass wrong: ' + JSON.stringify(rPass2));
if (Store.state.exams.A1.best !== 80 || Store.state.exams.A1.attempts !== 3 || Store.state.exams.A1.lastScore !== 73) extra.push('repeat exam keeps best wrong');
if (Store.state.xp !== xpE2 + rPass2.xp) extra.push('repeat pass xp not added');
if (Store.state.stats.examsPassed !== 1) extra.push('examsPassed should not increment twice');
if (Store.recordExam('A1', 15, 15).firstPass) extra.push('firstPass should stay false');
if (Store.state.exams.A1.best !== 100) extra.push('best score should update upwards');
if (Store.state.achievements.exam_a2) extra.push('exam_a2 unlocked too early');

/* ================= v1.2: mobile PWA / static portability / sharing ================= */
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const pub = path.join(root, 'public');
const pubFile = (rel) => path.join(pub, rel.replace(/^\.\//, '').replace(/\/$/, '/index.html'));
const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
// every href/src must be relative (works on any static host / sub-folder) and point to an existing file
const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
for (const ref of refs) {
  if (/^(https?:|data:|#|mailto:)/.test(ref)) continue;
  if (ref.startsWith('/')) { extra.push('index.html uses absolute path (breaks sub-folder hosting): ' + ref); continue; }
  const clean = ref.split(/[?#]/)[0];
  if (clean && !fs.existsSync(pubFile(clean))) extra.push('index.html references missing file: ' + ref);
}
if (!refs.includes('./manifest.webmanifest')) extra.push('index.html missing relative manifest link');
if (!/serviceWorker\.register\('\.\/sw\.js'/.test(html)) extra.push('index.html must register ./sw.js');
if (!/viewport-fit=cover/.test(html)) extra.push('index.html missing viewport-fit=cover');
// manifest
let mf = null;
try { mf = JSON.parse(fs.readFileSync(path.join(pub, 'manifest.webmanifest'), 'utf8')); } catch (e) { extra.push('manifest.webmanifest invalid JSON: ' + e.message); }
if (mf) {
  if (mf.display !== 'standalone') extra.push('manifest display should be standalone');
  if (!/^\.\//.test(mf.start_url || '')) extra.push('manifest start_url should be relative (./)');
  if (!/^\.\//.test(mf.scope || '')) extra.push('manifest scope should be relative (./)');
  if (mf.dir !== 'rtl' || mf.lang !== 'ar') extra.push('manifest lang/dir wrong');
  const sizes = new Set();
  for (const ic of (mf.icons || [])) {
    if (!ic.src || ic.src.startsWith('/')) extra.push('manifest icon must be relative: ' + ic.src);
    else if (!fs.existsSync(pubFile(ic.src))) extra.push('manifest icon missing on disk: ' + ic.src);
    sizes.add(ic.sizes);
  }
  if (!sizes.has('192x192') || !sizes.has('512x512')) extra.push('manifest needs 192 and 512 icons');
  for (const sh of (mf.shortcuts || [])) {
    if (!sh.url || !/^\.\/#\//.test(sh.url)) extra.push('manifest shortcut url should be relative hash route: ' + (sh.url || ''));
    for (const ic of (sh.icons || [])) if (!fs.existsSync(pubFile(ic.src))) extra.push('manifest shortcut icon missing: ' + ic.src);
  }
}
// service worker: cache version matches package.json, every precached asset is relative + exists, icons included
const sw = fs.readFileSync(path.join(pub, 'sw.js'), 'utf8');
const cm = /const CACHE = '([^']+)'/.exec(sw);
if (!cm) extra.push('sw.js CACHE name missing');
else if (cm[1] !== 'lingoai-v' + pkg.version) extra.push(`sw.js CACHE (${cm[1]}) must equal lingoai-v${pkg.version}`);
const am = /const ASSETS = \[([\s\S]*?)\];/.exec(sw);
if (!am) extra.push('sw.js ASSETS missing');
else {
  const list = [...am[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  if (list.length < 25) extra.push('sw.js ASSETS too short: ' + list.length);
  for (const a of list) {
    if (a.startsWith('/')) { extra.push('sw.js asset must be relative: ' + a); continue; }
    if (!fs.existsSync(pubFile(a))) extra.push('sw.js precache asset missing on disk: ' + a);
  }
  for (const need of ['./', './index.html', './icons/icon-192.png', './icons/icon-512.png', './data/stories.js', './data/exams.js', './js/views-extra.js']) {
    if (!list.includes(need)) extra.push('sw.js ASSETS missing ' + need);
  }
}
for (const f of ['icon-192.png', 'icon-512.png', 'icon.svg', 'favicon.ico']) {
  if (!fs.existsSync(path.join(pub, 'icons', f))) extra.push('icons/' + f + ' missing');
}
// sharing helpers
for (const fn of ['share', 'copy', 'shareLink', 'isLocalHost']) if (typeof U[fn] !== 'function') extra.push('U.' + fn + ' helper missing');
if (U.shareLink() !== null) extra.push('U.shareLink() should be null outside a browser host');
if (Store.storageMode !== 'local') extra.push('Store.storageMode default should be local (server detected on load)');
// .ps1 / .bat files must stay ASCII-only (PowerShell 5.1 reads UTF-8 without BOM as ANSI)
for (const rel of ['scripts/launch.ps1', 'scripts/stop.ps1', 'scripts/share.ps1', 'scripts/pack-web.ps1', 'Start LingoAI.bat', 'Stop LingoAI.bat', 'Share on Phone.bat']) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) { extra.push('missing script: ' + rel); continue; }
  const buf = fs.readFileSync(p);
  if (buf.some(b => b > 127)) extra.push('script is not ASCII-only: ' + rel);
}
if (!/Share on Phone/.test(fs.readFileSync(path.join(root, 'scripts', 'share.ps1'), 'utf8'))) extra.push('share.ps1 content unexpected');
{
  const srv = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  if (!/--lan/.test(srv) || !/0\.0\.0\.0/.test(srv)) extra.push('server.js missing --lan support');
}

const all = res.issues.concat(extra);
console.log(JSON.stringify({ ok: all.length === 0, version: pkg.version, lessons: res.lessons, exerciseKinds: res.kinds, reviewSample: rev.map(e => e.kind), vocabCount: Store.vocabIndex.length, uniqueVocab: seen.size, dialogues: window.DIALOGUES.length, placement: window.PLACEMENT.length, stories: stories.length, examQuestions: examQTotal, hardReviewKinds: [...hardKinds].sort(), issues: all }, null, 2));
process.exit(all.length ? 1 : 0);
