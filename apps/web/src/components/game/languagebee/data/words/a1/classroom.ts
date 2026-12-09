// @languagebee-mode
/**
 * LanguageBee — A1 Classroom (8 concepts × 4 languages = 32 entries)
 *
 * Languages: en | es | fr | hi
 * Age bands: 3-5, 5-7
 */
import type { LangWord } from '../../../types/languageBeeLanguage';
import { concept4 } from './helpers';
export const A1_CLASSROOM_WORDS: LangWord[] = [
    ...concept4('a1-class-book', 'classroom', ['3-5', '6-7'], '📚', 'A1', {
        en: { word: 'book' },
        es: { word: 'libro', gender: 'M', article: 'el' },
        fr: { word: 'livre', gender: 'M', article: 'le' },
        hi: { word: 'किताब', audioSuffix: 'kitaab' }
    }, {
        en: 'many pages with words and pictures that you read',
        hi: 'शब्दों और चित्रों वाले कई पन्नों की वस्तु जो पढ़ी जाती है',
        es: 'muchas páginas con palabras e imágenes que lees',
        fr: 'de nombreuses pages avec des mots et des images que tu lis',
        ar: 'many pages with words and pictures that you read',
        de: 'many pages with words and pictures that you read'
    }),
    ...concept4('a1-class-pencil', 'classroom', ['3-5', '6-7'], '✏️', 'A1', {
        en: { word: 'pencil' },
        es: { word: 'lápiz', gender: 'M', article: 'el', audioSuffix: 'lapiz' },
        fr: { word: 'crayon', gender: 'M', article: 'le' },
        hi: { word: 'पेंसिल', audioSuffix: 'pencil' }
    }, {
        en: 'a thin stick you use to write and draw',
        hi: 'लिखने और चित्र बनाने के लिए पतली छड़ी',
        es: 'un útil de madera con mina que usas para escribir y dibujar',
        fr: 'un bâton fin que tu utilises pour écrire et dessiner',
        ar: 'a thin stick you use to write and draw',
        de: 'a thin stick you use to write and draw'
    }),
    ...concept4('a1-class-school', 'classroom', ['3-5', '6-7'], '🏫', 'A1', {
        en: { word: 'school' },
        es: { word: 'escuela', gender: 'F', article: 'la' },
        fr: { word: 'école', gender: 'F', article: "l'", audioSuffix: 'ecole' },
        hi: { word: 'स्कूल', audioSuffix: 'school' }
    }, {
        en: 'a place where children go to learn',
        hi: 'वह स्थान जहाँ बच्चे सीखने जाते हैं',
        es: 'un lugar donde los niños van a aprender',
        fr: 'un endroit où les enfants vont pour apprendre',
        ar: 'a place where children go to learn',
        de: 'a place where children go to learn'
    }),
    ...concept4('a1-class-teacher', 'classroom', ['3-5', '6-7'], '👩‍🏫', 'A1', {
        en: { word: 'teacher' },
        es: { word: 'maestro', gender: 'M', article: 'el' },
        fr: { word: 'professeur', gender: 'M', article: 'le' },
        hi: { word: 'शिक्षक', audioSuffix: 'shikshak' }
    }, {
        en: 'a person who helps children learn at school',
        hi: 'वह व्यक्ति जो स्कूल में बच्चों को सीखने में मदद करता है',
        es: 'una persona que ayuda a los niños a aprender en la escuela',
        fr: "une personne qui aide les enfants à apprendre à l'école",
        ar: 'a person who helps children learn at school',
        de: 'a person who helps children learn at school'
    }),
    ...concept4('a1-class-chair', 'classroom', ['3-5', '6-7'], '🪑', 'A1', {
        en: { word: 'chair' },
        es: { word: 'silla', gender: 'F', article: 'la' },
        fr: { word: 'chaise', gender: 'F', article: 'la' },
        hi: { word: 'कुर्सी', audioSuffix: 'kursi' }
    }, {
        en: 'a seat with a back that you sit on',
        hi: 'पीठ वाली वह वस्तु जिस पर आप बैठते हैं',
        es: 'un asiento con respaldo en el que te sientas',
        fr: 'un siège avec un dossier sur lequel tu t\'assieds',
        ar: 'a seat with a back that you sit on',
        de: 'a seat with a back that you sit on'
    }),
    ...concept4('a1-class-table', 'classroom', ['3-5', '6-7'], '🛒', 'A1', {
        en: { word: 'table' },
        es: { word: 'mesa', gender: 'F', article: 'la' },
        fr: { word: 'table', gender: 'F', article: 'la' },
        hi: { word: 'मेज़', audioSuffix: 'mez' }
    }, {
        en: 'a flat surface with legs where you work and eat',
        hi: 'पैरों वाली समतल सतह जहाँ काम और खाना होता है',
        es: 'una superficie plana con patas donde trabajas y comes',
        fr: 'une surface plate avec des pieds où tu travailles et manges',
        ar: 'a flat surface with legs where you work and eat',
        de: 'a flat surface with legs where you work and eat'
    }),
    ...concept4('a1-class-bag', 'classroom', ['3-5', '6-7'], '🎒', 'A1', {
        en: { word: 'bag' },
        es: { word: 'mochila', gender: 'F', article: 'la' },
        fr: { word: 'cartable', gender: 'M', article: 'le' },
        hi: { word: 'बस्ता', audioSuffix: 'basta' }
    }, {
        en: 'something you carry your school things in',
        hi: 'स्कूल का सामान रखने और ले जाने की वस्तु',
        es: 'algo en lo que llevas tus cosas de la escuela',
        fr: 'quelque chose dans lequel tu portes tes affaires de l\'école',
        ar: 'something you carry your school things in',
        de: 'something you carry your school things in'
    }),
    ...concept4('a1-class-pen', 'classroom', ['3-5', '6-7'], '🖊️', 'A1', {
        en: { word: 'pen' },
        es: { word: 'bolígrafo', gender: 'M', article: 'el', audioSuffix: 'boligrafo' },
        fr: { word: 'stylo', gender: 'M', article: 'le' },
        hi: { word: 'कलम', audioSuffix: 'kalam' }
    }, {
        en: 'a writing tool filled with ink',
        hi: 'स्याही भरा लिखने का उपकरण',
        es: 'una herramienta de escritura llena de tinta',
        fr: "un outil d'écriture rempli d'encre",
        ar: 'a writing tool filled with ink',
        de: 'a writing tool filled with ink'
    }),
];
