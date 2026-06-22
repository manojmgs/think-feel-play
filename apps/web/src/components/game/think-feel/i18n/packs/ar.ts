import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const thinkFeelConsequenceQuestionsAR: Partial<Record<string, Partial<ConsequenceQuestion>>> = {
  'consequence-easy-3': {
    scenario: {
      setup: 'يصعد سام إلى الحافلة المدرسية ويرى طفلًا جديدًا يجلس وحده. يبدو الطفل الجديد متوترًا ويمسك حقيبته بإحكام.',
      character: 'Sam',
      emotion: 'calm',
      otherCharacters: ['الطفل الجديد'],
    },
    challenge: 'ماذا يفعل سام؟',
    choices: [
      {
        id: 'a',
        action: 'يمر بجانبه ويتظاهر بأنه لم يره',
        consequence: {
          immediate: 'ينظر الطفل الجديد إلى قدميه. يجلس وحده طوال الرحلة ويشعر أنه غير مرئي.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'قد يشعر الطفل الجديد أنه لا ينتمي إلى المكان',
        },
        thinkingPattern: 'تجنب',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: 'يقول: مرحبًا! أنا سام. هل تريد أن نجلس معًا؟',
        consequence: {
          immediate: 'يضيء وجه الطفل الجديد. يقول: أنا أليكس! ويبدآن الحديث عن ألعابهما المفضلة.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'قد يصبح سام وأليكس صديقين جيدين',
        },
        thinkingPattern: 'مبادرة ودودة + تعاطف',
        helpfulness: 5,
        emoji: '👋',
      },
      {
        id: 'c',
        action: 'يهمس لصديق آخر ويشير إلى الطفل الجديد',
        consequence: {
          immediate: 'يلاحظ الطفل الجديد ذلك ويزداد توتره. يبدأ أطفال آخرون بالتحديق.',
          characterReaction: 'worried',
          situationChange: 'worsens',
        },
        thinkingPattern: 'سلوك إقصائي',
        helpfulness: 1,
        emoji: '🤫',
      },
      {
        id: 'd',
        action: 'يلوّح له قليلًا ثم يجلس في مكان آخر',
        consequence: {
          immediate: 'يرد الطفل الجديد بتحية خجولة. ما زال يجلس وحده لكنه يشعر بتحسن بسيط.',
          characterReaction: 'calm',
          situationChange: 'stays-same',
          longTermHint: 'قد تعني اللفتة الصغيرة الكثير',
        },
        thinkingPattern: 'اعتراف حذر',
        helpfulness: 3,
        emoji: '👋',
      },
    ],
    reflection: {
      prompt: 'كيف غيّر اختيار سام شعور الطفل الجديد؟',
      insightToReveal: 'يمكن لأعمال اللطف الصغيرة أن تصنع فرقًا كبيرًا لشخص يشعر بالوحدة',
    },
  },
  'consequence-easy-7': {
    scenario: {
      setup: 'تطلب منك الأم أن تساعد في ترتيب غرفتك. ألعابك في كل مكان وسريرك غير مرتب. كنت في منتصف اللعب.',
      character: 'أنت',
      emotion: 'calm',
    },
    challenge: 'ماذا تفعل؟',
    choices: [
      {
        id: 'a',
        action: 'تختبئ تحت السرير وتتظاهر بأنك لم تسمع',
        consequence: {
          immediate: 'تجدك الأم وتبدو عليها خيبة الأمل. تقول بحزن: كنت أحتاج فعلًا إلى مساعدتك.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'ما زالت الغرفة بحاجة إلى ترتيب، والآن تشعر الأم بخذلان',
        },
        thinkingPattern: 'تجنب',
        helpfulness: 1,
        emoji: '🙈',
      },
      {
        id: 'b',
        action: 'تقول: حسنًا يا أمي! وتبدأ بجمع الألعاب',
        consequence: {
          immediate: 'تبتسم الأم وتساعدك أيضًا. تنتهيان بسرعة معًا! وتقول: شكرًا لأنك مساعد رائع.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'العمل معًا يجعل المهمة أسهل والجميع أكثر سعادة',
        },
        thinkingPattern: 'تعاون + مسؤولية',
        helpfulness: 5,
        emoji: '👍',
      },
      {
        id: 'c',
        action: 'تقول: ليس الآن، أنا ألعب!',
        consequence: {
          immediate: 'تتنهد الأم. تقول: يجب ترتيب الغرفة قبل العشاء. تشعر أنت وهي بالإحباط.',
          characterReaction: 'frustrated',
          situationChange: 'stays-same',
        },
        thinkingPattern: 'تقديم المتعة الفورية',
        helpfulness: 2,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: 'تسأل: هل يمكنني إنهاء هذه اللعبة أولًا ثم أرتب؟',
        consequence: {
          immediate: 'تفكر الأم قليلًا. تقول: حسنًا، خمس دقائق أخرى ثم وقت الترتيب. يشعر كلاكما بالارتياح للخطة.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'التفاوض باحترام قد ينجح!',
        },
        thinkingPattern: 'تفاوض + تسوية',
        helpfulness: 4,
        emoji: '🤝',
      },
    ],
    reflection: {
      prompt: 'ما الذي جعل بعض الاختيارات تعمل بشكل أفضل من غيرها؟',
      insightToReveal: 'عندما نساعد الآخرين، يصبح الجميع أكثر سعادة — ونحن أيضًا',
    },
  },
  'consequence-easy-9': {
    scenario: {
      setup: 'في وقت الغداء، تلاحظ أن صديقتك ميا تبدو حزينة. لقد نسيت علبة طعامها في المنزل وليس لديها ما تأكله.',
      character: 'أنت',
      emotion: 'calm',
      otherCharacters: ['ميا'],
    },
    challenge: 'ماذا تفعل؟',
    choices: [
      {
        id: 'a',
        action: 'تشارك ميا نصف شطيرتك',
        consequence: {
          immediate: 'تبتسم ميا وتقول: شكرًا جزيلًا! تتناولان الغداء معًا وتقضيان وقتًا لطيفًا في الحديث.',
          characterReaction: 'happy',
          situationChange: 'improves',
          longTermHint: 'المشاركة جعلت الغداء أفضل لكما معًا',
        },
        thinkingPattern: 'كرم + تعاطف',
        helpfulness: 5,
        emoji: '🥪',
      },
      {
        id: 'b',
        action: 'تأكل طعامك ولا تقول شيئًا',
        consequence: {
          immediate: 'تنظر ميا إلى الآخرين وهم يأكلون. يقرقر بطنها وتبقى حزينة طوال وقت الغداء.',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'تركيز على الذات',
        helpfulness: 2,
        emoji: '🙈',
      },
      {
        id: 'c',
        action: 'تخبر المعلم أن ميا ليس معها غداء',
        consequence: {
          immediate: 'يساعد المعلم ميا في الحصول على طعام من المقصف. تشعر ميا ببعض الخجل لكنها ممتنة.',
          characterReaction: 'relieved',
          situationChange: 'improves',
          longTermHint: 'أحيانًا يكون طلب المساعدة من شخص بالغ هو أفضل حل',
        },
        thinkingPattern: 'طلب المساعدة + حل المشكلات',
        helpfulness: 4,
        emoji: '👨‍🏫',
      },
      {
        id: 'd',
        action: 'تضحك وتقول: يا لها من مشكلة!',
        consequence: {
          immediate: 'تمتلئ عينا ميا بالدموع. ينظر إليك الأطفال الآخرون بعدم رضا.',
          characterReaction: 'sad',
          situationChange: 'worsens',
          longTermHint: 'السخرية من مشكلات الآخرين تجرح الصداقات',
        },
        thinkingPattern: 'استجابة غير حساسة',
        helpfulness: 1,
        emoji: '😂',
      },
    ],
    reflection: {
      prompt: 'كيف سيكون شعورك لو نسيت طعامك؟',
      insightToReveal: 'عندما نتخيل كيف يشعر الآخرون، يساعدنا ذلك على أن نكون ألطف',
    },
  },
  'consequence-emotion-2': {
    scenario: {
      setup: 'كنت تبني برج LEGO لمدة 30 دقيقة. وما إن تضع القطعة الأخيرة حتى ينهار البرج كله على الأرض.',
      character: 'أنت',
      emotion: 'frustrated',
    },
    challenge: 'تشعر بحرارة في وجهك ويداك ترتجفان. ماذا تفعل؟',
    choices: [
      {
        id: 'a',
        action: 'تأخذ 3 أنفاس عميقة ثم تقول: كان هذا محبطًا، لكن يمكنني المحاولة مرة أخرى',
        consequence: {
          immediate: 'يهدأ جسمك. تلاحظ أن بعض القطع ما زالت متصلة. وتفكر: في الحقيقة، تعلمت ما الذي لا ينبغي فعله.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'المشاعر الكبيرة تهدأ أسرع عندما نسميها',
        },
        thinkingPattern: 'تنظيم عاطفي + عقلية نمو',
        helpfulness: 5,
        emoji: '🧘',
      },
      {
        id: 'b',
        action: 'ترمي قطع LEGO في أنحاء الغرفة',
        consequence: {
          immediate: 'تتناثر القطع في كل مكان. يذهب بعضها تحت الأثاث. والآن سيستغرق العثور عليها وقتًا طويلًا.',
          characterReaction: 'frustrated',
          situationChange: 'worsens',
          longTermHint: 'التصرف بدافع الغضب يخلق غالبًا مشكلات أكثر',
        },
        thinkingPattern: 'غضب اندفاعي',
        helpfulness: 1,
        emoji: '😤',
      },
      {
        id: 'c',
        action: 'تبتعد قليلًا وتفعل شيئًا آخر لبعض الوقت',
        consequence: {
          immediate: 'تلعب في الخارج لمدة 10 دقائق. وعندما تعود، تشعر بهدوء أكبر واستعداد لتجربة تصميم جديد.',
          characterReaction: 'calm',
          situationChange: 'improves',
          longTermHint: 'أخذ الاستراحات يساعدنا على استعادة التوازن',
        },
        thinkingPattern: 'ابتعاد استراتيجي',
        helpfulness: 4,
        emoji: '🚶',
      },
      {
        id: 'd',
        action: 'تستسلم وتقول: أنا سيئ في بناء الأشياء',
        consequence: {
          immediate: 'تشعر بالحزن. تبقى قطع LEGO على الأرض. وقد لا ترغب في البناء مرة أخرى لبعض الوقت.',
          characterReaction: 'sad',
          situationChange: 'worsens',
        },
        thinkingPattern: 'عقلية ثابتة + تهويل',
        helpfulness: 2,
        emoji: '😢',
      },
    ],
    reflection: {
      prompt: 'ما الذي يساعدك عندما تشعر بإحباط شديد؟',
      insightToReveal: 'الإحباط أمر طبيعي! والطريقة التي نتعامل بها معه هي التي تصنع الفرق',
    },
  },
};


