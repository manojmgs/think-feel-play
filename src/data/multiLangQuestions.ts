import { SupportedLanguage } from '@/contexts/LanguageContext';

// Multi-language question content
export interface MultiLangQuestionOption {
  text: Record<SupportedLanguage, string>;
  emoji: string;
  isCorrect: boolean;
  feedback: Record<SupportedLanguage, string>;
  wrongReason?: Record<SupportedLanguage, string>;
}

export interface MultiLangQuestion {
  id: string;
  story: Record<SupportedLanguage, string>;
  question: Record<SupportedLanguage, string>;
  options: MultiLangQuestionOption[];
  skill: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
  difficulty: 'easy' | 'medium' | 'hard';
}

// Convert multi-lang question to single-lang for gameplay
export const getLocalizedQuestion = (
  question: MultiLangQuestion,
  language: SupportedLanguage
) => {
  return {
    id: question.id,
    story: question.story[language] || question.story.en,
    question: question.question[language] || question.question.en,
    options: question.options.map(opt => ({
      text: opt.text[language] || opt.text.en,
      emoji: opt.emoji,
      isCorrect: opt.isCorrect,
      feedback: opt.feedback[language] || opt.feedback.en,
      wrongReason: opt.wrongReason 
        ? (opt.wrongReason[language] || opt.wrongReason.en)
        : undefined,
    })),
    skill: question.skill,
    difficulty: question.difficulty,
  };
};

// Sample multi-language questions (admin can add more)
export const sampleMultiLangQuestions: MultiLangQuestion[] = [
  {
    id: 'ml-easy-1',
    story: {
      en: '🧸 Tommy lost his favorite teddy bear at the park.',
      es: '🧸 Tommy perdió su osito de peluche favorito en el parque.',
      hi: '🧸 टॉमी ने पार्क में अपना पसंदीदा टेडी बियर खो दिया।',
    },
    question: {
      en: 'How do you think Tommy feels?',
      es: '¿Cómo crees que se siente Tommy?',
      hi: 'आपको क्या लगता है टॉमी कैसा महसूस कर रहा है?',
    },
    options: [
      {
        text: { en: 'Happy', es: 'Feliz', hi: 'खुश' },
        emoji: '😊',
        isCorrect: false,
        feedback: {
          en: 'Think about how you would feel if you lost something special.',
          es: 'Piensa en cómo te sentirías si perdieras algo especial.',
          hi: 'सोचो अगर तुम कुछ खास खो दो तो कैसा लगेगा।',
        },
        wrongReason: {
          en: 'Losing something special makes us feel sad, not happy. Tommy loved his teddy bear!',
          es: 'Perder algo especial nos hace sentir tristes, no felices. ¡Tommy amaba su osito!',
          hi: 'कुछ खास खोने से हम दुखी होते हैं, खुश नहीं। टॉमी को अपना टेडी बियर बहुत पसंद था!',
        },
      },
      {
        text: { en: 'Sad', es: 'Triste', hi: 'उदास' },
        emoji: '😢',
        isCorrect: true,
        feedback: {
          en: 'Great job! Losing something we love makes us feel sad.',
          es: '¡Muy bien! Perder algo que amamos nos hace sentir tristes.',
          hi: 'शाबाश! जो हम प्यार करते हैं उसे खोने से हम उदास हो जाते हैं।',
        },
      },
      {
        text: { en: 'Angry', es: 'Enojado', hi: 'गुस्सा' },
        emoji: '😠',
        isCorrect: false,
        feedback: {
          en: 'He might feel a little angry, but mostly he would feel...',
          es: 'Puede que se sienta un poco enojado, pero sobre todo se sentiría...',
          hi: 'वह थोड़ा गुस्सा हो सकता है, लेकिन ज्यादातर वह महसूस करेगा...',
        },
        wrongReason: {
          en: 'While Tommy might be a little upset, losing a loved toy mostly makes us feel sad and miss it.',
          es: 'Aunque Tommy puede estar un poco molesto, perder un juguete querido nos hace sentir tristes.',
          hi: 'हालांकि टॉमी थोड़ा परेशान हो सकता है, प्यारा खिलौना खोने से हम उदास होते हैं।',
        },
      },
      {
        text: { en: 'Sleepy', es: 'Soñoliento', hi: 'नींद' },
        emoji: '😴',
        isCorrect: false,
        feedback: {
          en: 'Losing a teddy bear would make him feel something different.',
          es: 'Perder un osito lo haría sentir algo diferente.',
          hi: 'टेडी बियर खोने से वह कुछ अलग महसूस करेगा।',
        },
        wrongReason: {
          en: 'Being sleepy is about being tired. Losing something special creates a different feeling in our heart.',
          es: 'Tener sueño es estar cansado. Perder algo especial crea un sentimiento diferente.',
          hi: 'नींद आना थकान से होता है। कुछ खास खोने से दिल में अलग भावना आती है।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },
  {
    id: 'ml-easy-2',
    story: {
      en: "🎂 It's Maya's birthday and she got a big cake with candles!",
      es: '🎂 ¡Es el cumpleaños de Maya y recibió un pastel grande con velas!',
      hi: '🎂 आज माया का जन्मदिन है और उसे मोमबत्तियों वाला बड़ा केक मिला!',
    },
    question: {
      en: 'How does Maya probably feel?',
      es: '¿Cómo se siente Maya probablemente?',
      hi: 'माया शायद कैसा महसूस कर रही है?',
    },
    options: [
      {
        text: { en: 'Excited', es: 'Emocionada', hi: 'उत्साहित' },
        emoji: '🤩',
        isCorrect: true,
        feedback: {
          en: 'Yes! Birthdays are exciting and make us feel happy!',
          es: '¡Sí! ¡Los cumpleaños son emocionantes y nos hacen felices!',
          hi: 'हाँ! जन्मदिन रोमांचक होते हैं और हमें खुश करते हैं!',
        },
      },
      {
        text: { en: 'Scared', es: 'Asustada', hi: 'डरी हुई' },
        emoji: '😨',
        isCorrect: false,
        feedback: {
          en: 'Birthday cakes are fun, not scary!',
          es: '¡Los pasteles de cumpleaños son divertidos, no dan miedo!',
          hi: 'जन्मदिन के केक मज़ेदार होते हैं, डरावने नहीं!',
        },
        wrongReason: {
          en: 'Birthday cakes with candles are meant for celebration! There is nothing to be scared of.',
          es: '¡Los pasteles con velas son para celebrar! No hay nada que temer.',
          hi: 'मोमबत्तियों वाले केक जश्न के लिए होते हैं! डरने की कोई बात नहीं।',
        },
      },
      {
        text: { en: 'Bored', es: 'Aburrida', hi: 'ऊबी हुई' },
        emoji: '😐',
        isCorrect: false,
        feedback: {
          en: 'Getting a cake is usually very exciting!',
          es: '¡Recibir un pastel suele ser muy emocionante!',
          hi: 'केक पाना आमतौर पर बहुत रोमांचक होता है!',
        },
        wrongReason: {
          en: 'Birthdays are special days with cake and celebrations. Most kids find this exciting, not boring!',
          es: 'Los cumpleaños son días especiales. ¡La mayoría de los niños lo encuentran emocionante!',
          hi: 'जन्मदिन खास दिन होते हैं। ज्यादातर बच्चों को यह रोमांचक लगता है!',
        },
      },
      {
        text: { en: 'Worried', es: 'Preocupada', hi: 'चिंतित' },
        emoji: '😟',
        isCorrect: false,
        feedback: {
          en: 'Birthday surprises are usually happy moments.',
          es: 'Las sorpresas de cumpleaños suelen ser momentos felices.',
          hi: 'जन्मदिन के सरप्राइज आमतौर पर खुशी के पल होते हैं।',
        },
        wrongReason: {
          en: 'Getting a birthday cake is a happy surprise! There is no reason to worry.',
          es: '¡Recibir un pastel es una sorpresa feliz! No hay razón para preocuparse.',
          hi: 'जन्मदिन का केक पाना एक खुशी का सरप्राइज है! चिंता की कोई बात नहीं।',
        },
      },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },
];

// Storage key for multi-lang questions
const MULTI_LANG_QUESTIONS_KEY = 'thinkfeel_multilang_questions';

// Get stored multi-lang questions or use samples
export const getStoredMultiLangQuestions = (): MultiLangQuestion[] => {
  const stored = localStorage.getItem(MULTI_LANG_QUESTIONS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.warn('Failed to parse multi-lang questions:', e);
    }
  }
  return sampleMultiLangQuestions;
};

// Save multi-lang questions
export const saveMultiLangQuestions = (questions: MultiLangQuestion[]) => {
  localStorage.setItem(MULTI_LANG_QUESTIONS_KEY, JSON.stringify(questions));
};
