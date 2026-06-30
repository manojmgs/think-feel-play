// @languagebee-mode
/**
 * LanguageBee — C2 Satire & Irony (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — figurative register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_SATIRE_IRONY_WORDS: LangWord[] = [
    ...concept4('c2-sat-irony', 'satire-irony', ['14-18'], '🎭', 'C2', {
        en: { word: 'irony' },
        es: { word: 'ironía', gender: 'F', article: 'la' },
        fr: { word: 'ironie', gender: 'F', article: 'l\'', audioSuffix: 'ironie' },
        hi: { word: 'विडंबना', audioSuffix: 'vidambana' }
    }, {
        en: 'expression where the intended meaning is opposite to the words',
        hi: 'ऐसी अभिव्यक्ति जिसमें अभिप्रेत अर्थ शब्दों के विपरीत होता है',
        es: 'una expresión cuyo sentido buscado es opuesto al de las palabras',
        fr: 'une expression dont le sens voulu est contraire aux mots employés',
        ar: 'expression where the intended meaning is opposite to the words',
        de: 'expression where the intended meaning is opposite to the words'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-sat-satire', 'satire-irony', ['14-18'], '🃏', 'C2', {
        en: { word: 'satire' },
        es: { word: 'sátira', gender: 'F', article: 'la' },
        fr: { word: 'satire', gender: 'F', article: 'la' },
        hi: { word: 'व्यंग्य', audioSuffix: 'vyangya' }
    }, {
        en: 'use of humour or exaggeration to criticise people or ideas',
        hi: 'लोगों या विचारों की आलोचना के लिए हास्य या अतिशयोक्ति का प्रयोग',
        es: 'el uso del humor o la exageración para criticar a personas o ideas',
        fr: 'l\'usage de l\'humour ou de l\'exagération pour critiquer gens ou idées',
        ar: 'use of humour or exaggeration to criticise people or ideas',
        de: 'use of humour or exaggeration to criticise people or ideas'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-sat-sarcasm', 'satire-irony', ['14-18'], '😏', 'C2', {
        en: { word: 'sarcasm' },
        es: { word: 'sarcasmo', gender: 'M', article: 'el' },
        fr: { word: 'sarcasme', gender: 'M', article: 'le' },
        hi: { word: 'कटाक्ष', audioSuffix: 'kataaksh' }
    }, {
        en: 'sharp, mocking remarks meant to convey scorn or wit',
        hi: 'तीखी, उपहासपूर्ण टिप्पणियाँ जो तिरस्कार या चतुराई व्यक्त करती हैं',
        es: 'comentarios mordaces y burlones que expresan desdén o agudeza',
        fr: 'des remarques mordantes et moqueuses exprimant mépris ou esprit',
        ar: 'sharp, mocking remarks meant to convey scorn or wit',
        de: 'sharp, mocking remarks meant to convey scorn or wit'
    }, { setId: 'c2-set-01' }),
];
