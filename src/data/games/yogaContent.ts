import { SupportedLanguage } from '@/contexts/LanguageContext';
import { MultiLangQuestion } from '../multiLangQuestions';

export interface YogaPose {
  id: string;
  // human-facing strings moved to locales/game.yoga.poses.<id>
  animal: string; // "Lion", "Cat", "Tree"
  emoji: string;
  duration: number; // Seconds to hold
  // instruction/benefit/name removed to keep single source of truth in locales
  difficulty: 'easy' | 'medium' | 'hard';
  color: string;
}

export const yogaPoses: YogaPose[] = [
  // ==================== EASY (Calm & Simple) ====================
  {
    id: 'pose-tree',
    animal: 'Tree',
    emoji: '🌳',
    duration: 10,
    difficulty: 'easy',
    color: 'bg-green-100 border-green-400',
  },
  {
    id: 'pose-cat',
    animal: 'Cat',
    emoji: '🐈',
    duration: 15,
    difficulty: 'easy',
    color: 'bg-orange-100 border-orange-400',
  },
  {
    id: 'pose-butterfly',
    animal: 'Butterfly',
    emoji: '🦋',
    duration: 20,
    difficulty: 'easy',
    color: 'bg-pink-100 border-pink-400',
  },
  {
    id: 'pose-snake',
    animal: 'Snake',
    emoji: '🐍',
    duration: 15,
    difficulty: 'easy',
    color: 'bg-emerald-100 border-emerald-400',
  },

  // ==================== MEDIUM (Active & Balance) ====================
  {
    id: 'pose-dog',
    animal: 'Dog',
    emoji: '🐕',
    duration: 20,
    difficulty: 'medium',
    color: 'bg-yellow-100 border-yellow-400',
  },
  {
    id: 'pose-lion',
    animal: 'Lion',
    emoji: '🦁',
    duration: 10,
    difficulty: 'medium',
    color: 'bg-orange-100 border-orange-500',
  },
  {
    id: 'pose-frog',
    animal: 'Frog',
    emoji: '🐸',
    duration: 15,
    difficulty: 'medium',
    color: 'bg-green-100 border-green-500',
  },

  // ==================== HARD (Focus & Strength) ====================
  {
    id: 'pose-eagle',
    animal: 'Eagle',
    emoji: '🦅',
    duration: 25,
    difficulty: 'hard',
    color: 'bg-blue-100 border-blue-400',
  },
  {
    id: 'pose-warrior',
    animal: 'Warrior',
    emoji: '⚔️',
    duration: 30,
    difficulty: 'hard',
    color: 'bg-red-100 border-red-400',
  },
  {
    id: 'pose-boat',
    animal: 'Boat',
    emoji: '🚤',
    duration: 15,
    difficulty: 'hard',
    color: 'bg-blue-200 border-blue-500',
  },
];

export const logicQuizQuestions: MultiLangQuestion[] = [
  {
    id: 'logic-yoga-1',
    story: {
      en: 'Feelings detective: You feel very angry and want to shout!',
      es: 'Detective de sentimientos: ¡Te sientes muy enojado y quieres gritar!',
      hi: 'भावना जासूस: आप बहुत गुस्से में हैं और चिल्लाना चाहते हैं!',
      ar: 'مخبر المشاعر: تشعر بغضب شديد وتريد أن تصرخ!',
    },
    question: {
      en: 'Which yoga pose helps you let out a big ROAR and feel better?',
      es: '¿Qué postura de yoga te ayuda a soltar un gran RUGIDO y sentirte mejor?',
      hi: 'कौन सा योग आसन आपको जोर से दहाड़ने और बेहतर महसूस करने में मदद करता है?',
      ar: 'أي وضعية يوجا تساعدك على إصدار زئير قوي وتشعر بتحسن؟',
    },
    options: [
      {
        text: { en: 'Lion Pose', es: 'Postura del León', hi: 'सिंहासन (शेर)', ar: 'وضعية الأسد' },
        emoji: '🦁',
        isCorrect: true,
        feedback: {
          en: 'Yes! Roaring like a lion lets the anger out safely.',
          es: '¡Sí! Rugir como un león deja salir la ira de forma segura.',
          hi: 'हाँ! शेर की तरह दहाड़ने से गुस्सा सुरक्षित रूप से बाहर निकल जाता है।',
          ar: 'نعم! الزئير مثل الأسد يساعد على إخراج الغضب بأمان.',
        },
      },
      {
        text: { en: 'Butterfly Pose', es: 'Postura de la Mariposa', hi: 'तितली आसन', ar: 'وضعية الفراشة' },
        emoji: '🦋',
        isCorrect: false,
        feedback: {
          en: 'Butterflies are too quiet for big anger.',
          es: 'Las mariposas son demasiado silenciosas para una gran ira.',
          hi: 'बड़े गुस्से के लिए तितलियाँ बहुत शांत होती हैं।',
          ar: 'الفراشات لطيفة وهادئة، ليست مناسبة لإخراج الغضب الكبير.',
        },
        wrongReason: {
          en: 'When we are angry, we have lots of energy to let out. Gentle flapping helps later, but first we need to roar!',
          es: 'Cuando estamos enojados, tenemos mucha energía para soltar. ¡El aleteo suave ayuda más tarde, pero primero necesitamos rugir!',
          hi: 'जब हम गुस्से में होते हैं, तो हमारे पास बाहर निकालने के लिए बहुत सारी ऊर्जा होती है। कोमल फड़फड़ाहट बाद में मदद करती है, लेकिन पहले हमें दहाड़ने की जरूरत है!',
          ar: 'عندما نغضب، نملك طاقة كبيرة لنطلقها. الهزّ اللطيف مفيد لاحقًا، لكن أولًا نحتاج إلى الزئير!',
        },
      },
      {
        text: { en: 'Tree Pose', es: 'Postura del Árbol', hi: 'वृक्षासन (पेड़)', ar: 'وضعية الشجرة' },
        emoji: '🌳',
        isCorrect: false,
        feedback: {
          en: 'It is hard to stand still when you want to shout.',
          es: 'Es difícil quedarse quieto cuando quieres gritar.',
          hi: 'जब आप चिल्लाना चाहते हैं तो स्थिर खड़े रहना मुश्किल है।',
          ar: 'من الصعب الوقوف بثبات عندما تريد أن تصرخ.',
        },
        wrongReason: {
          en: 'Tree pose is for focus. Lion pose is for big feelings.',
          es: 'La postura del árbol es para concentrarse. La postura del león es para grandes sentimientos.',
          hi: 'वृक्षासन ध्यान के लिए है। सिंहासन बड़ी भावनाओं के लिए है।',
          ar: 'وضعية الشجرة تساعد على التركيز. أما الزئير في وضعية الأسد فهو لمشاعر كبيرة.',
        },
      },
      {
        text: { en: 'Mouse Pose', es: 'Postura del Ratón', hi: 'चूहा आसन', ar: 'وضعية الفأر' },
        emoji: '🐁',
        isCorrect: false,
        feedback: {
          en: 'Mice are quiet and hide.',
          es: 'Los ratones son tranquilos y se esconden.',
          hi: 'चूहे शांत होते हैं और छिप जाते हैं।',
          ar: 'الفئران هادئة وتختبئ.',
        },
        wrongReason: {
          en: 'Hiding your anger usually makes it grow. Let it out with a roar!',
          es: 'Ocultar tu ira generalmente la hace crecer. ¡Déjala salir con un rugido!',
          hi: 'अपने गुस्से को छिपाने से आमतौर पर यह बढ़ता है। इसे दहाड़ के साथ बाहर निकालो!',
          ar: 'إخفاء الغضب يجعله يكبر عادةً. اطلِق صوتًا كالزئير لتخرجه!',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
    ageGroup: '5-8',
  },
  {
    id: 'logic-yoga-2',
    story: {
      en: 'Focus detective: Your mind is jumping around like a monkey.',
      es: 'Detective de enfoque: Tu mente está saltando como un mono.',
      hi: 'फोकस जासूस: आपका दिमाग बंदर की तरह इधर-उधर कूद रहा है।',
      ar: 'مخبر التركيز: عقلك يقفز مثل قرد.',
    },
    question: {
      en: 'You need to do homework. Which pose helps you be still and steady?',
      es: 'Necesitas hacer la tarea. ¿Qué postura te ayuda a estar quieto y firme?',
      hi: 'आपको होमवर्क करना है। कौन सा आसन आपको स्थिर और दृढ़ रहने में मदद करता है?',
      ar: 'عليك فعل الواجب. أي وضعية تساعدك على الثبات والهدوء؟',
    },
    options: [
      {
        text: { en: 'Tree Pose', es: 'Postura del Árbol', hi: 'वृक्षासन (पेड़)', ar: 'وضعية الشجرة' },
        emoji: '🌳',
        isCorrect: true,
        feedback: {
          en: 'Correct! Trees have strong roots and do not move.',
          es: '¡Correcto! Los árboles tienen raíces fuertes y no se mueven.',
          hi: 'सही! पेड़ों की जड़ें मजबूत होती हैं और वे हिलते नहीं हैं।',
          ar: 'صحيح! الأشجار جذورها قوية ولا تتحرك.',
        },
      },
      {
        text: { en: 'Frog Pose', es: 'Postura de la Rana', hi: 'मंडुकासन (मेंढक)', ar: 'وضعية الضفدع' },
        emoji: '🐸',
        isCorrect: false,
        feedback: {
          en: 'Frogs love to jump!',
          es: '¡A las ranas les encanta saltar!',
          hi: 'मेंढकों को कूदना पसंद है!',
          ar: 'الضفادع تحب القفز!',
        },
        wrongReason: {
          en: 'If you want to focus, jumping around might be distracting right now.',
          es: 'Si quieres concentrarte, saltar puede distraerte ahora mismo.',
          hi: 'यदि आप ध्यान केंद्रित करना चाहते हैं, तो इधर-उधर कूदना अभी विचलित करने वाला हो सकता है।',
          ar: 'إذا أردت التركيز، قد يشتت القفز انتباهك الآن.',
        },
      },
      {
        text: { en: 'Dog Pose', es: 'Perro Boca Abajo', hi: 'अधोमुख श्वानासन', ar: 'وضعية الكلب للأسفل' },
        emoji: '🐕',
        isCorrect: false,
        feedback: {
          en: 'Dogs are playful and active.',
          es: 'Los perros son juguetones y activos.',
          hi: 'कुत्ते चंचल और सक्रिय होते हैं।',
          ar: 'الكلاب مرحة ونشيطة.',
        },
        wrongReason: {
          en: 'Downward dog gives energy, but Tree pose gives stability.',
          es: 'El perro boca abajo da energía, pero la postura del árbol da estabilidad.',
          hi: 'अधोमुख श्वानासन ऊर्जा देता है, लेकिन वृक्षासन स्थिरता देता है।',
          ar: 'وضعية الكلب تمنح طاقة، لكن وضعية الشجرة تمنح الاستقرار.',
        },
      },
      {
        text: { en: 'Boat Pose', es: 'Postura del Barco', hi: 'नौकासन (नाव)', ar: 'وضعية القارب' },
        emoji: '🚤',
        isCorrect: false,
        feedback: {
          en: 'Boats float and rock on water.',
          es: 'Los barcos flotan y se mecen en el agua.',
          hi: 'नावें पानी पर तैरती हैं और हिलती हैं।',
          ar: 'القوارب تطفو وتهتز على الماء.',
        },
        wrongReason: {
          en: 'Balancing on your bottom is hard work! Standing on one leg helps root your mind.',
          es: '¡Equilibrarse sobre tu trasero es trabajo duro! Pararse sobre una pierna ayuda a enraizar tu mente.',
          hi: 'अपने कूल्हों पर संतुलन बनाना कठिन काम है! एक पैर पर खड़े होने से आपके दिमाग को स्थिर करने में मदद मिलती है।',
          ar: 'التوازن على مؤخرتك صعب! الوقوف على ساق واحدة يساعد على تأصل ذهنك.',
        },
      },
    ],
    skill: 'logic', // Logic of choosing the right tool
    difficulty: 'medium',
    ageGroup: '9-12',
  },
  {
    id: 'logic-yoga-3',
    story: {
      en: 'Confidence detective: You are nervous about a big game or show.',
      es: 'Detective de confianza: Estás nervioso por un gran juego o espectáculo.',
      hi: 'आत्मविश्वास जासूस: आप एक बड़े खेल या शो को लेकर घबराए हुए हैं।',
      ar: 'مخبر الثقة: أنت متوتر بشأن مباراة أو عرض كبير.',
    },
    question: {
      en: 'You want to feel strong and brave. Which pose should you pick?',
      es: 'Quieres sentirte fuerte y valiente. ¿Qué postura deberías elegir?',
      hi: 'आप मजबूत और बहादुर महसूस करना चाहते हैं। आपको कौन सा आसन चुनना चाहिए?',
      ar: 'تريد أن تشعر بالقوة والشجاعة. أي وضعية يجب أن تختار؟',
    },
    options: [
      {
        text: { en: 'Warrior Pose', es: 'Postura del Guerrero', hi: 'वीरभद्रासन (योद्धा)', ar: 'وضعية المحارب' },
        emoji: '⚔️',
        isCorrect: true,
        feedback: {
          en: 'Yes! Warriors are brave and stand strong.',
          es: '¡Sí! Los guerreros son valientes y se mantienen fuertes.',
          hi: 'हाँ! योद्धा बहादुर होते हैं और मजबूती से खड़े होते हैं।',
          ar: 'نعم! المحاربون شجعان ويقفون بثبات.',
        },
      },
      {
        text: { en: 'Child\'s Pose', es: 'Postura del Niño', hi: 'बालासन (बच्चा)', ar: 'وضعية الطفل' },
        emoji: '👶',
        isCorrect: false,
        feedback: {
          en: 'That helps you rest.',
          es: 'Eso te ayuda a descansar.',
          hi: 'यह आपको आराम करने में मदद करता है।',
          ar: 'هذا يساعدك على الراحة.',
        },
        wrongReason: {
          en: 'Curling up is good for hiding or resting, but standing wide makes you feel powerful.',
          es: 'Acurrucarse es bueno para esconderse o descansar, pero pararse con las piernas abiertas te hace sentir poderoso.',
          hi: 'सिकुड़ना छिपने या आराम करने के लिए अच्छा है, लेकिन चौड़ा खड़ा होना आपको शक्तिशाली महसूस कराता है।',
          ar: 'التكور مفيد للراحة أو الاختباء، لكن الوقوف بثبات يجعلك تشعر بالقوة.',
        },
      },
      {
        text: { en: 'Turtle Pose', es: 'Postura de la Tortuga', hi: 'कूड़ेसन (कछुआ)', ar: 'وضعية السلحفاة' },
        emoji: '🐢',
        isCorrect: false,
        feedback: {
          en: 'Turtles go inside their shells.',
          es: 'Las tortugas entran en sus caparazones.',
          hi: 'कछुए अपने खोल के अंदर जाते हैं।',
          ar: 'السلحفاة تذهب داخل صدفتها.',
        },
        wrongReason: {
          en: 'We want to show the world we are ready, not hide away!',
          es: '¡Queremos mostrarle al mundo que estamos listos, no escondernos!',
          hi: 'हम दुनिया को दिखाना चाहते हैं कि हम तैयार हैं, छिपना नहीं!',
          ar: 'نريد أن نُظهر للعالم أننا مستعدون، لا أن نختبئ!',
        },
      },
      {
        text: { en: 'Flower Pose', es: 'Postura de la Flor', hi: 'पुष्पासन (फूल)', ar: 'وضعية الزهرة' },
        emoji: '🌸',
        isCorrect: false,
        feedback: {
          en: 'Flowers are beautiful and gentle.',
          es: 'Las flores son hermosas y delicadas.',
          hi: 'फूल सुंदर और कोमल होते हैं।',
          ar: 'الأزهار جميلة ورقيقة.',
        },
        wrongReason: {
          en: 'Being gentle is nice, but today we need the strength of a Warrior!',
          es: '¡Ser gentil es agradable, pero hoy necesitamos la fuerza de un Guerrero!',
          hi: 'कोमल होना अच्छा है, लेकिन आज हमें एक योद्धा की ताकत चाहिए!',
          ar: 'اللطف جميل، لكن اليوم نحتاج إلى قوة المحارب!',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'medium', // Requres matching feeling to action
    ageGroup: '9-12',
  },
];
