/* LingoAI level-end exams — 15 questions per level (A1 → C1). Pass mark 70%. */
window.EXAMS = {
  A1: {
    title: 'اختبار نهاية مستوى A1',
    desc: 'اختبار شامل على أساسيات المستوى: فعل الكينونة، المفردات اليومية، الاستماع البسيط، وفهم جملة قصيرة.',
    minutes: 8, pass: 70, xp: 40, gems: 20,
    questions: [
      { skill: 'grammar', q: 'She ___ a doctor.', options: ['am', 'is', 'are', 'be'], a: 1 },
      { skill: 'grammar', q: 'They ___ from Egypt.', options: ['is', 'am', 'are', 'be'], a: 2 },
      { skill: 'grammar', q: 'I have two ___.', options: ['brother', 'brothers', 'brotherss', 'a brother'], a: 1 },
      { skill: 'grammar', q: 'This is ___ apple.', options: ['a', 'an', 'the', 'two'], a: 1 },
      { skill: 'grammar', q: '___ is your name?', options: ['What', 'Who', 'Where', 'When'], a: 0 },
      { skill: 'grammar', q: 'My father ___ tea in the morning.', options: ['drink', 'drinks', 'drinking', 'to drink'], a: 1 },
      { skill: 'grammar', q: 'There ___ three books on the table.', options: ['is', 'are', 'am', 'be'], a: 1 },
      { skill: 'grammar', q: '___ you like coffee? — Yes, I do.', options: ['Are', 'Do', 'Is', 'Does'], a: 1 },
      { skill: 'vocab', q: 'ما معنى كلمة "book"؟', options: ['قلم', 'كتاب', 'باب', 'كرسي'], a: 1 },
      { skill: 'vocab', q: 'ما معنى كلمة "water"؟', options: ['خبز', 'ماء', 'حليب', 'شاي'], a: 1 },
      { skill: 'vocab', q: 'اختر الكلمة الصحيحة: I ___ with a pen.', options: ['write', 'eat', 'drink', 'sleep'], a: 0 },
      { skill: 'vocab', q: 'عكس كلمة "big" هو:', options: ['tall', 'small', 'long', 'new'], a: 1 },
      { skill: 'reading', q: 'اقرأ: "Ali is a teacher. He works at a school." أين يعمل علي؟', options: ['في المستشفى', 'في المدرسة', 'في السوق', 'في المطار'], a: 1 },
      { skill: 'listening', say: 'Open the window, please.', q: 'استمع واختر المعنى الصحيح', options: ['افتح الشباك من فضلك', 'اقفل الباب من فضلك', 'اقرأ الكتاب من فضلك', 'اشترِ الخبز من فضلك'], a: 0 },
      { skill: 'listening', say: 'She has two brothers.', q: 'استمع واختر المعنى الصحيح', options: ['هي عندها أخوان', 'هو عنده أختان', 'هي عندها صديقتان', 'هو عنده أخ واحد'], a: 0 }
    ]
  },
  A2: {
    title: 'اختبار نهاية مستوى A2',
    desc: 'اختبار على الحياة اليومية: الماضي البسيط والمستمر، المقارنة، الكميات، النصائح، والاستماع.',
    minutes: 8, pass: 70, xp: 50, gems: 25,
    questions: [
      { skill: 'grammar', q: 'Yesterday, we ___ to the cinema.', options: ['go', 'goes', 'went', 'gone'], a: 2 },
      { skill: 'grammar', q: 'She is ___ than her sister.', options: ['tall', 'taller', 'tallest', 'more tall'], a: 1 },
      { skill: 'grammar', q: 'I ___ my homework already.', options: ['finish', 'finished', 'have finished', 'finishing'], a: 2 },
      { skill: 'grammar', q: 'We ___ TV when the lights went out.', options: ['watched', 'were watching', 'watch', 'have watched'], a: 1 },
      { skill: 'grammar', q: 'There isn’t ___ milk in the fridge.', options: ['some', 'any', 'many', 'a'], a: 1 },
      { skill: 'grammar', q: 'How ___ money do you need?', options: ['many', 'much', 'long', 'often'], a: 1 },
      { skill: 'grammar', q: 'You ___ wear a seatbelt. It’s the law.', options: ['must', 'mustn’t', 'can’t', 'don’t'], a: 0 },
      { skill: 'grammar', q: 'I’m going ___ my friends tomorrow.', options: ['meet', 'to meet', 'meeting', 'met'], a: 1 },
      { skill: 'vocab', q: 'ما معنى "airport"؟', options: ['محطة قطار', 'مطار', 'ميناء', 'موقف أتوبيس'], a: 1 },
      { skill: 'vocab', q: 'اختر الكلمة المناسبة: I have a bad ___, so I will see a doctor.', options: ['headache', 'ticket', 'holiday', 'jacket'], a: 0 },
      { skill: 'vocab', q: '"expensive" تعني:', options: ['رخيص', 'غالي الثمن', 'سريع', 'قديم'], a: 1 },
      { skill: 'vocab', q: 'كلمة "borrow" معناها:', options: ['يشتري', 'يستعير', 'يبيع', 'يفقد'], a: 1 },
      { skill: 'reading', q: 'اقرأ: "Sara usually goes to work by bus, but today she is walking because the weather is nice." كيف تذهب سارة إلى العمل عادةً؟', options: ['مشياً', 'بالحافلة', 'بالسيارة', 'بالقطار'], a: 1 },
      { skill: 'listening', say: 'Turn left at the bank.', q: 'استمع واختر المعنى الصحيح', options: ['اتجه يميناً عند البنك', 'اتجه يساراً عند البنك', 'اذهب مباشرة إلى البنك', 'البنك بجانب المستشفى'], a: 1 },
      { skill: 'listening', say: 'I would like a return ticket, please.', q: 'استمع واختر المعنى الصحيح', options: ['أريد تذكرة ذهاب فقط', 'أريد تذكرة ذهاب وعودة', 'أريد تذكرة قطار', 'أريد تغيير التذكرة'], a: 1 }
    ]
  },
  B1: {
    title: 'اختبار نهاية مستوى B1',
    desc: 'اختبار متوسط: المضارع التام، الشرط الأول، الكلام المنقول، المبني للمجهول، والاستماع لسرعة طبيعية.',
    minutes: 9, pass: 70, xp: 60, gems: 30,
    questions: [
      { skill: 'grammar', q: 'I ___ my keys. I can’t open the door.', options: ['lost', 'lose', 'have lost', 'was losing'], a: 2 },
      { skill: 'grammar', q: 'This is the ___ film I have ever seen.', options: ['worse', 'worst', 'better', 'bad'], a: 1 },
      { skill: 'grammar', q: 'If it ___ tomorrow, we will stay at home.', options: ['rain', 'rains', 'will rain', 'rained'], a: 1 },
      { skill: 'grammar', q: 'She said she ___ tired.', options: ['is', 'was', 'were', 'be'], a: 1 },
      { skill: 'grammar', q: 'The window ___ broken by the storm.', options: ['was', 'were', 'did', 'does'], a: 0 },
      { skill: 'grammar', q: 'I look forward to ___ from you.', options: ['hear', 'hearing', 'heard', 'hears'], a: 1 },
      { skill: 'grammar', q: 'He is the man ___ car was stolen.', options: ['who', 'which', 'whose', 'whom'], a: 2 },
      { skill: 'grammar', q: 'You ___ better see a doctor.', options: ['had', 'would', 'should', 'must'], a: 0 },
      { skill: 'grammar', q: 'We haven’t seen him ___ last week.', options: ['for', 'since', 'from', 'ago'], a: 1 },
      { skill: 'vocab', q: '"reluctant" تعني:', options: ['متردد', 'متحمس', 'غاضب', 'فخور'], a: 0 },
      { skill: 'vocab', q: 'اختر المعنى: She "gave up" smoking.', options: ['بدأت', 'أقلعت عن / توقفت عن', 'استمرت في', 'فكرت في'], a: 1 },
      { skill: 'vocab', q: 'A person who writes books is a(n):', options: ['author', 'actor', 'architect', 'accountant'], a: 0 },
      { skill: 'reading', q: 'اقرأ: "Although the hotel was cheap, the rooms were clean and comfortable." ماذا تقول الجملة عن الفندق؟', options: ['كان غالياً وغير مريح', 'كان رخيصاً لكنه نظيف ومريح', 'كان رخيصاً وغير نظيف', 'كان نظيفاً لكنه غالٍ'], a: 1 },
      { skill: 'listening', say: 'I have been learning English for three years.', q: 'استمع واختر المعنى الصحيح', options: ['أتعلم الإنجليزية منذ ثلاث سنوات', 'سأتعلم الإنجليزية بعد ثلاث سنوات', 'تعلمت الإنجليزية منذ ثلاثين عاماً', 'أتعلم الإنجليزية ثلاث ساعات يومياً'], a: 0 },
      { skill: 'listening', say: 'Could you tell me how to get to the station?', q: 'استمع واختر المعنى الصحيح', options: ['هل يمكنك أن تخبرني بمكان المحطة؟', 'هل تعرف متى يصل القطار؟', 'هل يمكنني شراء تذكرة إلى المحطة؟', 'أين تسكن بالقرب من المحطة؟'], a: 0 }
    ]
  },
  B2: {
    title: 'اختبار نهاية مستوى B2',
    desc: 'اختبار متقدم: الأزمنة المركبة، الشرط الثاني، التعبيرات الاصطلاحية، الاستدلال من النص، والاستماع الدقيق.',
    minutes: 10, pass: 70, xp: 70, gems: 35,
    questions: [
      { skill: 'grammar', q: 'By the time we arrived, the film ___.', options: ['started', 'has started', 'had started', 'was starting'], a: 2 },
      { skill: 'grammar', q: 'If I ___ you, I would apologise.', options: ['am', 'was', 'were', 'be'], a: 2 },
      { skill: 'grammar', q: 'She denied ___ the money.', options: ['take', 'to take', 'taking', 'took'], a: 2 },
      { skill: 'grammar', q: 'The report ___ by the end of the day.', options: ['will finish', 'will be finished', 'finishes', 'is finishing'], a: 1 },
      { skill: 'grammar', q: 'It’s no use ___ about the past.', options: ['worry', 'to worry', 'worrying', 'worried'], a: 2 },
      { skill: 'grammar', q: 'He suggested ___ a new plan.', options: ['to make', 'making', 'make', 'made'], a: 1 },
      { skill: 'grammar', q: 'I’d rather you ___ tell anyone.', options: ['don’t', 'didn’t', 'won’t', 'not'], a: 1 },
      { skill: 'grammar', q: 'She is used to ___ up early.', options: ['get', 'getting', 'got', 'gets'], a: 1 },
      { skill: 'grammar', q: 'Not only ___ late, but he also forgot the documents.', options: ['he was', 'was he', 'he is', 'is he'], a: 1 },
      { skill: 'vocab', q: '"inevitable" تعني:', options: ['لا مفر منه', 'مستحيل', 'مؤقت', 'مفاجئ'], a: 0 },
      { skill: 'vocab', q: 'اختر المعنى: The manager "turned down" the offer.', options: ['قبل العرض', 'رفض العرض', 'عدّل العرض', 'قدّم العرض'], a: 1 },
      { skill: 'vocab', q: '"to take something for granted" تعني:', options: ['أن ترفض شيئاً', 'أن تعتبر شيئاً مسلّماً به دون تقدير', 'أن تطلب شيئاً بصعوبة', 'أن تنسى شيئاً بسرعة'], a: 1 },
      { skill: 'reading', q: 'اقرأ: "The new policy was met with mixed reactions: while some welcomed it, others feared it would increase costs." ما موقف الكاتب من السياسة الجديدة؟', options: ['يؤيدها بشدة', 'يعارضها بشدة', 'يعرض آراء متباينة دون أن يحسم موقفه', 'يسخر منها'], a: 2 },
      { skill: 'listening', say: 'Despite the heavy rain, the match continued.', q: 'استمع واختر المعنى الصحيح', options: ['توقفت المباراة بسبب الأمطار الغزيرة', 'استمرت المباراة رغم الأمطار الغزيرة', 'أُلغيت المباراة بسبب الطقس', 'بدأت المباراة بعد توقف المطر'], a: 1 },
      { skill: 'listening', say: 'Had I known earlier, I would have helped.', q: 'استمع واختر المعنى الصحيح', options: ['لو عرفت مبكراً لساعدت', 'سأساعدك عندما أعرف', 'لم أعرف ولذلك لم أساعد أحداً', 'أعرف الآن وسأساعد'], a: 0 }
    ]
  },
  C1: {
    title: 'اختبار نهاية مستوى C1',
    desc: 'اختبار احترافي: التراكيب المتقدمة، القلب النحوي، الفروق الدقيقة بين الكلمات، والاستماع للنبرة والبنية.',
    minutes: 12, pass: 70, xp: 90, gems: 50,
    questions: [
      { skill: 'grammar', q: 'Scarcely ___ the door when the phone rang.', options: ['I had opened', 'had I opened', 'I opened', 'did I open'], a: 1 },
      { skill: 'grammar', q: 'The proposal is far from ___.', options: ['convince', 'convinced', 'convincing', 'convincingly'], a: 2 },
      { skill: 'grammar', q: 'She would rather ___ stayed at home.', options: ['have', 'had', 'has', 'having'], a: 0 },
      { skill: 'grammar', q: '___ harder, he would not have failed.', options: ['If he studied', 'Had he studied', 'Should he study', 'Were he to study'], a: 1 },
      { skill: 'grammar', q: 'The minister refused to ___ on the rumours.', options: ['comment', 'commence', 'commend', 'command'], a: 0 },
      { skill: 'grammar', q: 'It was not until 1995 ___ the law was changed.', options: ['when', 'that', 'which', 'since'], a: 1 },
      { skill: 'grammar', q: 'He is believed ___ the country last night.', options: ['to leave', 'to have left', 'leaving', 'having left'], a: 1 },
      { skill: 'grammar', q: 'The scheme is designed to ___ the gap between rich and poor.', options: ['bridge', 'breach', 'bracket', 'broach'], a: 0 },
      { skill: 'vocab', q: '"ubiquitous" تعني:', options: ['نادر', 'موجود في كل مكان', 'قديم الطراز', 'سريع الزوال'], a: 1 },
      { skill: 'vocab', q: 'اختر أقرب معنى: The evidence "ran counter to" his theory.', options: ['دعم نظريته', 'تعارض مع نظريته', 'أكد نظريته جزئياً', 'تجاهل نظريته'], a: 1 },
      { skill: 'vocab', q: '"to hedge your bets" تعني:', options: ['أن تراهن بكل ثروتك', 'أن تقلل المخاطرة بتوزيع خياراتك', 'أن تنسحب من اللعبة', 'أن تخاطر بلا حساب'], a: 1 },
      { skill: 'vocab', q: '"meticulous" أقرب معنى لها:', options: ['مهمل', 'دقيق للغاية', 'متهور', 'متكبر'], a: 1 },
      { skill: 'reading', q: 'اقرأ: "While the author’s prose is undeniably elegant, her argument rests on assumptions that are never fully examined." ما النقد الرئيسي الذي يوجهه الكاتب؟', options: ['أسلوب الكاتبة ركيك', 'الكاتبة لا تفحص افتراضاتها بعمق كافٍ', 'الكاتبة تبالغ في شرح الأدلة', 'الموضوع قديم ولا يستحق القراءة'], a: 1 },
      { skill: 'listening', say: 'The committee unanimously endorsed the proposal.', q: 'استمع واختر المعنى الصحيح', options: ['رفضت اللجنة الاقتراح بالإجماع', 'أيدت اللجنة الاقتراح بالإجماع', 'أرجأت اللجنة مناقشة الاقتراح', 'انقسمت اللجنة حول الاقتراح'], a: 1 },
      { skill: 'listening', say: 'Little did she suspect what lay ahead.', q: 'استمع واختر المعنى الصحيح', options: ['كانت تتوقع ما سيحدث', 'لم تكن تتخيل أبداً ما كان ينتظرها', 'شكّت في نوايا من حولها', 'توقعت الأسوأ'], a: 1 }
    ]
  }
};
