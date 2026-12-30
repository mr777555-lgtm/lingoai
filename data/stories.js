/* LingoAI graded short stories — 3 per CEFR level (A1 → C1) */
window.STORIES = [
  /* ================= A1 ================= */
  {
    id: 'a1-first-day', level: 'A1', icon: '🏫',
    title: 'My First Day', titleAr: 'أول يوم ليا',
    minutes: 2, desc: 'سارة بتحكي عن أول يوم ليها في مدرسة جديدة، عن مدرّستها وصاحبتها الجديدة.',
    lines: [
      { en: 'My name is Sara. I am ten years old.', ar: 'اسمي سارة. عندي عشر سنين.' },
      { en: 'Today is my first day at a new school.', ar: 'النهارده أول يوم ليا في مدرسة جديدة.' },
      { en: 'My mother makes breakfast. I eat bread and drink milk.', ar: 'ماما بتجهّز الفطار. بآكل عيش وبشرب لبن.' },
      { en: 'I wear a blue dress and black shoes.', ar: 'بلبس فستان أزرق وجزم سودا.' },
      { en: 'At school, I meet my teacher, Miss Mona.', ar: 'في المدرسة بأقابل مدرّستي، مس مونا.' },
      { en: 'She is kind and she smiles a lot.', ar: 'هي طيبة وبتضحك كتير.' },
      { en: 'I sit next to a girl. Her name is Nour.', ar: 'بقعد جنب بنت. اسمها نور.' },
      { en: 'We draw pictures and sing a song.', ar: 'بنرسم صور وبنغني أغنية.' },
      { en: 'I am a little shy, but I am happy.', ar: 'أنا خجولة شوية، بس أنا مبسوطة.' },
      { en: 'At the end of the day, I say, “See you tomorrow!”', ar: 'في آخر اليوم بقول: «أشوفكم بكرة!»' }
    ],
    vocab: [
      { en: 'school', ar: 'مدرسة' }, { en: 'teacher', ar: 'مدرّس / أستاذ' }, { en: 'kind', ar: 'طيب / لطيف' },
      { en: 'shy', ar: 'خجول' }, { en: 'draw', ar: 'يرسم' }, { en: 'next to', ar: 'بجانب' }
    ],
    questions: [
      { q: 'أين ذهبت سارة اليوم؟', options: ['إلى المدرسة الجديدة', 'إلى المستشفى', 'إلى السوق', 'إلى المطار'], a: 0 },
      { q: 'ماذا فعلت سارة ونور معاً؟', options: ['لعبتا كرة القدم', 'رسمتا صوراً وغنّتا أغنية', 'طبختا العشاء', 'قرأتا كتاباً طويلاً'], a: 1 },
      { q: 'كيف شعرت سارة في نهاية اليوم؟', options: ['غاضبة جداً', 'خائفة من المدرسة', 'خجولة قليلاً لكنها سعيدة', 'متعبة جداً'], a: 2 }
    ]
  },
  {
    id: 'a1-market', level: 'A1', icon: '🛒',
    title: 'At the Market', titleAr: 'في السوق',
    minutes: 2, desc: 'عمر ووالده في رحلة تسوّق صغيرة: فاكهة طازجة، وعربية لعبة غالية أوي!',
    lines: [
      { en: 'It is Friday morning. Omar and his father go to the market.', ar: 'النهارده صباح الجمعة. عمر ووالده بيروحوا السوق.' },
      { en: 'The market is big and very busy.', ar: 'السوق كبير ومزدحم جداً.' },
      { en: 'They see fresh fruit: apples, bananas, and oranges.', ar: 'بيشوفوا فاكهة طازجة: تفاح وموز وبرتقال.' },
      { en: 'Omar’s father asks, “How much are the apples?”', ar: 'والد عمر بيسأل: «التفاح بكام؟»' },
      { en: 'The man says, “Ten pounds, please.”', ar: 'الراجل بيقول: «عشرة جنيهات، لو سمحت.»' },
      { en: 'They buy one kilo of apples and some bananas.', ar: 'بيشتروا كيلو تفاح وشوية موز.' },
      { en: 'Omar wants a toy car, but it is too expensive.', ar: 'عمر عايز عربية لعبة، بس هي غالية أوي.' },
      { en: 'His father says, “Maybe next time.”', ar: 'والده بيقول: «يمكن المرة الجاية.»' },
      { en: 'Omar is sad, but he likes the apples.', ar: 'عمر زعلان، بس هو بيحب التفاح.' },
      { en: 'At home, they make a fruit salad for the family.', ar: 'في البيت بيعملوا سلطة فاكهة للعيلة.' }
    ],
    vocab: [
      { en: 'market', ar: 'سوق' }, { en: 'busy', ar: 'مزدحم' }, { en: 'fresh', ar: 'طازج' },
      { en: 'fruit', ar: 'فاكهة' }, { en: 'expensive', ar: 'غالي الثمن' }, { en: 'buy', ar: 'يشتري' }
    ],
    questions: [
      { q: 'متى ذهب عمر ووالده إلى السوق؟', options: ['صباح الجمعة', 'مساء السبت', 'صباح الأحد', 'ظهر الخميس'], a: 0 },
      { q: 'ماذا اشتروا من السوق؟', options: ['كيلو تفاح وشوية موز', 'عربية لعبة', 'خضروات وسمك', 'عصير ولبن'], a: 0 },
      { q: 'لماذا لم يشترِ عمر عربية اللعبة؟', options: ['لأنها لم تعجبه', 'لأنها كانت غالية جداً', 'لأن السوق كان مغلقاً', 'لأن والده اشترى واحدة له'], a: 1 },
      { q: 'ماذا صنعوا في البيت؟', options: ['سلطة فاكهة للعيلة', 'كيك بالشوكولاتة', 'شاي بالنعناع', 'عصير برتقال'], a: 0 }
    ]
  },
  {
    id: 'a1-rainy-day', level: 'A1', icon: '🌧️',
    title: 'A Rainy Day', titleAr: 'يوم مطير',
    minutes: 2, desc: 'المطر خلّى ليلى وأخوها آدم يقعدوا في البيت… بس آخر اليوم فيه مفاجأة جميلة.',
    lines: [
      { en: 'It is Sunday. The sky is grey and it is raining.', ar: 'النهارده الأحد. السما رمادي والدنيا بتمطر.' },
      { en: 'Layla cannot go to the park.', ar: 'ليلى مش قادرة تروح الحديقة.' },
      { en: 'She stays at home with her little brother, Adam.', ar: 'بتقعد في البيت مع أخوها الصغير، آدم.' },
      { en: 'They play a board game in the living room.', ar: 'بيلعبوا لعبة طاولة في الصالة.' },
      { en: 'Then Layla makes hot chocolate for both of them.', ar: 'بعدين ليلى بتعمل شوكولاتة ساخنة للاتنين.' },
      { en: 'Adam reads a story about a brave cat.', ar: 'آدم بيقرأ قصة عن قطة شجاعة.' },
      { en: 'In the evening, the rain stops.', ar: 'في المسا، المطر بيقف.' },
      { en: 'Layla looks out of the window. She sees a rainbow!', ar: 'ليلى بتبص من الشباك. بتشوف قوس قزح!' },
      { en: 'She smiles and says, “Tomorrow we can go to the park.”', ar: 'بتبتسم وبتقول: «بكرة نقدر نروح الحديقة.»' }
    ],
    vocab: [
      { en: 'rain', ar: 'مطر / تمطر' }, { en: 'grey', ar: 'رمادي' }, { en: 'board game', ar: 'لعبة طاولة' },
      { en: 'hot chocolate', ar: 'شوكولاتة ساخنة' }, { en: 'brave', ar: 'شجاع' }, { en: 'rainbow', ar: 'قوس قزح' }
    ],
    questions: [
      { q: 'لماذا لم تستطع ليلى الذهاب إلى الحديقة؟', options: ['لأنها كانت مريضة', 'لأن الجو كان ممطراً', 'لأن أخاها كان نائماً', 'لأن الحديقة كانت مغلقة'], a: 1 },
      { q: 'ماذا شربت ليلى وآدم؟', options: ['عصيراً بارداً', 'شوكولاتة ساخنة', 'شاياً', 'لبناً'], a: 1 },
      { q: 'ماذا رأت ليلى من الشباك في المساء؟', options: ['نجوماً', 'قوس قزح', 'ثلجاً', 'طائرة'], a: 1 }
    ]
  },

  /* ================= A2 ================= */
  {
    id: 'a2-train-trip', level: 'A2', icon: '🚆',
    title: 'A Trip by Train', titleAr: 'رحلة بالقطر',
    minutes: 3, desc: 'رحلة بالقطر لإسكندرية لزيارة الجدة: تذكرة، صديق غريب، وسمك وأرز على البحر.',
    lines: [
      { en: 'Last Friday, I visited my grandmother in Alexandria.', ar: 'الجمعة اللي فاتت، زرت جدتي في إسكندرية.' },
      { en: 'I went by train because the journey is faster than the bus.', ar: 'رحت بالقطر لأن الرحلة أسرع من الأتوبيس.' },
      { en: 'I bought my ticket at the station and waited on the platform.', ar: 'اشتريت تذكرتي في المحطة واستنيت على الرصيف.' },
      { en: 'The train arrived at nine o’clock, and I found a seat by the window.', ar: 'القطر وصل الساعة تسعة، ولقيت مكان جنب الشباك.' },
      { en: 'I listened to music and watched the green fields outside.', ar: 'سمعت موسيقى واتفرجت على الحقول الخضرا بره.' },
      { en: 'An old man sat next to me. We talked about football and his family.', ar: 'راجل كبير قعد جنبي. اتكلمنا عن الكورة وعن عيلته.' },
      { en: 'He gave me some sweets and told me a funny story.', ar: 'اداني شوية حلاوة وحكالي موقف مضحك.' },
      { en: 'When I arrived in Alexandria, my grandmother was waiting for me.', ar: 'لما وصلت إسكندرية، كانت جدتي مستنياني.' },
      { en: 'She cooked my favourite meal: fish and rice.', ar: 'طبخت أكلتي المفضلة: سمك وأرز.' },
      { en: 'We drank tea on the balcony and watched the sea.', ar: 'شربنا شاي على الشرفة واتفرجنا على البحر.' },
      { en: 'I felt happy and relaxed. I want to visit her again next month.', ar: 'حسّيت إني مبسوط ومرتاح. عايز أزورها تاني الشهر الجاي.' }
    ],
    vocab: [
      { en: 'journey', ar: 'رحلة / سفر' }, { en: 'ticket', ar: 'تذكرة' }, { en: 'platform', ar: 'رصيف المحطة' },
      { en: 'arrive', ar: 'يصل' }, { en: 'field', ar: 'حقل' }, { en: 'balcony', ar: 'شرفة / بلكونة' },
      { en: 'relaxed', ar: 'مرتاح / مسترخٍ' }
    ],
    questions: [
      { q: 'كيف سافر الراوي إلى الإسكندرية؟', options: ['بالقطار', 'بالحافلة', 'بالسيارة', 'بالطائرة'], a: 0 },
      { q: 'ماذا فعل أثناء الرحلة؟', options: ['قرأ كتاباً فقط', 'استمع إلى الموسيقى وشاهد الحقول', 'نام طوال الطريق', 'لعب على الهاتف'], a: 1 },
      { q: 'ماذا أكل مع جدته؟', options: ['دجاجاً وأرزاً', 'سمكاً وأرزاً', 'ملوخية وعيشاً', 'فطيراً وعسلاً'], a: 1 },
      { q: 'أين شربا الشاي؟', options: ['في المطبخ', 'على الشرفة', 'في المقهى', 'في محطة القطار'], a: 1 }
    ]
  },
  {
    id: 'a2-new-neighbour', level: 'A2', icon: '📦',
    title: 'A New Neighbour', titleAr: 'جار جديد',
    minutes: 3, desc: 'عيلة جديدة انتقلت للشقة اللي جنبهم — وصداقة بدأت بكعكة ووجبة عشاء.',
    lines: [
      { en: 'On Monday, a family moved into the flat next to ours.', ar: 'يوم الاتنين، عيلة انتقلت للشقة اللي جنب شقتنا.' },
      { en: 'There are four people in the family: Mr. and Mrs. Ali, and their two children.', ar: 'العيلة فيها أربع أفراد: الأستاذ علي ومراته، وولادهم الاتنين.' },
      { en: 'Mr. Ali is a doctor at the city hospital. He works long hours.', ar: 'الأستاذ علي دكتور في مستشفى المدينة. بيشتغل ساعات طويلة.' },
      { en: 'His wife, Huda, teaches English at a language school.', ar: 'مراته هدى بتدرّس إنجليزي في مدرسة لغات.' },
      { en: 'Their son, Tarek, is fifteen, and their daughter, Salma, is twelve.', ar: 'ابنهم طارق عنده خمسة عشر سنة، وبنتهم سلمى عندها اتناشر سنة.' },
      { en: 'Yesterday, my mother baked a cake and we took it to them.', ar: 'امبارح، ماما عملت كيكة وودّيناها ليهم.' },
      { en: 'They said, “Please come for dinner on Thursday.”', ar: 'قالوا: «تعالوا اتعشوا عندنا يوم الخميس.»' },
      { en: 'Tarek and I both support the same team, so we became friends quickly.', ar: 'طارق وأنا بنشجّع نفس الفريق، فبقينا أصحاب بسرعة.' },
      { en: 'Salma showed me her drawings. She is very talented.', ar: 'سلمى ورّتني رسوماتها. هي موهوبة جداً.' },
      { en: 'Now, we help each other every day, and our building feels like a big family.', ar: 'دلوقتي بنساعد بعض كل يوم، وعمارتنا بقت حاسّة إنها عيلة كبيرة.' }
    ],
    vocab: [
      { en: 'neighbour', ar: 'جار' }, { en: 'move into', ar: 'ينتقل إلى' }, { en: 'flat', ar: 'شقة' },
      { en: 'hospital', ar: 'مستشفى' }, { en: 'invite', ar: 'يدعو' }, { en: 'talented', ar: 'موهوب' },
      { en: 'building', ar: 'عمارة / مبنى' }
    ],
    questions: [
      { q: 'ماذا تعمل السيدة هدى؟', options: ['طبيبة في المستشفى', 'مدرّسة لغة إنجليزية', 'مهندسة', 'ربة منزل'], a: 1 },
      { q: 'ماذا أخذت عائلة الراوي إلى الجيران؟', options: ['كعكة', 'شاياً', 'فاكهة', 'حلوى'], a: 0 },
      { q: 'لماذا أصبح طارق والراوي صديقين بسرعة؟', options: ['لأنهما في نفس الفصل', 'لأنهما يشجّعان نفس الفريق', 'لأنهما يسكنان في نفس الشقة', 'لأن طارق يلعب كرة القدم'], a: 1 },
      { q: 'ما معنى الجملة الأخيرة في القصة تقريباً؟', options: ['العمارة أصبحت مثل عائلة كبيرة', 'العمارة أصبحت مزدحمة جداً', 'العمارة أصبحت قديمة', 'العمارة أصبحت هادئة جداً'], a: 0 }
    ]
  },
  {
    id: 'a2-healthy-habits', level: 'A2', icon: '🥗',
    title: 'Small Habits, Big Health', titleAr: 'عادات صغيرة، صحة كبيرة',
    minutes: 3, desc: 'نصيحة عملية: عادات بسيطة كل يوم تخليك أنشط وأسعد — ابدأ بواحدة بس.',
    lines: [
      { en: 'Do you want to feel better every day? Start with small habits.', ar: 'عايز تحس إنك أحسن كل يوم؟ ابدأ بعادات صغيرة.' },
      { en: 'First, drink enough water. Try to drink six to eight glasses a day.', ar: 'أولاً، اشرب مية كفاية. حاول تشرب من ستة لتمانية كبايات في اليوم.' },
      { en: 'Second, eat more vegetables and fruit, and less sugar.', ar: 'ثانياً، كُل خضروات وفاكهة أكتر، وسكر أقل.' },
      { en: 'Third, walk for thirty minutes every day. You can walk to work or to the shop.', ar: 'ثالثاً، امشِ تلاتين دقيقة كل يوم. تقدر تمشي للشغل أو للسوق.' },
      { en: 'Fourth, sleep for seven or eight hours a night. Put your phone away before bed.', ar: 'رابعاً، نام سبع أو تمن ساعات في الليل. بعّد الموبايل عنك قبل النوم.' },
      { en: 'It is also important to take breaks from your computer.', ar: 'كمان من المهم تاخد استراحات من الكمبيوتر.' },
      { en: 'Stand up, stretch your body, and look out of the window for a minute.', ar: 'قوم، مدّ جسمك، وبص من الشباك لمدة دقيقة.' },
      { en: 'Finally, spend time with people you like. Talking and laughing reduce stress.', ar: 'وأخيراً، اقضي وقت مع ناس بتحبهم. الكلام والضحك بيقللوا التوتر.' },
      { en: 'You do not need to change everything in one day. Choose one habit this week.', ar: 'مش لازم تغيّر كل حاجة في يوم واحد. اختار عادة واحدة الأسبوع ده.' },
      { en: 'When it becomes easy, add another one. Your body will thank you.', ar: 'لما تبقى سهلة، ضيف واحدة تانية. جسمك هيشكرك.' }
    ],
    vocab: [
      { en: 'habit', ar: 'عادة' }, { en: 'enough', ar: 'كافٍ' }, { en: 'vegetable', ar: 'خضروات' },
      { en: 'sugar', ar: 'سكر' }, { en: 'break', ar: 'استراحة' }, { en: 'stretch', ar: 'يمدّ / يفرد' },
      { en: 'reduce', ar: 'يقلل' }, { en: 'stress', ar: 'توتر / ضغط' }
    ],
    questions: [
      { q: 'كم كوب ماء ينصح النص بشربه يومياً؟', options: ['من كوبين لثلاثة', 'من ستة إلى ثمانية', 'من عشرة إلى اثني عشر', 'كوب واحد فقط'], a: 1 },
      { q: 'ماذا يجب أن تفعل قبل النوم؟', options: ['تشرب قهوة', 'تبعد هاتفك عنك', 'تأكل حلوى', 'تشاهد التلفاز طويلاً'], a: 1 },
      { q: 'ما فائدة قضاء وقت مع أشخاص تحبهم؟', options: ['يزيد التوتر', 'يقلل التوتر', 'يجعلك جوعان', 'يمنع النوم'], a: 1 },
      { q: 'ما النصيحة الأخيرة في النص؟', options: ['غيّر كل شيء في يوم واحد', 'اختر عادة واحدة هذا الأسبوع ثم أضف أخرى', 'لا تغيّر أي شيء', 'توقف عن المشي'], a: 1 }
    ]
  },

  /* ================= B1 ================= */
  {
    id: 'b1-lost-wallet', level: 'B1', icon: '👛',
    title: 'The Lost Wallet', titleAr: 'المحفظة الضائعة',
    minutes: 4, desc: 'كريم لقى محفظة فيها فلوس كتير. القرار اللي خده في ثانية غيّر يومه ويوم حد تاني.',
    lines: [
      { en: 'It was a cold Tuesday evening when Karim found the wallet.', ar: 'كان مساء ثلاثاء بارد لما كريم لقى المحفظة.' },
      { en: 'He was walking home from the library when he noticed something brown on the ground.', ar: 'كان ماشي من المكتبة للبيت لما لاحظ حاجة بنية على الأرض.' },
      { en: 'He picked it up and opened it. Inside, there was a lot of money, an ID card, and a photo of two children.', ar: 'رفعها وفتحها. جواها كان فيه فلوس كتير، وبطاقة هوية، وصورة لطفلين.' },
      { en: 'Karim thought about keeping the money, but only for a second.', ar: 'كريم فكّر ياخد الفلوس، بس لثانية واحدة بس.' },
      { en: 'He looked at the name on the card: “Ahmed Hassan”.', ar: 'بص على الاسم اللي على البطاقة: «أحمد حسن».' },
      { en: 'There was an address on the card, so he decided to go there.', ar: 'كان فيه عنوان على البطاقة، فقرر يروح هناك.' },
      { en: 'The building was only ten minutes away, but it was raining heavily.', ar: 'العمارة كانت على بعد عشر دقايق بس، بس كانت الدنيا بتمطر بغزارة.' },
      { en: 'When Ahmed opened the door, his eyes went wide with surprise.', ar: 'لما أحمد فتح الباب، عينيه اتفتحوا من المفاجأة.' },
      { en: 'He explained that he had lost his wallet at the bank that afternoon.', ar: 'حكى إنه ضيّع محفظته في البنك بعد الضهر.' },
      { en: 'He tried to give Karim some money, but Karim refused.', ar: 'حاول يدّي كريم شوية فلوس، بس كريم رفض.' },
      { en: 'Instead, Ahmed invited him for tea, and they talked for an hour.', ar: 'بدل كده، أحمد عزموا على شاي، واتكلموا لمدة ساعة.' },
      { en: 'Karim went home wet and tired, but he felt proud of himself.', ar: 'كريم رجع البيت مبلول وتعبان، بس كان حاسس بالفخر بنفسه.' }
    ],
    vocab: [
      { en: 'wallet', ar: 'محفظة' }, { en: 'notice', ar: 'يلاحظ' }, { en: 'ground', ar: 'الأرض' },
      { en: 'ID card', ar: 'بطاقة هوية' }, { en: 'address', ar: 'عنوان' }, { en: 'refuse', ar: 'يرفض' },
      { en: 'proud of', ar: 'فخور بـ' }
    ],
    questions: [
      { q: 'ماذا وجد كريم في الطريق؟', options: ['هاتفاً', 'محفظة', 'حقيبة', 'مفتاحاً'], a: 1 },
      { q: 'ماذا كان داخل المحفظة؟', options: ['مال كثير وبطاقة هوية وصورة طفلين', 'جواز سفر وتذكرة', 'كتباً ودفتراً', 'ساعة ومفاتيح'], a: 0 },
      { q: 'لماذا ذهب كريم إلى العنوان المكتوب؟', options: ['ليعيد المحفظة لصاحبها', 'ليطلب مكافأة', 'ليشتري شيئاً من الحي', 'لأنه كان يسكن هناك'], a: 0 },
      { q: 'ماذا فعل أحمد عندما حاول كريم إعطاءه المال؟', options: ['أخذ المال وشكره', 'رفض كريم المال ودعاه للشاي', 'أعطاه مالاً أكثر', 'اتصل بالشرطة'], a: 1 }
    ]
  },
  {
    id: 'b1-volunteering', level: 'B1', icon: '🤝',
    title: 'A Day as a Volunteer', titleAr: 'يوم كمتطوع',
    minutes: 4, desc: 'تجربة أول يوم تطوّع: توتر في الأول، موقف إنساني في النص، ودرس بيفضل معاه كل أسبوع.',
    lines: [
      { en: 'Have you ever helped at a local charity? Last month, I decided to try it.', ar: 'عمرك ساعدت في عمل خيري محلي؟ الشهر اللي فات قررت أجرّب.' },
      { en: 'I have always wanted to do something useful for my city.', ar: 'دايماً كنت عايز أعمل حاجة مفيدة لمدينتي.' },
      { en: 'On Saturday, I arrived at the community centre at eight o’clock.', ar: 'يوم السبت، وصلت المركز المجتمعي الساعة تمانية.' },
      { en: 'My job was simple: I helped serve breakfast to about sixty people.', ar: 'شغلي كان بسيط: ساعدت أقدّم الفطار لحوالي ستين شخص.' },
      { en: 'Some of them were homeless, and others were elderly people who live alone.', ar: 'بعضهم كانوا من غير مأوى، وناس تانية مسنين عايشين لوحدهم.' },
      { en: 'At first, I felt nervous because I had never worked in a kitchen before.', ar: 'في الأول حسّيت بالتوتر لأني عمري ما اشتغلت في مطبخ قبل كده.' },
      { en: 'However, an old lady called Umm Ali showed me what to do, and soon I was serving tea like a professional.', ar: 'بس ست كبيرة اسمها أم علي ورّتني أعمل إيه، وقريب بقيت أقدّم الشاي زي المحترفين.' },
      { en: 'While we were cleaning, a young man told me his story. He had lost his job, but he had just found a new one.', ar: 'وإحنا بننضّف، شاب حكالي قصته. كان خسر شغله، بس لسه كان لقى شغل جديد.' },
      { en: 'I have learned that small acts of kindness can make a huge difference.', ar: 'اتعلمت إن أفعال اللطف الصغيرة تقدر تعمل فرق كبير.' },
      { en: 'Since that day, I have returned every Saturday. It has become part of my week.', ar: 'من اليوم ده، برجع كل سبت. بقت جزء من أسبوعي.' }
    ],
    vocab: [
      { en: 'charity', ar: 'عمل خيري / جمعية خيرية' }, { en: 'volunteer', ar: 'متطوّع' }, { en: 'serve', ar: 'يقدّم' },
      { en: 'homeless', ar: 'بلا مأوى' }, { en: 'elderly', ar: 'مسنّ' }, { en: 'kindness', ar: 'لطف / إحسان' },
      { en: 'make a difference', ar: 'يُحدث فرقاً' }
    ],
    questions: [
      { q: 'أين عمل الراوي يوم السبت؟', options: ['في مطعم فاخر', 'في مركز مجتمعي', 'في مستشفى', 'في مكتبة'], a: 1 },
      { q: 'ماذا كان يعمل الراوي؟', options: ['يوزّع الملابس', 'يساعد في تقديم الفطار', 'ينظف الشوارع', 'يعلّم الأطفال'], a: 1 },
      { q: 'لماذا شعر بالتوتر في البداية؟', options: ['لأنه لم يعمل في مطبخ من قبل', 'لأن الناس كانوا غاضبين', 'لأنه كان متأخراً', 'لأن الطعام كان قليلاً'], a: 0 },
      { q: 'ما الدرس الذي تعلّمه الراوي؟', options: ['الأعمال الصغيرة الطيبة تحدث فرقاً كبيراً', 'المال أهم شيء', 'العمل التطوعي ممل', 'الأفضل أن يبقى في البيت'], a: 0 }
    ]
  },
  {
    id: 'b1-digital-detox', level: 'B1', icon: '📵',
    title: 'A Weekend Without My Phone', titleAr: 'ويكند بدون موبايلي',
    minutes: 4, desc: 'تجربة حقيقية: إيه اللي بيحصل لما تقفل موبايلك 48 ساعة؟',
    lines: [
      { en: 'Last weekend, I tried something unusual: I turned off my phone for two days.', ar: 'الويكند اللي فات، جرّبت حاجة غير معتادة: قفلت موبايلي لمدة يومين.' },
      { en: 'At first, I did not know what to do with my hands.', ar: 'في الأول، مكنتش عارف أعمل إيه بإيدي.' },
      { en: 'Every few minutes, I wanted to check my messages, but I could not.', ar: 'كل كام دقيقة كنت عايز أبص على الرسايل، بس مكنش ينفع.' },
      { en: 'So I went for a long walk in the park instead.', ar: 'فبدل كده رحت مشيت مشوار طويل في الحديقة.' },
      { en: 'I noticed the trees, the birds, and the sound of the wind.', ar: 'لاحظت الشجر، والعصافير، وصوت الهوا.' },
      { en: 'On Saturday evening, I met my friends face to face. We played cards and laughed until midnight.', ar: 'مساء السبت، قابلت صحابي وجهاً لوجه. لعبنا كوتشينة وضحكنا لحد نص الليل.' },
      { en: 'On Sunday, I finished a book that I had started three months ago.', ar: 'يوم الأحد، خلّصت كتاب كنت بدأته من تلات شهور.' },
      { en: 'By the end of the weekend, I felt calmer and more focused.', ar: 'في آخر الويكند، حسّيت إني أهدى وأكتر تركيز.' },
      { en: 'Of course, I missed some messages, and I spent Monday morning replying to them.', ar: 'طبعاً فوّتت شوية رسايل، وقضيت صباح الاتنين أرد عليها.' },
      { en: 'However, I have decided to switch off my phone every Sunday from now on.', ar: 'بس قررت أطفي موبايلي كل أحد من دلوقتي ورايح.' }
    ],
    vocab: [
      { en: 'unusual', ar: 'غير معتاد' }, { en: 'switch off', ar: 'يُطفئ' }, { en: 'face to face', ar: 'وجهاً لوجه' },
      { en: 'calm', ar: 'هادئ' }, { en: 'focused', ar: 'مُركّز' }, { en: 'reply', ar: 'يردّ' },
      { en: 'from now on', ar: 'من الآن فصاعداً' }
    ],
    questions: [
      { q: 'ماذا قرر الراوي أن يفعل في نهاية الأسبوع؟', options: ['يسافر إلى مكان بعيد', 'يطفئ هاتفه ليومين', 'يشتري هاتفاً جديداً', 'يمسح كل حساباته'], a: 1 },
      { q: 'ماذا فعل بدلاً من النظر إلى الهاتف؟', options: ['نام طوال اليوم', 'ذهب في نزهة طويلة في الحديقة', 'لعب ألعاب فيديو', 'شاهد أفلاماً'], a: 1 },
      { q: 'ماذا أنهى يوم الأحد؟', options: ['كتاباً بدأه قبل ثلاثة أشهر', 'مشروع عمل', 'فيلمًا طويلاً', 'مكالمة مع مديره'], a: 0 },
      { q: 'ما القرار الذي اتخذه من الآن فصاعداً؟', options: ['إطفاء الهاتف كل يوم', 'إطفاء الهاتف كل أحد', 'بيع الهاتف', 'عدم الرد على الرسائل أبداً'], a: 1 }
    ]
  },

  /* ================= B2 ================= */
  {
    id: 'b2-bridge', level: 'B2', icon: '🌉',
    title: 'The Bridge That Connected Two Villages', titleAr: 'الكوبري اللي وصّل قرية بقرية',
    minutes: 5, desc: 'مهندسة شابة رجعت بلدها وحوّلت رفض المجلس المحلي لمشروع شعبي كامل.',
    lines: [
      { en: 'For many years, the river separated the two villages of Nour and Salam.', ar: 'لسنين طويلة، كان النهر بيفصل بين قريتي نور وسلام.' },
      { en: 'The only way to cross was a narrow wooden bridge, which was often damaged by heavy rain.', ar: 'الطريق الوحيد للعبور كان كوبري خشبي ضيّق، وكان بيتضرر كتير بسبب الأمطار الغزيرة.' },
      { en: 'Every morning, children from Nour had to walk five kilometres to reach their school in Salam.', ar: 'كل صباح، كان أطفال نور لازم يمشوا خمسة كيلومتر عشان يوصلوا مدرستهم في سلام.' },
      { en: 'In 2019, a young engineer named Hana returned to her hometown after studying abroad.', ar: 'في 2019، مهندسة شابة اسمها هناء رجعت بلدها بعد ما درست في الخارج.' },
      { en: 'She proposed a plan for a new steel bridge, but the local council said there was no money.', ar: 'اقترحت خطة لكوبري حديد جديد، بس المجلس المحلي قال مفيش فلوس.' },
      { en: 'Instead of giving up, Hana started an online campaign and raised funds from small donations.', ar: 'بدل ما تستسلم، هناء بدأت حملة أونلاين وجمعت تبرعات صغيرة.' },
      { en: 'Hundreds of people, including students and farmers, joined her team.', ar: 'مئات الناس، منهم طلبة ومزارعين، انضموا لفريقها.' },
      { en: 'The bridge was completed in just eight months, and it was opened by the mayor on a sunny morning.', ar: 'الكوبري خلص في تمن شهور بس، وافتتحه رئيس البلدية في صباح مشمس.' },
      { en: 'Now, the journey takes five minutes, and ambulances can reach both villages at any time.', ar: 'دلوقتي الرحلة بقت خمس دقايق، والإسعاف يقدر يوصل للقريتين في أي وقت.' },
      { en: 'Hana has always believed that change does not wait for permission; it is built by people who care.', ar: 'هناء دايماً مؤمنة إن التغيير مش مستني إذن؛ التغيير بيبنيه ناس بتهتم.' }
    ],
    vocab: [
      { en: 'separate', ar: 'يفصل بين' }, { en: 'narrow', ar: 'ضيّق' }, { en: 'damaged', ar: 'متضرر / تالف' },
      { en: 'engineer', ar: 'مهندس' }, { en: 'propose', ar: 'يقترح' }, { en: 'campaign', ar: 'حملة' },
      { en: 'donation', ar: 'تبرع' }, { en: 'permission', ar: 'إذن' }
    ],
    questions: [
      { q: 'ما المشكلة الرئيسية التي واجهت القريتين لسنوات؟', options: ['عدم وجود مدرسة', 'وجود نهر يفصل بينهما وجسر خشبي قديم يتضرر كثيراً', 'نقص الكهرباء', 'ارتفاع أسعار الطعام'], a: 1 },
      { q: 'ماذا فعلت هناء بعد أن رفض المجلس المحلي تمويل المشروع؟', options: ['استسلمت وسافرت', 'أطلقت حملة إلكترونية وجمعت تبرعات صغيرة', 'اقترضت المال من البنك', 'باعت منزلها'], a: 1 },
      { q: 'من ساعد هناء في بناء الجسر؟', options: ['شركة أجنبية فقط', 'مئات الناس من الطلاب والمزارعين', 'الجيش', 'المجلس المحلي فقط'], a: 1 },
      { q: 'ما الفكرة الأساسية التي تؤمن بها هناء؟', options: ['التغيير يحتاج انتظار المسؤولين', 'التغيير يصنعه أشخاص يهتمون ولا ينتظرون الإذن', 'المال وحده يحل كل المشاكل', 'العمل الفردي أفضل من العمل الجماعي'], a: 1 }
    ]
  },
  {
    id: 'b2-remote-work', level: 'B2', icon: '💻',
    title: 'The Rise of Remote Work', titleAr: 'صعود العمل عن بُعد',
    minutes: 5, desc: 'نص تحليلي متوازن: مزايا العمل من البيت، عيوبه، وليه المستقبل غالباً "هجين".',
    lines: [
      { en: 'Not long ago, most employees were expected to travel to an office every morning.', ar: 'من وقت قريب، كان معظم الموظفين متوقع منهم يروحوا مكتب كل صباح.' },
      { en: 'Then, in 2020, millions of people suddenly found themselves working from their kitchens and bedrooms.', ar: 'وبعدين، في 2020، ملايين الناس لقوا نفسهم فجأة بيشتغلوا من مطابخهم وأوضهم.' },
      { en: 'At first, many companies worried that productivity would fall.', ar: 'في الأول، شركات كتير قلقت إن الإنتاجية هتقل.' },
      { en: 'However, several studies have shown that remote workers are often just as productive, if not more.', ar: 'بس دراسات كتير أظهرت إن اللي بيشتغلوا عن بُعد غالباً بنفس الإنتاجية، إن مكنش أكتر.' },
      { en: 'Employees say they save time and money on commuting and enjoy greater flexibility.', ar: 'الموظفين بيقولوا إنهم بيوفروا وقت وفلوس التنقل وبيستمتعوا بمرونة أكبر.' },
      { en: 'On the other hand, remote work can be lonely, and some people find it hard to switch off at the end of the day.', ar: 'من ناحية تانية، العمل عن بُعد ممكن يكون وحيد، وناس بيلاقوا صعوبة يقفلوا دماغهم في آخر اليوم.' },
      { en: 'As a result, many companies have chosen a hybrid model, where staff work from home two or three days a week.', ar: 'نتيجة لكده، شركات كتير اختارت نموذج هجين، الموظفين فيه بيشتغلوا من البيت يومين أو تلاتة في الأسبوع.' },
      { en: 'This approach allows teams to meet in person while still offering flexibility.', ar: 'الأسلوب ده بيسمح للفرق تقابل بعضها وجهاً لوجه وفي نفس الوقت توفّر المرونة.' },
      { en: 'Experts agree that the future of work will depend less on where people are and more on what they achieve.', ar: 'الخبراء متفقين إن مستقبل الشغل هيعتمد أقل على مكان الناس وأكتر على اللي بيحققوه.' }
    ],
    vocab: [
      { en: 'employee', ar: 'موظف' }, { en: 'productivity', ar: 'إنتاجية' }, { en: 'commute', ar: 'التنقل للعمل' },
      { en: 'flexibility', ar: 'مرونة' }, { en: 'lonely', ar: 'وحيد / معزول' }, { en: 'hybrid', ar: 'هجين' },
      { en: 'approach', ar: 'نهج / أسلوب' }, { en: 'achieve', ar: 'يُنجز / يحقق' }
    ],
    questions: [
      { q: 'ماذا تخوّفت الشركات في البداية من العمل عن بُعد؟', options: ['أن ترتفع تكاليف المكاتب', 'أن تنخفض الإنتاجية', 'أن يترك الموظفون العمل', 'أن تتأخر التكنولوجيا'], a: 1 },
      { q: 'ما الميزة التي ذكرها الموظفون للعمل عن بُعد؟', options: ['توفير وقت ومال التنقل ومرونة أكبر', 'زيادة الرواتب', 'ساعات عمل أقل', 'ترقيات أسرع'], a: 0 },
      { q: 'ما العيب الذي قد يسببه العمل عن بُعد؟', options: ['ارتفاع الضرائب', 'الشعور بالوحدة وصعوبة التوقف عن العمل', 'ضعف الإنترنت', 'قلة الاجتماعات'], a: 1 },
      { q: 'ما النموذج الذي اختارته شركات كثيرة؟', options: ['العمل من المكتب كل يوم', 'نموذج هجين: بعض الأيام من البيت وبعضها من المكتب', 'العمل ليلاً فقط', 'إلغاء الاجتماعات نهائياً'], a: 1 }
    ]
  },
  {
    id: 'b2-elephant-memory', level: 'B2', icon: '🐘',
    title: 'Do Elephants Ever Forget?', titleAr: 'هل تنسى الفيلة أبداً؟',
    minutes: 5, desc: 'مقال مبسّط عن العلم: إيه الحقيقة ورا مقولة "الفيل لا ينسى"؟',
    lines: [
      { en: 'People often say that an elephant never forgets, but is there any truth in this saying?', ar: 'الناس كتير بتقول إن الفيل عمره ما ينسى، بس هل فيه حقيقة ورا المقولة دي؟' },
      { en: 'Scientists who have studied elephants believe that the answer is largely yes.', ar: 'العلماء اللي درسوا الفيلة شايفين إن الإجابة في مجملها أيوه.' },
      { en: 'Elephants have one of the largest brains of any land animal, and a part of it, called the hippocampus, is especially well developed.', ar: 'الفيلة عندها واحد من أكبر المخاخ في الحيوانات البرية، وجزء منه اسمه الحُصين متطور بشكل خاص.' },
      { en: 'In one famous experiment, two herds of elephants were observed in different parts of Africa.', ar: 'في تجربة شهيرة، اتراقب قطيعين من الفيلة في مناطق مختلفة من أفريقيا.' },
      { en: 'Researchers played recordings of a male voice. One group heard the voice of a friend, while the other heard the voice of a person who had hurt them years earlier.', ar: 'الباحثين شغّلوا تسجيلات لصوت راجل. مجموعة سمعت صوت صاحب، والمجموعة التانية سمعت صوت شخص كان أذاهم من سنين.' },
      { en: 'The second group reacted with fear and moved away together, even though they had not seen the man for a long time.', ar: 'المجموعة التانية تفاعلت بخوف واتحركوا بعيد مع بعض، رغم إنهم ماشافوش الراجل من وقت طويل.' },
      { en: 'Elephants also remember other elephants. When old friends meet after years apart, they greet each other with excitement.', ar: 'الفيلة كمان بتفتكر فيلة تانية. لما أصحاب قدام يتقابلوا بعد سنين فراق، بيسلموا على بعض بحماس.' },
      { en: 'This impressive memory helps them survive: they can remember the location of water holes during long droughts.', ar: 'الذاكرة المبهرة دي بتساعدهم ينجوا: بيقدروا يفتكروا مكان بِرك المية وقت الجفاف الطويل.' },
      { en: 'So, while no animal has a perfect memory, the saying about elephants is surprisingly accurate.', ar: 'فمع إن مفيش حيوان ذاكرته مثالية، المقولة عن الفيلة دقيقة بشكل مفاجئ.' }
    ],
    vocab: [
      { en: 'truth', ar: 'حقيقة' }, { en: 'saying', ar: 'مقولة' }, { en: 'land animal', ar: 'حيوان بري' },
      { en: 'observe', ar: 'يراقب' }, { en: 'recording', ar: 'تسجيل' }, { en: 'react', ar: 'يتفاعل' },
      { en: 'survive', ar: 'ينجو / يبقى' }, { en: 'drought', ar: 'جفاف / قحط' }, { en: 'accurate', ar: 'دقيق / صحيح' }
    ],
    questions: [
      { q: 'ماذا يقول العلماء عن مقولة "الفيل لا ينسى"؟', options: ['أنها صحيحة إلى حد كبير', 'أنها خرافة تماماً', 'أنها تنطبق على الفيلة الآسيوية فقط', 'أنها لم تُدرس بعد'], a: 0 },
      { q: 'ماذا فعلت المجموعة الثانية من الفيلة حين سمعت صوت الرجل؟', options: ['اقتربت منه بفضول', 'تفاعلت بخوف وابتعدت معاً', 'لم تُبالِ بالصوت', 'هاجمت مصدر الصوت'], a: 1 },
      { q: 'كيف تساعد الذاكرة القوية الفيلة على البقاء؟', options: ['بتذكّر أماكن الماء وقت الجفاف', 'بتذكّر أعدائها فقط', 'بتذكّر طرق الهجرة فقط', 'بتذكّر أصوات البشر'], a: 0 },
      { q: 'ما الخلاصة التي وصل إليها الكاتب؟', options: ['لا يوجد حيوان بذاكرة مثالية، لكن المقولة عن الفيلة دقيقة بشكل مثير للدهشة', 'الفيلة أذكى من البشر', 'المقولة خطأ تماماً', 'الذاكرة لا علاقة لها بالبقاء'], a: 0 }
    ]
  },

  /* ================= C1 ================= */
  {
    id: 'c1-attention-economy', level: 'C1', icon: '🧠',
    title: 'The Attention Economy', titleAr: 'اقتصاد الانتباه',
    minutes: 6, desc: 'مقال نقدي متوازن عن سوق الانتباه: إزاي التطبيقات بتصمم عشان تسرق وقتك — وإزاي تستعيد السيطرة.',
    lines: [
      { en: 'In the modern digital landscape, attention has become one of the most valuable commodities in the world.', ar: 'في المشهد الرقمي الحديث، الانتباه بقى واحد من أغلى السلع في العالم.' },
      { en: 'Technology companies invest billions in designing platforms that keep users scrolling for as long as possible.', ar: 'شركات التكنولوجيا بتستثمر مليارات في تصميم منصات بتخلّي المستخدمين يفضلوا يتصفحوا لأطول وقت ممكن.' },
      { en: 'Every notification, “like”, and short video is carefully calibrated to trigger a small release of dopamine in the brain.', ar: 'كل إشعار و«لايك» وفيديو قصير معمولين بحساب دقيق عشان يحفّزوا إفراز كمية صغيرة من الدوبامين في المخ.' },
      { en: 'While these mechanisms are not inherently evil, they are undeniably powerful.', ar: 'رغم إن الميكانيزمات دي مش شريرة بطبيعتها، إلا إنها قوية بشكل لا يمكن إنكاره.' },
      { en: 'Critics argue that, when left unchecked, they undermine our capacity for deep thought and meaningful conversation.', ar: 'المنتقدين شايفين إنها لما تسيب من غير رقابة، بتقوّض قدرتنا على التفكير العميق والحوار الهادف.' },
      { en: 'Studies suggest that the average person checks their phone within minutes of waking up, often before getting out of bed.', ar: 'الدراسات بتشير إن الشخص العادي بيبص على تليفونه في خلال دقايق من ما يصحى، غالباً قبل ما يقوم من السرير.' },
      { en: 'This habit fragments our attention, making it increasingly difficult to concentrate on demanding tasks.', ar: 'العادة دي بتفتّت انتباهنا، وبتخلّي التركيز على المهام الصعبة أصعب وأصعب.' },
      { en: 'Defenders of the industry, however, point out that the same platforms have created opportunities for small businesses, activists, and learners worldwide.', ar: 'بس المدافعين عن الصناعة بيشيروا إن نفس المنصات خلقت فرص لصغار التجار والنشطاء والمتعلمين في كل العالم.' },
      { en: 'The challenge, therefore, is not to reject technology altogether, but to reclaim control over how and when we engage with it.', ar: 'يبقى التحدي مش إننا نرفض التكنولوجيا بالكامل، لكن إننا نستعيد السيطرة على إزاي وإمتى بنتعامل معاها.' },
      { en: 'Setting intentional boundaries—such as phone-free dinners or designated hours offline—may be one of the wisest investments we can make in our own wellbeing.', ar: 'وضع حدود متعمّدة — زي عشاء من غير موبايل أو ساعات محددة أوفلاين — ممكن يكون واحد من أحكم الاستثمارات في صحتنا النفسية.' }
    ],
    vocab: [
      { en: 'commodity', ar: 'سلعة' }, { en: 'invest', ar: 'يستثمر' }, { en: 'scroll', ar: 'يمرّر / يتصفح' },
      { en: 'calibrated', ar: 'معايَر / مضبوط بدقة' }, { en: 'trigger', ar: 'يُثير / يحفّز' }, { en: 'inherently', ar: 'بطبيعتها / جوهرياً' },
      { en: 'undermine', ar: 'يقوّض / يضعف' }, { en: 'capacity', ar: 'قدرة / سعة' }, { en: 'fragment', ar: 'يفتّت / يشتّت' },
      { en: 'intentional', ar: 'متعمّد' }, { en: 'boundary', ar: 'حدّ / حدود' }, { en: 'reclaim', ar: 'يستعيد' }
    ],
    questions: [
      { q: 'لماذا تستثمر شركات التقنية المليارات في تصميم منصاتها؟', options: ['لإبقاء المستخدمين يتصفحون أطول وقت ممكن', 'لتقليل استهلاك الإنترنت', 'لحماية خصوصية المستخدمين', 'لتحسين جودة الأخبار'], a: 0 },
      { q: 'ما الذي تفعله الإشعارات والفيديوهات القصيرة وفق النص؟', options: ['تزيد التركيز العميق', 'تحفّز إفراز كميات صغيرة من الدوبامين', 'تمنع استخدام الهاتف', 'تحسّن جودة النوم'], a: 1 },
      { q: 'ما رأي المدافعين عن هذه الصناعة؟', options: ['أن المنصات خطيرة دائماً', 'أنها خلقت فرصاً لصغار التجار والنشطاء والمتعلمين حول العالم', 'أنها يجب أن تُمنع تماماً', 'أنها لا تؤثر في الاقتصاد'], a: 1 },
      { q: 'ما الحل الذي يقترحه الكاتب؟', options: ['رفض التكنولوجيا كلياً', 'وضع حدود واعية لطريقة ووقت استخدامنا لها', 'إلغاء الهواتف الذكية', 'الاعتماد على الشركات لحل المشكلة'], a: 1 }
    ]
  },
  {
    id: 'c1-cities-for-people', level: 'C1', icon: '🏙️',
    title: 'Rethinking Cities for People, Not Cars', titleAr: 'إعادة التفكير في المدن للبشر، لا للسيارات',
    minutes: 6, desc: 'مقال عن التحول العمراني: من مدن مخصصة للسيارات إلى "سوبر بلوكات" للبشر.',
    lines: [
      { en: 'For much of the twentieth century, urban planners treated the car as the heart of city design.', ar: 'لجزء كبير من القرن العشرين، تعامل مخططو المدن مع السيارة كأنها قلب تصميم المدينة.' },
      { en: 'Roads were widened, neighbourhoods were divided by motorways, and public spaces were sacrificed for parking.', ar: 'الشوارع اتوسّعت، والأحياء اتقسمت بسبب الطرق السريعة، والمساحات العامة اتضحّى بيها عشان مواقف العربيات.' },
      { en: 'The consequences are now difficult to ignore: chronic congestion, toxic air, and communities where neighbours rarely meet.', ar: 'النتايج دلوقتي صعب نتجاهلها: ازدحام مزمن، هوا سام، ومجتمعات الجيران فيها نادراً ما يتقابلوا.' },
      { en: 'Yet a growing number of cities have begun to reverse this trend.', ar: 'ومع ذلك، عدد متزايد من المدن بدأ يعكس الاتجاه ده.' },
      { en: 'Barcelona, for example, has transformed busy streets into “superblocks” where traffic is restricted and space is given back to pedestrians and cyclists.', ar: 'برشلونة مثلاً حوّلت شوارع مزدحمة لـ«سوبر بلوكات» اتحرّكت فيها العربيات واترجعت المساحة للمشاة وراكبي العجل.' },
      { en: 'The results have been striking: lower pollution levels, fewer traffic accidents, and a surge in local business activity.', ar: 'النتايج كانت مبهرة: مستويات تلوث أقل، وحوادث مرور أقل، وطفرة في نشاط الأعمال المحلية.' },
      { en: 'Sceptics initially warned that restricting cars would harm the economy, but the evidence has largely proved them wrong.', ar: 'المتشككين حذّروا في البداية إن تقييد العربيات هيضر الاقتصاد، بس الأدلة أثبتت إنهم غلط في الأغلب.' },
      { en: 'What these projects demonstrate is that people do not merely tolerate car-free zones; they genuinely prefer them.', ar: 'اللي المشاريع دي بتثبته إن الناس مش بس بيتحملوا المناطق الخالية من العربيات؛ هم فعلاً بيفضّلوها.' },
      { en: 'None of this is to suggest that cars should be banned entirely—many people, particularly those with disabilities or in rural areas, depend on them.', ar: 'مفيش في الكلام ده إن العربيات لازم تمنع بالكامل — ناس كتير، خصوصاً أصحاب الإعاقات أو في الريف، بيعتمدوا عليها.' },
      { en: 'Nevertheless, the success of such initiatives indicates that a more balanced approach is both feasible and desirable.', ar: 'ومع ذلك، نجاح المبادرات دي بيدل إن النهج المتوازن أكتر ممكن ومستحب.' }
    ],
    vocab: [
      { en: 'urban', ar: 'حضري / عمراني' }, { en: 'sacrifice', ar: 'يضحّي بـ' }, { en: 'consequence', ar: 'نتيجة / تبعة' },
      { en: 'chronic', ar: 'مزمن' }, { en: 'congestion', ar: 'ازدحام' }, { en: 'reverse', ar: 'يعكس / يقلب' },
      { en: 'restrict', ar: 'يقيّد' }, { en: 'pedestrian', ar: 'ماشٍ / مشاة' }, { en: 'surge', ar: 'طفرة / ارتفاع مفاجئ' },
      { en: 'sceptic', ar: 'متشكك' }, { en: 'tolerate', ar: 'يتحمّل / يتقبّل' }, { en: 'feasible', ar: 'ممكن / قابل للتنفيذ' },
      { en: 'desirable', ar: 'مرغوب / مُستحسن' }
    ],
    questions: [
      { q: 'كيف تعامل مخططو المدن مع السيارة في القرن العشرين؟', options: ['كأنها المشكلة الوحيدة', 'كأنها قلب تصميم المدينة', 'كأنها وسيلة نادرة', 'كأنها غير ضرورية'], a: 1 },
      { q: 'ماذا فعلت برشلونة في شوارعها المزدحمة؟', options: ['وسّعتها للسيارات', 'حوّلتها إلى "سوبر بلوكات" وقيّدت حركة السيارات', 'أغلقتها نهائياً أمام الجميع', 'حوّلتها إلى مواقف سيارات'], a: 1 },
      { q: 'ماذا أظهرت نتائج هذه المشاريع؟', options: ['تراجع النشاط التجاري', 'انخفاض التلوث والحوادث وزيادة نشاط الأعمال المحلية', 'ارتفاع عدد السيارات', 'معارضة شديدة من السكان'], a: 1 },
      { q: 'ما موقف الكاتب من حظر السيارات حظراً كاملاً؟', options: ['يؤيده بشدة', 'يراه غير ضروري لأن بعض الناس يعتمدون على السيارات', 'يراه الحل الوحيد', 'لم يتناوله'], a: 1 }
    ]
  },
  {
    id: 'c1-history-of-english', level: 'C1', icon: '🗣️',
    title: 'How English Became a Global Language', titleAr: 'إزاي الإنجليزي بقى لغة عالمية',
    minutes: 6, desc: 'مقال تاريخي لغوي: الإنجليزية مش لغة عالمية عشان جمالها، لكن عشان سلسلة مصادفات تاريخية.',
    lines: [
      { en: 'Few would dispute that English is the closest thing the modern world has to a global lingua franca.', ar: 'قليلين اللي هيختلفوا إن الإنجليزية هي أقرب حاجة للغة مشتركة عالمية في العالم الحديث.' },
      { en: 'Yet this status owes less to the beauty or simplicity of the language than to a series of historical accidents.', ar: 'لكن المكانة دي مديونة أقل لجمال اللغة أو بساطتها وأكتر لسلسلة من المصادفات التاريخية.' },
      { en: 'The Norman Conquest of 1066 injected thousands of French words into English, effectively doubling its vocabulary.', ar: 'الفتح النورماندي سنة 1066 ضخ آلاف الكلمات الفرنسية في الإنجليزية، وضاعف مفرداتها فعلياً.' },
      { en: 'Centuries later, the Industrial Revolution and the expansion of the British Empire carried the language to every continent.', ar: 'بعد قرون، الثورة الصناعية وتوسّع الإمبراطورية البريطانية نقلوا اللغة لكل القارات.' },
      { en: 'In the twentieth century, the rise of the United States as an economic and cultural superpower consolidated its dominance.', ar: 'في القرن العشرين، صعود الولايات المتحدة كقوة عظمى اقتصادية وثقافية رسّخ هيمنتها.' },
      { en: 'Critics point out that this dominance carries costs, as countless smaller languages disappear every year.', ar: 'المنتقدين بيشيروا إن الهيمنة دي ليها تكلفة، لأن لغات صغيرة لا تُعد بتختفي كل سنة.' },
      { en: 'Some have even proposed English as a “neutral” international language, though its colonial history makes that claim debatable.', ar: 'بعضهم اقترح الإنجليزية كـ«لغة دولية محايدة»، رغم إن تاريخها الاستعماري بيخلّي الادعاء ده قابل للجدل.' },
      { en: 'Nevertheless, linguists note that English is not one single thing: it evolves differently in every community that uses it.', ar: 'ومع ذلك، اللغويين بيلاحظوا إن الإنجليزية مش حاجة واحدة: هي بتتطور بشكل مختلف في كل مجتمع بيستخدمها.' },
      { en: 'What remains to be seen is whether the digital age, with its instant translation tools, will strengthen English or gradually erode its advantage.', ar: 'اللي لسه محتاج نعرف هو: هل العصر الرقمي بأدوات الترجمة الفورية هيقوّي الإنجليزية ولا هيآكل ميزتها تدريجياً؟' }
    ],
    vocab: [
      { en: 'dispute', ar: 'ينكر / يجادل في' }, { en: 'lingua franca', ar: 'لغة مشتركة' }, { en: 'status', ar: 'مكانة' },
      { en: 'conquest', ar: 'غزو / فتح' }, { en: 'inject', ar: 'يُدخل / يضخ' }, { en: 'expansion', ar: 'توسّع' },
      { en: 'empire', ar: 'إمبراطورية' }, { en: 'consolidate', ar: 'يرسّخ / يعزّز' }, { en: 'dominance', ar: 'هيمنة / تفوّق' },
      { en: 'debatable', ar: 'قابل للجدل' }, { en: 'erode', ar: 'يآكل / يُضعف تدريجياً' }
    ],
    questions: [
      { q: 'بحسب النص، يعود انتشار الإنجليزية عالمياً أساساً إلى:', options: ['جمالها وبساطتها', 'سلسلة من الأحداث التاريخية', 'قِدمها', 'قِصر كلماتها'], a: 1 },
      { q: 'ما أثر الفتح النورماندي عام 1066 على الإنجليزية؟', options: ['أدخل آلاف الكلمات الفرنسية وضاعف مفرداتها تقريباً', 'أوقف تطورها', 'جعلها لغة رسمية في آسيا', 'قلّل عدد متحدثيها'], a: 0 },
      { q: 'ما التكلفة التي يشير إليها النقاد لهيمنة الإنجليزية؟', options: ['ارتفاع تكاليف تعلمها', 'اختفاء عدد لا يُحصى من اللغات الأصغر سنوياً', 'ضعف الأدب الإنجليزي', 'تراجع التجارة العالمية'], a: 1 },
      { q: 'ما السؤال المفتوح الذي يطرحه الكاتب في النهاية؟', options: ['هل ستنتهي الإنجليزية قريباً؟', 'هل ستعزز أدوات الترجمة الفورية مكانة الإنجليزية أم ستُضعفها تدريجياً؟', 'هل ستصبح الصينية لغة عالمية؟', 'هل ستختفي اللهجات الإنجليزية؟'], a: 1 }
    ]
  }
];
