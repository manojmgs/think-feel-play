// @languagebee-mode
/**
 * LanguageBee — C2 Advanced Idioms (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — idiomatic register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_ADVANCED_IDIOMS_WORDS: LangWord[] = [
    ...concept4('c2-idi-idiom', 'advanced-idioms', ['14-18'], '🧠', 'C2', {
        en: { word: 'idiom' },
        es: { word: 'modismo', gender: 'M', article: 'el' },
        fr: { word: 'idiome', gender: 'M', article: 'l\'', audioSuffix: 'idiome' },
        hi: { word: 'मुहावरा', audioSuffix: 'muhavara' }
    }, {
        en: 'a fixed phrase whose meaning differs from its literal words',
        hi: 'एक निश्चित वाक्यांश जिसका अर्थ उसके शाब्दिक शब्दों से भिन्न होता है',
        es: 'una frase fija cuyo significado difiere de sus palabras literales',
        fr: 'une expression figée dont le sens diffère de ses mots littéraux',
        ar: 'a fixed phrase whose meaning differs from its literal words',
        de: 'a fixed phrase whose meaning differs from its literal words'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-idi-proverb', 'advanced-idioms', ['14-18'], '📖', 'C2', {
        en: { word: 'proverb' },
        es: { word: 'refrán', gender: 'M', article: 'el' },
        fr: { word: 'proverbe', gender: 'M', article: 'le' },
        hi: { word: 'कहावत', audioSuffix: 'kahaavat' }
    }, {
        en: 'a short well-known saying that states a general truth',
        hi: 'एक संक्षिप्त प्रसिद्ध कथन जो किसी सामान्य सत्य को बताता है',
        es: 'un dicho breve y conocido que expresa una verdad general',
        fr: 'un dicton court et connu qui exprime une vérité générale',
        ar: 'a short well-known saying that states a general truth',
        de: 'a short well-known saying that states a general truth'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-idi-jargon', 'advanced-idioms', ['14-18'], '🔧', 'C2', {
        en: { word: 'jargon' },
        es: { word: 'jerga', gender: 'F', article: 'la' },
        fr: { word: 'jargon', gender: 'M', article: 'le' },
        hi: { word: 'शब्दजाल', audioSuffix: 'shabdjaal' }
    }, {
        en: 'special words used by a particular group, hard for outsiders',
        hi: 'किसी विशेष समूह द्वारा प्रयुक्त शब्द, जो बाहरी लोगों के लिए कठिन होते हैं',
        es: 'palabras especiales usadas por un grupo concreto, difíciles para los demás',
        fr: 'des mots spécialisés utilisés par un groupe, difficiles pour les autres',
        ar: 'special words used by a particular group, hard for outsiders',
        de: 'special words used by a particular group, hard for outsiders'
    }, { setId: 'c2-set-01' }),
];
