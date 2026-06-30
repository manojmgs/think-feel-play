// @languagebee-mode
/**
 * LanguageBee — C2 Cultural Subtext (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — cultural register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_CULTURAL_SUBTEXT_WORDS: LangWord[] = [
    ...concept4('c2-cul-subtext', 'cultural-subtext', ['14-18'], '🫥', 'C2', {
        en: { word: 'subtext' },
        es: { word: 'subtexto', gender: 'M', article: 'el' },
        fr: { word: 'sous-texte', gender: 'M', article: 'le', audioSuffix: 'sous_texte' },
        hi: { word: 'अंतर्निहित अर्थ', audioSuffix: 'antarnihit-arth' }
    }, {
        en: 'an underlying meaning not stated directly in words',
        hi: 'शब्दों में सीधे न कहा गया अंतर्निहित अर्थ',
        es: 'un significado subyacente que no se expresa directamente en palabras',
        fr: 'un sens sous-jacent qui n\'est pas exprimé directement par les mots',
        ar: 'an underlying meaning not stated directly in words',
        de: 'an underlying meaning not stated directly in words'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-cul-etiquette', 'cultural-subtext', ['14-18'], '🎩', 'C2', {
        en: { word: 'etiquette' },
        es: { word: 'etiqueta', gender: 'F', article: 'la' },
        fr: { word: 'étiquette', gender: 'F', article: 'l\'', audioSuffix: 'etiquette' },
        hi: { word: 'शिष्टाचार', audioSuffix: 'shishtachaar' }
    }, {
        en: 'the customary code of polite behaviour in a society',
        hi: 'किसी समाज में विनम्र व्यवहार की प्रचलित आचार-संहिता',
        es: 'el código habitual de comportamiento cortés en una sociedad',
        fr: 'le code habituel de comportement poli dans une société',
        ar: 'the customary code of polite behaviour in a society',
        de: 'the customary code of polite behaviour in a society'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-cul-taboo', 'cultural-subtext', ['14-18'], '🚫', 'C2', {
        en: { word: 'taboo' },
        es: { word: 'tabú', gender: 'M', article: 'el' },
        fr: { word: 'tabou', gender: 'M', article: 'le' },
        hi: { word: 'वर्जना', audioSuffix: 'varjana' }
    }, {
        en: 'something prohibited or avoided by social or cultural custom',
        hi: 'सामाजिक या सांस्कृतिक प्रथा द्वारा निषिद्ध या वर्जित कोई बात',
        es: 'algo prohibido o evitado por costumbre social o cultural',
        fr: 'quelque chose d\'interdit ou évité par coutume sociale ou culturelle',
        ar: 'something prohibited or avoided by social or cultural custom',
        de: 'something prohibited or avoided by social or cultural custom'
    }, { setId: 'c2-set-01' }),
];
