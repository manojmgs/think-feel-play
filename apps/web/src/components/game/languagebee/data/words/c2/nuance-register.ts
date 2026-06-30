// @languagebee-mode
/**
 * LanguageBee — C2 Nuance & Register (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — subtle meaning register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_NUANCE_REGISTER_WORDS: LangWord[] = [
    ...concept4('c2-nua-nuance', 'nuance-register', ['14-18'], '🎚️', 'C2', {
        en: { word: 'nuance' },
        es: { word: 'matiz', gender: 'M', article: 'el' },
        fr: { word: 'nuance', gender: 'F', article: 'la' },
        hi: { word: 'बारीकी', audioSuffix: 'baariki' }
    }, {
        en: 'a subtle difference in meaning, tone, or expression',
        hi: 'अर्थ, स्वर या अभिव्यक्ति में सूक्ष्म अंतर',
        es: 'una diferencia sutil de significado, tono o expresión',
        fr: 'une différence subtile de sens, de ton ou d\'expression',
        ar: 'a subtle difference in meaning, tone, or expression',
        de: 'a subtle difference in meaning, tone, or expression'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-nua-subtlety', 'nuance-register', ['14-18'], '🔍', 'C2', {
        en: { word: 'subtlety' },
        es: { word: 'sutileza', gender: 'F', article: 'la' },
        fr: { word: 'subtilité', gender: 'F', article: 'la', audioSuffix: 'subtilite' },
        hi: { word: 'सूक्ष्मता', audioSuffix: 'sukshmata' }
    }, {
        en: 'the quality of being delicate, precise, and not obvious',
        hi: 'नाज़ुक, सटीक और स्पष्ट न होने का गुण',
        es: 'la cualidad de ser delicado, preciso y poco evidente',
        fr: 'la qualité d\'être délicat, précis et peu évident',
        ar: 'the quality of being delicate, precise, and not obvious',
        de: 'the quality of being delicate, precise, and not obvious'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-nua-connotation', 'nuance-register', ['14-18'], '💭', 'C2', {
        en: { word: 'connotation' },
        es: { word: 'connotación', gender: 'F', article: 'la' },
        fr: { word: 'connotation', gender: 'F', article: 'la' },
        hi: { word: 'निहितार्थ', audioSuffix: 'nihitaarth' }
    }, {
        en: 'an idea or feeling a word suggests beyond its literal meaning',
        hi: 'किसी शब्द द्वारा उसके शाब्दिक अर्थ से परे सुझाया गया भाव या विचार',
        es: 'una idea o sensación que una palabra sugiere más allá de su sentido literal',
        fr: 'une idée ou un sentiment qu\'un mot suggère au-delà de son sens littéral',
        ar: 'an idea or feeling a word suggests beyond its literal meaning',
        de: 'an idea or feeling a word suggests beyond its literal meaning'
    }, { setId: 'c2-set-01' }),
];
