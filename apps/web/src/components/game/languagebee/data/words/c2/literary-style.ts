// @languagebee-mode
/**
 * LanguageBee — C2 Literary Style (3 × 4 = 12 entries)
 * Age bands: 14-17 | CEFR: C2 — Mastery | Set: c2-set-01
 * Teen-safe, near-native vocabulary — literary register.
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from '../a1/helpers';
export const C2_LITERARY_STYLE_WORDS: LangWord[] = [
    ...concept4('c2-lit-metaphor', 'literary-style', ['14-18'], '🌅', 'C2', {
        en: { word: 'metaphor' },
        es: { word: 'metáfora', gender: 'F', article: 'la' },
        fr: { word: 'métaphore', gender: 'F', article: 'la', audioSuffix: 'metaphore' },
        hi: { word: 'रूपक', audioSuffix: 'rupak' }
    }, {
        en: 'a figure of speech describing one thing as if it were another',
        hi: 'एक अलंकार जो एक वस्तु को दूसरी के रूप में वर्णित करता है',
        es: 'una figura retórica que describe algo como si fuera otra cosa',
        fr: 'une figure de style décrivant une chose comme si elle en était une autre',
        ar: 'a figure of speech describing one thing as if it were another',
        de: 'a figure of speech describing one thing as if it were another'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-lit-allegory', 'literary-style', ['14-18'], '🗝️', 'C2', {
        en: { word: 'allegory' },
        es: { word: 'alegoría', gender: 'F', article: 'la' },
        fr: { word: 'allégorie', gender: 'F', article: 'l\'', audioSuffix: 'allegorie' },
        hi: { word: 'अन्योक्ति', audioSuffix: 'anyokti' }
    }, {
        en: 'a story whose characters and events stand for hidden meanings',
        hi: 'एक कथा जिसके पात्र और घटनाएँ छिपे अर्थों का प्रतिनिधित्व करते हैं',
        es: 'un relato cuyos personajes y hechos representan significados ocultos',
        fr: 'un récit dont les personnages et événements représentent des sens cachés',
        ar: 'a story whose characters and events stand for hidden meanings',
        de: 'a story whose characters and events stand for hidden meanings'
    }, { setId: 'c2-set-01' }),
    ...concept4('c2-lit-prose', 'literary-style', ['14-18'], '✍️', 'C2', {
        en: { word: 'prose' },
        es: { word: 'prosa', gender: 'F', article: 'la' },
        fr: { word: 'prose', gender: 'F', article: 'la' },
        hi: { word: 'गद्य', audioSuffix: 'gadya' }
    }, {
        en: 'ordinary written language without metrical verse structure',
        hi: 'छंदबद्ध संरचना के बिना लिखी गई सामान्य भाषा',
        es: 'el lenguaje escrito común, sin estructura métrica en verso',
        fr: 'le langage écrit ordinaire, sans structure métrique en vers',
        ar: 'ordinary written language without metrical verse structure',
        de: 'ordinary written language without metrical verse structure'
    }, { setId: 'c2-set-01' }),
];
