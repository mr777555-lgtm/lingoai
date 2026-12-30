/* ============ Engine: exercise generator + adaptive logic ============ */
const Engine = {
  _seq: 0,
  _vocabPool: null,
  _sentPool: null,

  vocabPool() {
    Store.buildVocabIndex();
    if (!this._vocabPool) this._vocabPool = Store.vocabIndex;
    return this._vocabPool;
  },
  sentPool() {
    if (!this._sentPool) {
      this._sentPool = [];
      for (const it of Store.allLessons) {
        for (const s of it.lesson.sentences) this._sentPool.push({ en: s.en, ar: s.ar, lessonId: it.lesson.id, level: it.unit.level });
      }
    }
    return this._sentPool;
  },

  escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); },

  distractAr(correctAr, n = 3) {
    const pool = this.vocabPool(); const seen = new Set([correctAr]); const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 300) {
      const c = U.pick(pool);
      if (!c || seen.has(c.ar) || !c.ar) continue;
      seen.add(c.ar); out.push(c.ar);
    }
    return out;
  },
  distractEn(correctEn, n = 3) {
    const pool = this.vocabPool(); const seen = new Set([U.normEn(correctEn)]); const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 300) {
      const c = U.pick(pool);
      if (!c || seen.has(U.normEn(c.en)) || !c.en) continue;
      seen.add(U.normEn(c.en)); out.push(c.en);
    }
    return out;
  },
  distractSentAr(correctAr, n = 3) {
    const pool = this.sentPool(); const seen = new Set([U.normAr(correctAr)]); const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 300) {
      const c = U.pick(pool);
      if (!c || seen.has(U.normAr(c.ar))) continue;
      seen.add(U.normAr(c.ar)); out.push(c.ar);
    }
    return out;
  },
  options(correct, wrongs) {
    return U.shuffle([{ text: correct, ok: true }, ...wrongs.map(w => ({ text: w, ok: false }))]);
  },

  srsWord(v, ctx) {
    return [{ key: Store.srsKey('w', ctx.lessonId, v.en), kind: 'w', lessonId: ctx.lessonId, en: v.en, ar: v.ar, level: ctx.level }];
  },
  srsSent(s, ctx) {
    return [{ key: Store.srsKey('s', ctx.lessonId, s.en), kind: 's', lessonId: ctx.lessonId, en: s.en, ar: s.ar, level: ctx.level }];
  },

  wordHint(en) {
    return en.split(/\s+/).map(w => w[0] + ' ' + '_ '.repeat(Math.max(0, w.length - 1)).trim()).join('   ');
  },

  findSentence(lessonId, en) {
    const item = Store.lessonById(lessonId);
    if (!item) return null;
    const n = U.normEn(en);
    return item.lesson.sentences.find(s => U.normEn(s.en) === n) || null;
  },

  findClozeTarget(sentence, lessonVocab) {
    let best = null;
    for (const v of lessonVocab) {
      const re = new RegExp('(^|[^A-Za-z])' + this.escapeRe(v.en) + '([^A-Za-z]|$)', 'i');
      if (re.test(sentence.en) && (!best || v.en.length > best.en.length)) best = v;
    }
    return best;
  },

  /* ---------- Exercise builders ---------- */
  base(kind, skill, ctx, instruction) {
    return { id: 'x' + (++this._seq), kind, skill, instruction, lessonId: ctx.lessonId, level: ctx.level };
  },

  buildWordEx(type, v, ctx) {
    const srs = this.srsWord(v, ctx);
    const word = { en: v.en, ar: v.ar };
    if (type === 'mcq-en') {
      return Object.assign(this.base('mcq-en', 'vocab', ctx, 'اختر المعنى الصحيح للكلمة'), {
        question: v.en, speak: v.en, word, srs, answerText: v.ar, options: this.options(v.ar, this.distractAr(v.ar, 3))
      });
    }
    if (type === 'mcq-ar') {
      return Object.assign(this.base('mcq-ar', 'vocab', ctx, 'اختر الكلمة الإنجليزية الصحيحة'), {
        question: v.ar, word, srs, answerText: v.en, options: this.options(v.en, this.distractEn(v.en, 3))
      });
    }
    if (type === 'listen-mcq') {
      return Object.assign(this.base('listen-mcq', 'listening', ctx, 'استمع واختر المعنى الصحيح'), {
        question: '🔊', speak: v.en, autoplay: true, word, srs, answerText: v.ar, options: this.options(v.ar, this.distractAr(v.ar, 3))
      });
    }
    return Object.assign(this.base('type-word', 'writing', ctx, 'اكتب الكلمة بالإنجليزية'), {
      question: v.ar, word, srs, answer: v.en, accept: [v.en], hint: this.wordHint(v.en), answerText: v.en
    });
  },

  buildOrderEx(s, ctx) {
    const tokens = s.en.split(/\s+/);
    let shuffled = U.shuffle(tokens);
    for (let i = 0; i < 5 && tokens.length > 2 && shuffled.join(' ') === tokens.join(' '); i++) shuffled = U.shuffle(tokens);
    return Object.assign(this.base('order', 'grammar', ctx, 'رتّب الكلمات لتكوين الجملة الصحيحة'), {
      question: s.ar, answer: s.en, answerText: s.en, tokens: shuffled, sentence: s, srs: this.srsSent(s, ctx), accept: this.sentenceVariants(s.en)
    });
  },

  buildClozeEx(s, target, ctx) {
    const re = new RegExp('(^|[^A-Za-z])(' + this.escapeRe(target.en) + ')([^A-Za-z]|$)', 'i');
    const display = s.en.replace(re, (m, p1, p2, p3) => p1 + '___' + p3);
    const lessonVocab = (Store.lessonById(ctx.lessonId) || { lesson: { vocab: [] } }).lesson.vocab;
    const wrongs = [];
    const seen = new Set([U.normEn(target.en)]);
    let guard = 0;
    const localPool = U.shuffle(lessonVocab.concat(this.vocabPool()));
    while (wrongs.length < 3 && guard++ < 200) {
      const c = localPool[guard % localPool.length];
      const n = U.normEn(c.en);
      if (seen.has(n)) continue;
      if (new RegExp('(^|[^A-Za-z])' + this.escapeRe(c.en) + '([^A-Za-z]|$)', 'i').test(s.en)) continue;
      seen.add(n); wrongs.push(c.en);
    }
    return Object.assign(this.base('cloze', 'grammar', ctx, 'أكمل الجملة بالكلمة الصحيحة'), {
      question: s.ar, answer: target.en, answerText: s.en, display: display.split('___'), sentence: s,
      bank: U.shuffle([target.en, ...wrongs]), srs: this.srsSent(s, ctx)
    });
  },

  buildTypeEx(s, ctx) {
    return Object.assign(this.base('type-en', 'writing', ctx, 'ترجم الجملة إلى الإنجليزية'), {
      question: s.ar, speak: s.en, answer: s.en, accept: this.sentenceVariants(s.en), answerText: s.en, sentence: s, srs: this.srsSent(s, ctx)
    });
  },

  buildListenTypeEx(s, ctx) {
    return Object.assign(this.base('listen-type', 'listening', ctx, 'استمع واكتب الجملة التي سمعتها'), {
      question: '🔊', speak: s.en, autoplay: true, answer: s.en, accept: this.sentenceVariants(s.en), answerText: s.en, sentence: s, srs: this.srsSent(s, ctx)
    });
  },

  buildSpeakEx(s, ctx) {
    return Object.assign(this.base('speak', 'speaking', ctx, 'انطق الجملة بصوت عالي'), {
      question: s.en, speak: s.en, showEn: s.en, showAr: s.ar, answer: s.en, answerText: s.en, sentence: s, srs: this.srsSent(s, ctx)
    });
  },

  buildMcqSentenceEx(s, ctx) {
    return Object.assign(this.base('mcq-sentence', 'vocab', ctx, 'اختر الترجمة الصحيحة للجملة'), {
      question: s.en, speak: s.en, sentence: s, srs: this.srsSent(s, ctx), answerText: s.ar,
      options: this.options(s.ar, this.distractSentAr(s.ar, 3))
    });
  },

  /* ---------- Richer review exercise types ---------- */
  buildListenWordEx(v, ctx) {
    return Object.assign(this.base('listen-word', 'listening', ctx, 'استمع واكتب الكلمة التي سمعتها'), {
      question: '🔊', speak: v.en, autoplay: true, word: { en: v.en, ar: v.ar }, srs: this.srsWord(v, ctx),
      answer: v.en, accept: [v.en], hint: this.wordHint(v.en), answerText: v.en
    });
  },

  buildClozeTypeEx(s, target, ctx) {
    const re = new RegExp('(^|[^A-Za-z])(' + this.escapeRe(target.en) + ')([^A-Za-z]|$)', 'i');
    const display = s.en.replace(re, (m, p1, p2, p3) => p1 + '___' + p3);
    return Object.assign(this.base('cloze-type', 'grammar', ctx, 'اكتب الكلمة الناقصة لإكمال الجملة'), {
      question: s.ar, speak: s.en, answer: target.en, accept: [target.en], answerText: s.en,
      display: display.split('___'), sentence: s, srs: this.srsSent(s, ctx), hint: this.wordHint(target.en)
    });
  },

  buildRecallEx(s, ctx) {
    return Object.assign(this.base('recall', 'writing', ctx, 'اكتب الجملة الإنجليزية من الذاكرة'), {
      question: s.ar, answer: s.en, accept: this.sentenceVariants(s.en), answerText: s.en, sentence: s,
      srs: this.srsSent(s, ctx), hint: this.wordHint(s.en)
    });
  },

  /* ---------- Lesson generation ---------- */
  buildLesson(item) {
    const { lesson, unit } = item;
    const ctxBase = { lessonId: lesson.id, level: unit.level };
    const ex = [];
    const vocab = U.shuffle(lesson.vocab);
    const cycle = ['mcq-en', 'listen-mcq', 'mcq-ar', 'type-word', 'mcq-en', 'listen-mcq'];
    vocab.slice(0, 6).forEach((v, i) => ex.push(this.buildWordEx(cycle[i % cycle.length], v, ctxBase)));

    const sents = U.shuffle(lesson.sentences);
    const clozeCands = [];
    for (const s of sents) {
      const t = this.findClozeTarget(s, lesson.vocab);
      if (t) clozeCands.push({ s, t });
    }
    const clozeSents = clozeCands.slice(0, 2);
    sents.forEach(s => ex.push(this.buildOrderEx(s, ctxBase)));
    clozeSents.forEach(c => ex.push(this.buildClozeEx(c.s, c.t, ctxBase)));

    const rest = sents.filter(s => !clozeSents.some(c => c.s === s));
    const pick1 = rest[0] || sents[0];
    const pick2 = rest[1] || sents[1] || sents[0];
    const pick3 = rest[2] || sents[2] || sents[0];
    if (pick1) ex.push(this.buildTypeEx(pick1, ctxBase));
    if (pick2) ex.push(this.buildListenTypeEx(pick2, ctxBase));
    if (pick3) ex.push(this.buildSpeakEx(pick3, ctxBase));
    if (pick1) ex.push(this.buildMcqSentenceEx(pick1, ctxBase));

    let out = U.shuffle(ex);
    const fi = out.findIndex(e => e.kind === 'mcq-en');
    if (fi > 0) { [out[0], out[fi]] = [out[fi], out[0]]; }
    return out;
  },

  /* ---------- Review generation ---------- */
  cycleType(list, i) {
    const off = (this._cycleOff = (this._cycleOff || Math.floor(Math.random() * list.length)));
    return list[(i + off) % list.length];
  },
  buildFromSrsKey(key, i = 0, opts = {}) {
    const it = Store.state.srs[key];
    if (!it) return null;
    const ctx = { lessonId: it.lessonId, level: it.level || 'A1' };
    const hard = !!opts.hard;
    if (it.kind === 'w') {
      const r = it.reps || 0;
      const types = (r === 0 && !hard) ? ['mcq-en', 'listen-mcq', 'mcq-ar'] : ['mcq-en', 'listen-mcq', 'mcq-ar', 'type-word', 'listen-word'];
      const type = this.cycleType(types, i);
      const v = { en: it.en, ar: it.ar };
      if (type === 'listen-word') return this.buildListenWordEx(v, ctx);
      return this.buildWordEx(type, v, ctx);
    }
    const s = this.findSentence(it.lessonId, it.en);
    if (!s) return null;
    const item = Store.lessonById(it.lessonId);
    const r = it.reps || 0;
    const target = item ? this.findClozeTarget(s, item.lesson.vocab) : null;
    if (r === 0 && !hard) {
      const optsList = [];
      if (target) optsList.push('cloze');
      optsList.push('order', 'mcq-sentence');
      const type = this.cycleType(optsList, i);
      return type === 'cloze' ? this.buildClozeEx(s, target, ctx) : type === 'order' ? this.buildOrderEx(s, ctx) : this.buildMcqSentenceEx(s, ctx);
    }
    const types = ['order', 'listen-type', 'type-en', 'recall', 'cloze-type', 'speak', 'mcq-sentence'];
    const type = this.cycleType(types, i);
    if (type === 'cloze-type') return target ? this.buildClozeTypeEx(s, target, ctx) : this.buildRecallEx(s, ctx);
    if (type === 'recall') return this.buildRecallEx(s, ctx);
    if (type === 'order') return this.buildOrderEx(s, ctx);
    if (type === 'listen-type') return this.buildListenTypeEx(s, ctx);
    if (type === 'type-en') return this.buildTypeEx(s, ctx);
    if (type === 'speak') return this.buildSpeakEx(s, ctx);
    return this.buildMcqSentenceEx(s, ctx);
  },

  /* ---------- "My mistakes" practice: weakest SRS items, harder exercise types ---------- */
  buildMistakes(opts = {}) {
    const limit = opts.limit || 10;
    const keys = Store.srsMistakes(Math.max(limit, 40));
    const out = [];
    let i = 0;
    for (const k of keys) {
      if (out.length >= limit) break;
      const ex = this.buildFromSrsKey(k, i++, { hard: true });
      if (ex) { ex.mistake = true; out.push(ex); }
    }
    return out;
  },

  buildReview(opts = {}) {
    const limit = opts.limit || 10;
    const now = Date.now();
    const keys = [];
    const add = (k) => { if (k && !keys.includes(k)) keys.push(k); };
    Store.srsDue(now).forEach(add);
    Store.srsWeak(8).forEach(add);
    if (keys.length < limit) {
      const rest = Object.keys(Store.state.srs).filter(k => !keys.includes(k)).sort((a, b) => Store.state.srs[a].due - Store.state.srs[b].due);
      rest.forEach(add);
    }
    const out = [];
    let i = 0;
    for (const k of keys) {
      if (out.length >= limit) break;
      const ex = this.buildFromSrsKey(k, i++);
      if (ex) out.push(ex);
    }
    // fallback: new words from completed lessons
    if (out.length === 0) {
      const doneVocab = [];
      for (const it of Store.allLessons) {
        if (!(Store.state.lessons[it.lesson.id] && Store.state.lessons[it.lesson.id].done)) continue;
        for (const v of it.lesson.vocab) doneVocab.push({ v, ctx: { lessonId: it.lesson.id, level: it.unit.level } });
      }
      for (const x of U.sample(doneVocab, limit)) {
        const types = ['mcq-en', 'listen-mcq', 'mcq-ar', 'type-word'];
        out.push(this.buildWordEx(U.pick(types), x.v, x.ctx));
      }
    }
    return out;
  },

  /* ---------- Answer checking ---------- */
  sentenceVariants(en) {
    const out = new Set();
    const base = String(en);
    const expand = (s) => s
      .replace(/\bI['\u2019]m\b/gi, 'I am').replace(/\bI['\u2019]ve\b/gi, 'I have').replace(/\bI['\u2019]ll\b/gi, 'I will').replace(/\bI['\u2019]d\b/gi, 'I would')
      .replace(/\b([A-Za-z]+)n['\u2019]t\b/gi, (m, w) => ({ can: 'cannot', wo: 'will not', sha: 'shall not' }[w.toLowerCase()] || (w + ' not')))
      .replace(/\b(you|we|they)['\u2019]re\b/gi, '$1 are').replace(/\b(he|she|it|that|there|what|who|where|here)['\u2019]s\b/gi, '$1 is')
      .replace(/\b(let)['\u2019]s\b/gi, '$1 us');
    out.add(base); out.add(expand(base));
    return Array.from(out);
  },
  loose(s) {
    return String(s || '').toLowerCase().replace(/[\u2018\u2019\u201B`]/g, "'")
      .replace(/'/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  },
  checkType(input, ex) {
    const raw = String(input || '').trim();
    if (!raw) return { ok: false, almost: false };
    const cands = [ex.answer, ...(ex.accept || [])].filter(Boolean);
    const looseCands = new Set();
    for (const c of cands) {
      for (const v of this.sentenceVariants(c)) looseCands.add(this.loose(v));
    }
    const inputs = new Set([this.loose(raw)]);
    for (const v of this.sentenceVariants(raw)) inputs.add(this.loose(v));
    for (const n of inputs) {
      if (!n) continue;
      if (looseCands.has(n)) return { ok: true, almost: false };
    }
    let almost = false, bestDist = Infinity, bestLen = 1;
    for (const n of inputs) {
      if (!n) continue;
      for (const c of looseCands) {
        if (!c) continue;
        const d = U.levenshtein(n, c);
        const allow = c.length <= 3 ? 0 : c.length <= 6 ? 1 : Math.max(1, Math.round(c.length * 0.1));
        if (d > 0 && d <= allow && d < bestDist) { almost = true; bestDist = d; bestLen = Math.max(n.length, c.length); }
      }
    }
    if (almost) return { ok: true, almost: true, best: 1 - bestDist / bestLen };
    return { ok: false, almost: false };
  },

  /* ---------- Record result into SRS + skills ---------- */
  recordResult(ex, ok) {
    Store.recordSkill(ex.skill, ok);
    for (const s of (ex.srs || [])) {
      Store.srsTouch(s.kind, s.lessonId, s.en, s.ar, s.level);
      Store.srsReview(s.key, ok ? 2 : 0);
    }
  },

  /* ---------- Adaptive helpers ---------- */
  weakestSkill() {
    const sk = Store.state.skills;
    let worst = null, worstScore = Infinity;
    for (const [k, v] of Object.entries(sk)) {
      const total = v.c + v.w;
      if (total < 3) continue;
      const sc = v.c / total;
      if (sc < worstScore) { worstScore = sc; worst = k; }
    }
    return worst ? { skill: worst, accuracy: Math.round(worstScore * 100) } : null;
  },
  skillLabel(k) {
    return { vocab: 'المفردات', listening: 'الاستماع', speaking: 'التحدث', writing: 'الكتابة', grammar: 'التراكيب' }[k] || k;
  },

  /* ---------- Self test ---------- */
  selfTest() {
    const issues = [];
    const lessonIds = new Set();
    const kinds = {};
    for (const item of Store.allLessons) {
      const { lesson, unit } = item;
      if (lessonIds.has(lesson.id)) issues.push('duplicate lesson id ' + lesson.id);
      lessonIds.add(lesson.id);
      for (const field of ['title', 'goal', 'grammar', 'vocab', 'sentences']) if (!lesson[field]) issues.push(`${lesson.id} missing ${field}`);
      if (lesson.vocab.length < 4) issues.push(`${lesson.id} vocab < 4`);
      if (lesson.sentences.length < 4) issues.push(`${lesson.id} sentences < 4`);
      for (const v of lesson.vocab) { if (!v.en || !v.ar) issues.push(`${lesson.id} bad vocab`); }
      for (const s of lesson.sentences) { if (!s.en || !s.ar) issues.push(`${lesson.id} bad sentence`); }
      try {
        const ex = this.buildLesson(item);
        for (const e of ex) {
          kinds[e.kind] = (kinds[e.kind] || 0) + 1;
          if (!e.srs || !e.srs.length) issues.push(`${lesson.id} ex ${e.kind} has no srs`);
          if (['mcq-en', 'mcq-ar', 'listen-mcq', 'mcq-sentence'].includes(e.kind)) {
            if (!e.options || e.options.length !== 4) issues.push(`${lesson.id} ${e.kind} options != 4`);
            const oks = (e.options || []).filter(o => o.ok).length;
            if (oks !== 1) issues.push(`${lesson.id} ${e.kind} ok count ${oks}`);
            const texts = new Set((e.options || []).map(o => U.normEn(o.text) + '|' + U.normAr(o.text)));
            if (texts.size !== (e.options || []).length) issues.push(`${lesson.id} ${e.kind} duplicate options`);
          }
          if (e.kind === 'cloze') {
            if (!e.bank.includes(e.answer)) issues.push(`${lesson.id} cloze missing answer in bank`);
            if (e.display.length !== 2) issues.push(`${lesson.id} cloze display split ${e.display.length}`);
          }
          if (e.kind === 'order' && e.tokens.join(' ') !== e.answer && U.shuffle(e.tokens).join(' ') === e.answer) { /* fine */ }
        }
        if (!ex.some(e => e.kind === 'speak')) issues.push(`${lesson.id} no speak exercise`);
      } catch (err) { issues.push(`${lesson.id} build error: ${err.message}`); }
    }
    if (Store.allLessons.length !== 46) issues.push('lesson count ' + Store.allLessons.length);
    // answer check sanity
    const t1 = this.checkType("I'm a student", { answer: 'I am a student.' });
    if (!t1.ok) issues.push('contraction check failed');
    return { ok: issues.length === 0, lessons: Store.allLessons.length, kinds, issues };
  }
};
window.Engine = Engine;
