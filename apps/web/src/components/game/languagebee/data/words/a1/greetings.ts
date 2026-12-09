// @languagebee-mode
/**
 * LanguageBee — A1 Greetings (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 3-5, 5-7
 *
 * Note: Greetings are phrases, not gendered nouns — no gender/article needed.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_GREETINGS_WORDS: LangWord[] = [
    ...concept4('a1-greet-hello', 'greetings', ['3-5', '6-7'], '👋', 'A1', {
        en: { word: 'hello' },
        es: { word: 'hola' },
        fr: { word: 'bonjour' },
        hi: { word: 'नमस्ते', audioSuffix: 'namaste' }
    }, {
        en: 'a friendly word you say when you meet someone',
        hi: 'किसी से मिलने पर कहा जाने वाला मैत्रीपूर्ण शब्द',
        es: 'una palabra amigable que dices cuando conoces a alguien',
        fr: 'un mot amical que tu dis quand tu rencontres quelqu\'un',
        ar: 'a friendly word you say when you meet someone',
        de: 'a friendly word you say when you meet someone'
    }),
    ...concept4('a1-greet-goodbye', 'greetings', ['3-5', '6-7'], '🙋', 'A1', {
        en: { word: 'goodbye' },
        es: { word: 'adiós', audioSuffix: 'adios' },
        fr: { word: 'au revoir', audioSuffix: 'au_revoir' },
        hi: { word: 'अलविदा', audioSuffix: 'alvida' }
    }, {
        en: 'what you say when you leave someone',
        hi: 'जाते समय कहा जाने वाला शब्द',
        es: 'lo que dices cuando te despides de alguien',
        fr: 'ce que tu dis quand tu quittes quelqu\'un',
        ar: 'what you say when you leave someone',
        de: 'what you say when you leave someone'
    }),
    ...concept4('a1-greet-please', 'greetings', ['3-5', '6-7'], '🙏', 'A1', {
        en: { word: 'please' },
        es: { word: 'por favor', audioSuffix: 'por_favor' },
        fr: { word: "s'il te plaît", audioSuffix: 'sil_te_plait' },
        hi: { word: 'कृपया', audioSuffix: 'kripaya' }
    }, {
        en: 'a polite word you use when asking for something',
        hi: 'कुछ माँगते समय उपयोग किया जाने वाला विनम्र शब्द',
        es: 'una palabra educada que usas al pedir algo',
        fr: 'un mot poli que tu utilises pour demander quelque chose',
        ar: 'a polite word you use when asking for something',
        de: 'a polite word you use when asking for something'
    }),
    ...concept4('a1-greet-thankyou', 'greetings', ['3-5', '6-7'], '💝', 'A1', {
        en: { word: 'thank you', audioSuffix: 'thank_you' },
        es: { word: 'gracias' },
        fr: { word: 'merci' },
        hi: { word: 'धन्यवाद', audioSuffix: 'dhanyavaad' }
    }, {
        en: 'a kind word to show you are grateful',
        hi: 'आभार व्यक्त करने वाला शब्द',
        es: 'una palabra amable para mostrar que estás agradecido',
        fr: 'un mot gentil pour montrer ta gratitude',
        ar: 'a kind word to show you are grateful',
        de: 'a kind word to show you are grateful'
    }),
    ...concept4('a1-greet-sorry', 'greetings', ['3-5', '6-7'], '😔', 'A1', {
        en: { word: 'sorry' },
        es: { word: 'lo siento', audioSuffix: 'lo_siento' },
        fr: { word: 'pardon' },
        hi: { word: 'माफ़ करें', audioSuffix: 'maaf_karen' }
    }, {
        en: 'a word to say when you have done something you regret',
        hi: 'गलती होने पर माफी मांगने वाला शब्द',
        es: 'una palabra para decir cuando has hecho algo que lamentas',
        fr: 'un mot pour dire quand tu as fait quelque chose que tu regrettes',
        ar: 'a word to say when you have done something you regret',
        de: 'a word to say when you have done something you regret'
    }),
    ...concept4('a1-greet-yes', 'greetings', ['3-5', '6-7'], '✅', 'A1', {
        en: { word: 'yes' },
        es: { word: 'sí', audioSuffix: 'si' },
        fr: { word: 'oui' },
        hi: { word: 'हाँ', audioSuffix: 'haan' }
    }, {
        en: 'a word that means you agree or it is true',
        hi: 'सहमति या सत्यता जताने वाला शब्द',
        es: 'una palabra que significa que estás de acuerdo o es verdad',
        fr: 'un mot qui signifie que tu es d\'accord ou que c\'est vrai',
        ar: 'a word that means you agree or it is true',
        de: 'a word that means you agree or it is true'
    }),
    ...concept4('a1-greet-no', 'greetings', ['3-5', '6-7'], '❌', 'A1', {
        en: { word: 'no' },
        es: { word: 'no' },
        fr: { word: 'non' },
        hi: { word: 'नहीं', audioSuffix: 'nahin' }
    }, {
        en: 'a short reply used to disagree or say something is not true',
        hi: 'असहमति जताने वाला शब्द',
        es: 'una respuesta breve para expresar desacuerdo o decir que algo es falso',
        fr: 'un mot qui signifie que tu n\'es pas d\'accord ou que ce n\'est pas vrai',
        ar: 'a word that means you do not agree or it is not true',
        de: 'a word that means you do not agree or it is not true'
    }),
    ...concept4('a1-greet-goodmorning', 'greetings', ['3-5', '6-7'], '🌅', 'A1', {
        en: { word: 'good morning', audioSuffix: 'good_morning' },
        es: { word: 'buenos días', audioSuffix: 'buenos_dias' },
        fr: { word: 'bonjour', audioSuffix: 'bonjour_matin' },
        hi: { word: 'सुप्रभात', audioSuffix: 'suprabhaat' }
    }, {
        en: 'a friendly greeting said in the morning',
        hi: 'सुबह में कहा जाने वाला अभिवादन',
        es: 'un saludo amistoso que se dice por la mañana',
        fr: 'un salut amical du matin',
        ar: 'a friendly greeting said in the morning',
        de: 'a friendly greeting said in the morning'
    }),
];
