// @languagebee-mode
/**
 * LanguageBee — C2 Rhetoric (4 × 4 = 16 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — persuasive register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_RHETORIC_WORDS: LangWord[] = [
    ...concept4('c2-rhe-eloquence', 'rhetoric', ['14-18'], '🗣️', 'C2', {
        en: { word: 'eloquence' },
        es: { word: 'elocuencia', gender: 'F', article: 'la' },
        fr: { word: 'éloquence', gender: 'F', article: 'l\'', audioSuffix: 'eloquence' },
        hi: { word: 'वाक्पटुता', audioSuffix: 'vaakpatuta' }
    }, {
        en: 'fluent, persuasive, and powerful use of language',
        hi: 'भाषा का धाराप्रवाह, प्रभावशाली और शक्तिशाली प्रयोग',
        es: 'el uso fluido, persuasivo y poderoso del lenguaje',
        fr: 'l\'usage fluide, persuasif et puissant du langage',
        ar: 'fluent, persuasive, and powerful use of language',
        de: 'fluent, persuasive, and powerful use of language'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-rhe-persuasion', 'rhetoric', ['14-18'], '🎯', 'C2', {
        en: { word: 'persuasion' },
        es: { word: 'persuasión', gender: 'F', article: 'la' },
        fr: { word: 'persuasion', gender: 'F', article: 'la' },
        hi: { word: 'अनुनय', audioSuffix: 'anunay' }
    }, {
        en: 'the act of convincing someone through reasoning or appeal',
        hi: 'तर्क या अपील के माध्यम से किसी को राज़ी करने की क्रिया',
        es: 'el acto de convencer a alguien mediante razonamiento o apelación',
        fr: 'l\'action de convaincre quelqu\'un par le raisonnement ou l\'appel',
        ar: 'the act of convincing someone through reasoning or appeal',
        de: 'the act of convincing someone through reasoning or appeal'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-rhe-rhetoric', 'rhetoric', ['14-18'], '📜', 'C2', {
        en: { word: 'rhetoric' },
        es: { word: 'retórica', gender: 'F', article: 'la' },
        fr: { word: 'rhétorique', gender: 'F', article: 'la', audioSuffix: 'rhetorique' },
        hi: { word: 'वक्तृत्व-कला', audioSuffix: 'vaktritva-kala' }
    }, {
        en: 'the art of effective or persuasive speaking and writing',
        hi: 'प्रभावी या प्रेरक बोलने और लिखने की कला',
        es: 'el arte de hablar y escribir de manera eficaz o persuasiva',
        fr: 'l\'art de parler et d\'écrire de manière efficace ou persuasive',
        ar: 'the art of effective or persuasive speaking and writing',
        de: 'the art of effective or persuasive speaking and writing'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-rhe-conviction', 'rhetoric', ['14-18'], '💪', 'C2', {
        en: { word: 'conviction' },
        es: { word: 'convicción', gender: 'F', article: 'la' },
        fr: { word: 'conviction', gender: 'F', article: 'la' },
        hi: { word: 'दृढ़ विश्वास', audioSuffix: 'dridh-vishwas' }
    }, {
        en: 'a firmly held belief expressed with confidence',
        hi: 'आत्मविश्वास के साथ व्यक्त किया गया दृढ़ विश्वास',
        es: 'una creencia firme expresada con confianza',
        fr: 'une croyance ferme exprimée avec assurance',
        ar: 'a firmly held belief expressed with confidence',
        de: 'a firmly held belief expressed with confidence'
    }, { setId: 'c2-set-01' }),
];
