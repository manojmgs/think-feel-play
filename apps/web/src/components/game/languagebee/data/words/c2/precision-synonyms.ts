// @languagebee-mode
/**
 * LanguageBee — C2 Precision & Synonyms (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — lexical precision register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_PRECISION_SYNONYMS_WORDS: LangWord[] = [
    ...concept4('c2-pre-precision', 'precision-synonyms', ['14-18'], '🎯', 'C2', {
        en: { word: 'precision' },
        es: { word: 'precisión', gender: 'F', article: 'la' },
        fr: { word: 'précision', gender: 'F', article: 'la', audioSuffix: 'precision' },
        hi: { word: 'परिशुद्धता', audioSuffix: 'parishuddhta' }
    }, {
        en: 'exactness and accuracy in expression or detail',
        hi: 'अभिव्यक्ति या विवरण में सटीकता और यथार्थता',
        es: 'la exactitud y precisión en la expresión o el detalle',
        fr: 'l\'exactitude et la justesse dans l\'expression ou le détail',
        ar: 'exactness and accuracy in expression or detail',
        de: 'exactness and accuracy in expression or detail'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-pre-synonym', 'precision-synonyms', ['14-18'], '🔁', 'C2', {
        en: { word: 'synonym' },
        es: { word: 'sinónimo', gender: 'M', article: 'el' },
        fr: { word: 'synonyme', gender: 'M', article: 'le' },
        hi: { word: 'पर्यायवाची', audioSuffix: 'paryaayvaachi' }
    }, {
        en: 'a word with the same or nearly the same meaning as another',
        hi: 'वह शब्द जिसका अर्थ किसी अन्य शब्द के समान या लगभग समान हो',
        es: 'una palabra con el mismo significado o casi el mismo que otra',
        fr: 'un mot ayant le même sens ou presque le même qu\'un autre',
        ar: 'a word with the same or nearly the same meaning as another',
        de: 'a word with the same or nearly the same meaning as another'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-pre-ambiguity', 'precision-synonyms', ['14-18'], '🌫️', 'C2', {
        en: { word: 'ambiguity' },
        es: { word: 'ambigüedad', gender: 'F', article: 'la', audioSuffix: 'ambiguedad' },
        fr: { word: 'ambiguïté', gender: 'F', article: 'l\'', audioSuffix: 'ambiguite' },
        hi: { word: 'अस्पष्टता', audioSuffix: 'aspashtata' }
    }, {
        en: 'the quality of having more than one possible meaning',
        hi: 'एक से अधिक संभावित अर्थ होने का गुण',
        es: 'la cualidad de tener más de un significado posible',
        fr: 'la qualité d\'avoir plus d\'un sens possible',
        ar: 'the quality of having more than one possible meaning',
        de: 'the quality of having more than one possible meaning'
    }, { setId: 'c2-set-01' }),
];
