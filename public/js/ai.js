/* ============ AI: adaptive recommender + local tutor + optional LLM ============ */
const AI = {
  en(t) { return `<bdi class="en" dir="ltr">${U.esc(t)}</bdi>`; },

  recommend() {
    const st = Store.state;
    const due = Store.srsDue().length;
    const next = Store.nextUnlockedLesson();
    const weak = Engine.weakestSkill();
    if (st.streak === 0 && st.lastGoalDate && U.daysBetween(st.lastGoalDate, U.todayStr()) > 1 && st.daily.xp === 0) {
      // streak broken — gentle nudge
    }
    if (due >= 3) {
      return { kind: 'review', icon: '🔁', title: `عندك ${due} كلمة وجملة مستحقة للمراجعة`, desc: 'المراجعة المتباعدة بتثبّت اللي اتعلمته في ذاكرتك طويلة المدى. ابدأ بيها الأول.', cta: 'ابدأ المراجعة', route: '#/review' };
    }
    if (next) {
      return { kind: 'lesson', icon: '📘', title: `الدرس التالي: ${next.lesson.title}`, desc: `${next.unit.title} • ${next.unit.level} — ${next.lesson.goal}`, cta: 'ابدأ الدرس', route: `#/lesson/${next.lesson.id}` };
    }
    if (weak && weak.accuracy < 80) {
      return { kind: 'practice', icon: '🎯', title: `قوِّ مهارة ${Engine.skillLabel(weak.skill)}`, desc: `دقتك فيها ${weak.accuracy}% — تمرين سريع هيرفعها.`, cta: 'تمرين سريع', route: '#/review' };
    }
    return { kind: 'speak', icon: '🎙️', title: 'جاهز لمحادثة واقعية؟', desc: 'درّب كلامك في مواقف الحياة الحقيقية: كافيه، مطار، فندق، مقابلة عمل.', cta: 'ابدأ محادثة', route: '#/speak' };
  },

  dailyTip() {
    const tips = [
      'نصيحة النهارده: اتكلم بصوت عالي وإنت بتقرأ كل جملة، مش بس في تمارين النطق. عضلات النطق محتاجة تمرين.',
      'نصيحة النهارده: متخافش من الغلط. كل غلطة بتتصحح فوراً هي خطوة للأمام.',
      'نصيحة النهارده: راجع كلماتك قبل النوم بـ 5 دقايق — الدماغ بتثبّت اللغة أثناء النوم.',
      'نصيحة النهارده: اسمع الجملة الأول قبل ما تقراها. الاستماع بيبني أذنك على الإيقاع الطبيعي للغة.',
      'نصيحة النهارده: اربط الكلمة الجديدة بموقف من حياتك. الكلمات اللي لها قصة بتفضل في الذاكرة.',
      'نصيحة النهارده: 15 دقيقة كل يوم أفضل بكتير من ساعتين مرة في الأسبوع. الاستمرارية هي السر.'
    ];
    const today = U.todayStr();
    const seed = today.split('-').reduce((a, b) => a + Number(b), 0);
    return tips[seed % tips.length];
  },

  /* ---------- Grammar knowledge base for local tutor ---------- */
  grammarKB: [
    { keys: ['مضارع', 'present', 'simple present', 'المضارع البسيط'], title: 'المضارع البسيط Present Simple', body: 'للعادات والحقائق: <span class="en">I work every day.</span> مع he/she/it بنضيف s: <span class="en">She works.</span> النفي: <span class="en">I don\u2019t work / She doesn\u2019t work.</span> السؤال: <span class="en">Do you work? / Does she work?</span>' },
    { keys: ['ماضي', 'past', 'الماضي البسيط', 'مستمر'], title: 'الماضي البسيط والمستمر', body: 'الماضي البسيط لحدث انتهى: <span class="en">I visited Cairo last week.</span> (منتظم +ed، شاذ بيتغير: go→went). الماضي المستمر لحدث كان مستمراً: <span class="en">I was cooking when the phone rang.</span>' },
    { keys: ['مستقبل', 'future', 'going to', 'will'], title: 'المستقبل will / going to', body: '<span class="en">going to</span> للخطط المؤكدة: <span class="en">I am going to study tonight.</span> و<span class="en">will</span> للتوقعات والقرارات اللحظية: <span class="en">I think it will rain.</span>' },
    { keys: ['شرط', 'if', 'conditional', 'لو'], title: 'الجمل الشرطية Conditionals', body: 'الأول (واقعي): <span class="en">If it rains, I will stay home.</span> الثاني (خيالي): <span class="en">If I had time, I would travel.</span> الثالث (ماضي مستحيل): <span class="en">If I had studied, I would have passed.</span>' },
    { keys: ['مجهول', 'passive', 'المبني'], title: 'المبني للمجهول Passive', body: 'be + التصريف الثالث: <span class="en">English is spoken everywhere.</span> / <span class="en">The phone was invented in 1876.</span> / <span class="en">The bridge will be built.</span>' },
    { keys: ['مقارن', 'comparative', 'superlative', 'مقارنة', 'تفضيل', 'أفضل'], title: 'المقارنة والتفضيل', body: 'قصير: <span class="en">cheap → cheaper than → the cheapest</span>. طويل: <span class="en">more comfortable than → the most comfortable</span>. شاذ: <span class="en">good → better → best</span>، <span class="en">bad → worse → worst</span>.' },
    { keys: ['حروف الجر', 'preposition', 'in on at'], title: 'حروف الجر in / on / at', body: 'المكان: <span class="en">in</span> للمساحات الكبيرة (in Egypt)، <span class="en">on</span> للأسطح (on the table)، <span class="en">at</span> لنقطة محددة (at the door). الوقت: <span class="en">at 7</span>، <span class="en">on Friday</span>، <span class="en">in July</span>.' },
    { keys: ['أدوات', 'article', 'a an the', 'the', 'التعريف'], title: 'أدوات التعريف a / an / the', body: '<span class="en">a</span> قبل اسم مفرد يبدأ بحرف ساكن: <span class="en">a book</span>. <span class="en">an</span> قبل صوت متحرك: <span class="en">an apple</span>. <span class="en">the</span> لما نتكلم عن شيء محدد ومعروف.' },
    { keys: ['modal', 'should', 'must', 'can', 'could', 'الأفعال المساعدة'], title: 'الأفعال المساعدة can / should / must', body: '<span class="en">can</span> = يقدر: <span class="en">I can swim.</span> <span class="en">should</span> = المفروض (نصيحة): <span class="en">You should rest.</span> <span class="en">must</span> = لازم: <span class="en">You must stop.</span> بعدهم الفعل يأتي مجرداً بدون to.' },
    { keys: ['نطق', 'pronounce', 'pronunciation', 'pronunciation', 'أتكلم', 'كلام'], title: 'نصيحة النطق', body: 'ركّز على أصوات مش موجودة في العربي زي <span class="en">P / V / TH</span>. جرّب: <span class="en">pen / very / think</span>. اسمع الجملة من زرار 🔊 وكررها 3 مرات بصوت عالي. متخافش من السرعة — الوضوح أهم.' },
    { keys: ['جمع', 'plural', 'أسماء'], title: 'جمع الأسماء', body: 'عادةً بنضيف <span class="en">s</span>: <span class="en">book → books</span>. بعض الكلمات: <span class="en">box → boxes</span>، <span class="en">city → cities</span>، وشاذة زي <span class="en">man → men</span> و<span class="en">child → children</span>.' }
  ],

  findGrammar(text) {
    const t = String(text || '').toLowerCase();
    let best = null, bestLen = 0;
    for (const g of this.grammarKB) {
      for (const k of g.keys) {
        if (t.includes(k) && k.length > bestLen) { best = g; bestLen = k.length; }
      }
    }
    return best;
  },

  /* ---------- Local coach ---------- */
  coachReply(text) {
    const raw = String(text || '').trim();
    const t = raw.toLowerCase();
    const s = Store.state;
    const sum = Store.summary();
    const actions = [];

    // 1) English word lookup
    const latin = raw.match(/[A-Za-z][A-Za-z' -]{1,40}/g);
    const askMeaning = /\b(meaning|translate|what is|what's)\b/i.test(raw) || /(معنى|معناها|معني|يعني|ترجمة|ترجم|إيه|ايه|كلمة|كلمه)/.test(raw) || /^[A-Za-z' -]+$/.test(raw.trim());
    if (latin && askMeaning) {
      const tries = [];
      for (const chunk of latin) {
        const clean = chunk.trim();
        tries.push(clean);
        for (const w of clean.split(/\s+/)) if (w.length >= 2) tries.push(w);
      }
      const seenTry = new Set();
      for (const clean of tries) {
        const key = U.normEn(clean);
        if (!key || seenTry.has(key)) continue;
        seenTry.add(key);
        const v = Store.lookupVocab(clean);
        if (v) {
          actions.push({ label: '🔁 راجع كلماتي', route: '#/review' });
          const ex = Store.lessonById(v.lessonId);
          const sentence = ex ? ex.lesson.sentences.find(x => U.normEn(x.en).includes(U.normEn(v.en))) : null;
          return {
            text: `${this.en(v.en)} معناها <b>${U.esc(v.ar)}</b>.<br>${sentence ? `مثال: ${this.en(sentence.en)}<br><span class="muted">${U.esc(sentence.ar)}</span><br>` : ''}<span class="muted">من درس: ${U.esc(ex ? ex.lesson.title : '')} — مستوى ${v.level}</span>`,
            actions, source: 'local'
          };
        }
      }
    }

    // 2) Study plan / next step
    const next = Store.nextUnlockedLesson();
    if (/(خطة|plan|أبدأ|ابدأ|أتعلم إيه|اتعلم ايه|الخطوة|الخطوه|ماذا أفعل|اعمل ايه|أعمل إيه|مش عارف|تايه|ابدأ منين)/.test(t)) {
      const due = Store.srsDue().length;
      const weak = Engine.weakestSkill();
      let out = `📋 <b>خطة اليوم ليك يا ${U.esc(sum.name)}:</b><br>`;
      out += `<b>المستوى الحالي:</b> ${sum.level} — أنجزت ${sum.levelProgress.done} من ${sum.levelProgress.total} درس.<br>`;
      out += due ? `1️⃣ <b>راجع ${due} عنصر مستحق</b> الأول عشان تثبّت اللي اتعلمته.<br>` : `1️⃣ مفيش مراجعات مستحقة — تمام!<br>`;
      if (next) out += `2️⃣ <b>الدرس التالي:</b> ${this.en(next.lesson.en || next.lesson.title)} — ${U.esc(next.lesson.title)} (${next.unit.level}).<br>`;
      out += weak ? `3️⃣ <b>أضعف مهارة:</b> ${Engine.skillLabel(weak.skill)} (${weak.accuracy}%) — كرر عليها النهارده.<br>` : `3️⃣ جرّب محادثة واقعية لتقوية النطق.<br>`;
      out += `🎯 هدفك اليومي: ${s.daily.xp} / ${s.goal} XP${s.daily.xp >= s.goal ? ' ✅' : ''}`;
      actions.push({ label: due ? '🔁 ابدأ المراجعة' : '📘 ابدأ الدرس', route: due ? '#/review' : '#/path' });
      actions.push({ label: '🎙️ محادثة', route: '#/speak' });
      return { text: out, actions, source: 'local' };
    }

    // 3) Progress report
    if (/(تقدم|مستوا|حصيل|إحصائ|احصائ|كيف حالي|كيف أنا|نتيج|درجات|progress|level)/.test(t)) {
      const acc = s.stats.correct + s.stats.wrong ? Math.round(s.stats.correct / (s.stats.correct + s.stats.wrong) * 100) : 0;
      const weak = Engine.weakestSkill();
      let out = `📊 <b>ملخص تقدمك:</b><br>• المستوى: <b>${sum.level}</b><br>• إجمالي XP: <b>${s.xp}</b><br>• السلسلة: <b>${Store.effectiveStreak()} 🔥</b> (الأفضل: ${s.bestStreak || 0})<br>• كلمات في المراجعة: <b>${sum.words}</b> (متقنة: ${Store.srsMasteredCount()})<br>• الدقة العامة: <b>${acc}%</b><br>`;
      if (weak) out += `• أضعف مهارة: <b>${Engine.skillLabel(weak.skill)}</b> (${weak.accuracy}%) — ركّز عليها.<br>`;
      out += weak ? '' : '• لسه محتاج بيانات أكتر — كمّل درسين وأنا هحلل مستواك بدقة.';
      actions.push({ label: '📊 الإحصائيات', route: '#/stats' });
      return { text: out, actions, source: 'local' };
    }

    // 4) Weak words
    if (/(كلمات صعب|كلماتي|ضعف|نقاط ضعف|weak|صعب عليا|بتنسى|أنسى|انسى)/.test(t)) {
      const weak = Store.srsWeak(5);
      if (!weak.length) {
        return { text: 'لسه مفيش كلمات مسجلة عندك كنقاط ضعف 👌 كمّل دروسك وأنا هتابع كل كلمة بتغلط فيها وأعيدها عليك في المراجعة.', actions: [{ label: '📘 ابدأ درس', route: '#/path' }], source: 'local' };
      }
      let out = `🎯 <b>أكتر كلمات محتاجة تركيز:</b><br>`;
      weak.forEach((k, i) => { const it = s.srs[k]; out += `${i + 1}. ${this.en(it.en)} — ${U.esc(it.ar)} <span class="muted">(غلط ${it.wrong} / صح ${it.correct})</span><br>`; });
      out += 'المراجعة الذكية هتظهرهملك تاني لحد ما يتثبتوا.';
      actions.push({ label: '🔁 راجعهم الآن', route: '#/review' });
      return { text: out, actions, source: 'local' };
    }

    // 5) Motivation
    if (/(محبط|صعب|زهقت|تعبان|مش فاهم|مستصعب|فشلت|مش نافع|مش قادر|زهقان|hard|tired)/.test(t)) {
      const replies = [
        `💪 بص يا ${U.esc(sum.name)}: صعوبة اللغة في البداية طبيعية جداً — دي مرحلة "الاستماع الصامت" اللي كل الناس بتعدي بيها. المهم إنك ترجع تاني. جرّب حاجة سهلة دلوقتي: درس قصير أو مراجعة 5 كلمات، وهتحس بالفرق.`,
        `🌱 كل واحد بيتعلم لغة بيمر بلحظات إحباط — الفرق بين اللي نجح واللي وقف إن الأول كمّل 10 دقايق كمان. أنا معاك: خلينا نبدأ بحاجة بسيطة جداً دلوقتي.`
      ];
      actions.push({ label: '💚 درس سريع', route: '#/path' }, { label: '🔁 مراجعة خفيفة', route: '#/review' });
      return { text: U.pick(replies), actions, source: 'local' };
    }

    // 6) Grammar question
    const g = this.findGrammar(t);
    if (g) {
      actions.push({ label: '📚 دليل القواعد', route: '#/guide' });
      return { text: `<b>${g.title}</b><br>${g.body}`, actions, source: 'local' };
    }

    // 7) Practice request
    if (/(تمرين|تدريب|practice|اختبرني|امتحان|اختبار)/.test(t)) {
      const weak = Store.srsWeak(3);
      return {
        text: weak.length
          ? `تمام! جهزتلك مراجعة مركزة على أضعف كلماتك. يلا بينا 💪`
          : `تمام! يلا نعمل تمرين سريع من غير ما نخسر قلوب.`,
        actions: [{ label: '🎯 ابدأ التمرين', route: '#/review' }], source: 'local'
      };
    }

    // 8) Greeting / thanks
    if (/(سلام|أهلا|اهلا|مرحبا|هاي|صباح|مساء|hello|^hi\b|hey|ازيك|إزيك)/.test(t)) {
      return {
        text: `أهلاً بيك يا ${U.esc(sum.name || 'صديقي')} 👋 أنا مدرّبك الذكي في LingoAI.<br>اسألني عن معنى أي كلمة إنجليزية أو أي قاعدة، أو قول <b>"خطة اليوم"</b> وأنا أرتّبلك مذاكرتك.`,
        actions: [{ label: '📘 كمّل التعلم', route: '#/path' }, { label: '🔁 مراجعة', route: '#/review' }], source: 'local'
      };
    }
    if (/(شكرا|شكراً|thanks|thank you|تسلم)/.test(t)) {
      return { text: 'العفو يا صديقي 🌟 استمر كده وإنجليزيتك هتتغير خالص. لو محتاج حاجة أنا هنا.', actions: [], source: 'local' };
    }

    // 9) Fallback
    return {
      text: `مش متأكد إني فهمت قصدك 🤔 لكن أقدر أساعدك في:<br>• <b>معنى كلمة</b>: اكتب الكلمة الإنجليزية لوحدها أو "معنى كلمة ..."<br>• <b>قاعدة</b>: "اشرحلي المضارع البسيط" / "المبني للمجهول" / "الشرط الثاني"<br>• <b>خطة مذاكرة</b>: "خطة اليوم"<br>• <b>تقدمك</b>: "تقدمي إيه؟"<br>• <b>نصائح للنطق</b>: "إزاي أنطق صح؟"<br><br><span class="muted">💡 عايز محادثة ذكاء اصطناعي مفتوحة؟ اربط مفتاح AI من الإعدادات.</span>`,
      actions: [{ label: '⚙️ الإعدادات', route: 'settings' }], source: 'local'
    };
  },

  systemPrompt() {
    const s = Store.summary();
    return `أنت "لينجو" مدرّب إنجليزي ذكي وودود للناطقين بالعربية داخل تطبيق LingoAI.
مهمتك: مساعدة المتعلم على إتقان الإنجليزية بشرح واضح بالعربية مع أمثلة إنجليزية.
قواعد مهمة:
- اكتب بالعربية الفصحى المبسطة مع لمسة مصرية خفيفة، واجعل كل الجمل الإنجليزية بين علامتي تنصيص أو في سطر منفصل.
- لما تصحح خطأ متعلم، وضّح الخطأ بلطف واذكر الصيغة الصحيحة.
- ردودك قصيرة ومنظمة (نقاط أو خطوات)، بحد أقصى 120 كلمة إلا لو طُلب شرح مفصل.
- استخدم بيانات المتعلم التالية لتخصيص إجاباتك: ${JSON.stringify(s)}
- لو سأل عن معنى كلمة إنجليزية، اشرح المعنى + مثال + جملة عربية.
- شجّعه دائماً واقترح خطوة عملية واحدة في النهاية.`;
  },

  async chat(text) {
    const st = Store.state;
    if (st.settings.aiKey) {
      try {
        const history = (st.chat || []).slice(-10).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
        const messages = [{ role: 'system', content: this.systemPrompt() }, ...history, { role: 'user', content: text }];
        let r, j;
        if (Store.storageMode === 'server') {
          r = await fetch('/api/ai/chat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey: st.settings.aiKey, baseUrl: st.settings.aiBase, model: st.settings.aiModel, messages })
          });
          j = await r.json().catch(() => ({}));
          if (r.ok && j.reply) return { text: U.esc(j.reply).replace(/\n/g, '<br>'), actions: [], source: 'llm' };
          const local = this.coachReply(text);
          local.note = 'تعذّر الاتصال بمزوّد الذكاء الاصطناعي (' + U.esc(j.detail || j.error || 'خطأ') + ') — تم الرد بالمدرّب المحلي.';
          return local;
        }
        // static web build (no local server): call the OpenAI-compatible provider directly from the browser
        const base = String(st.settings.aiBase || 'https://api.openai.com/v1').replace(/\/+$/, '');
        r = await fetch(base + '/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + st.settings.aiKey },
          body: JSON.stringify({ model: st.settings.aiModel || 'gpt-4o-mini', messages, temperature: 0.7, max_tokens: 700 })
        });
        j = await r.json().catch(() => ({}));
        const reply = j && j.choices && j.choices[0] && j.choices[0].message ? j.choices[0].message.content : '';
        if (r.ok && reply) return { text: U.esc(reply).replace(/\n/g, '<br>'), actions: [], source: 'llm' };
        const local = this.coachReply(text);
        local.note = 'تعذّر الاتصال بمزوّد الذكاء الاصطناعي (' + U.esc((j && j.error && j.error.message) || ('HTTP ' + r.status)) + ') — تم الرد بالمدرّب المحلي.';
        return local;
      } catch (e) { /* fall through */ }
    }
    return this.coachReply(text);
  }
};
window.AI = AI;
