// @languagebee-mode
/**
 * LanguageBee — C2 Debate & Rebuttal (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — argumentative register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_DEBATE_REBUTTAL_WORDS: LangWord[] = [
    ...concept4('c2-deb-rebuttal', 'debate-rebuttal', ['14-18'], '↩️', 'C2', {
        en: { word: 'rebuttal' },
        es: { word: 'refutación', gender: 'F', article: 'la' },
        fr: { word: 'réfutation', gender: 'F', article: 'la', audioSuffix: 'refutation' },
        hi: { word: 'खंडन', audioSuffix: 'khandan' }
    }, {
        en: 'an argument that contradicts or disproves an opposing claim',
        hi: 'एक तर्क जो विरोधी दावे का खंडन या उसे ग़लत सिद्ध करता है',
        es: 'un argumento que contradice o refuta una afirmación contraria',
        fr: 'un argument qui contredit ou réfute une affirmation adverse',
        ar: 'an argument that contradicts or disproves an opposing claim',
        de: 'an argument that contradicts or disproves an opposing claim'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-deb-fallacy', 'debate-rebuttal', ['14-18'], '⚠️', 'C2', {
        en: { word: 'fallacy' },
        es: { word: 'falacia', gender: 'F', article: 'la' },
        fr: { word: 'sophisme', gender: 'M', article: 'le' },
        hi: { word: 'तर्कदोष', audioSuffix: 'tarkdosh' }
    }, {
        en: 'a mistaken belief based on faulty or misleading reasoning',
        hi: 'दोषपूर्ण या भ्रामक तर्क पर आधारित एक ग़लत धारणा',
        es: 'una creencia errónea basada en un razonamiento defectuoso o engañoso',
        fr: 'une croyance erronée fondée sur un raisonnement faux ou trompeur',
        ar: 'a mistaken belief based on faulty or misleading reasoning',
        de: 'a mistaken belief based on faulty or misleading reasoning'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-deb-concession', 'debate-rebuttal', ['14-18'], '🤲', 'C2', {
        en: { word: 'concession' },
        es: { word: 'concesión', gender: 'F', article: 'la' },
        fr: { word: 'concession', gender: 'F', article: 'la' },
        hi: { word: 'रियायत', audioSuffix: 'riyaayat' }
    }, {
        en: 'acknowledging a valid point made by the opposing side',
        hi: 'विरोधी पक्ष द्वारा उठाए गए एक सही बिंदु को स्वीकार करना',
        es: 'el reconocimiento de un punto válido planteado por la parte contraria',
        fr: 'la reconnaissance d\'un argument valable avancé par la partie adverse',
        ar: 'acknowledging a valid point made by the opposing side',
        de: 'acknowledging a valid point made by the opposing side'
    }, { setId: 'c2-set-01' }),
];
