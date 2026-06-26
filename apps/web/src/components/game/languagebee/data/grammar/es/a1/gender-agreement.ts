// @languagebee-mode
import type { GrammarConcept } from '../../../../types/languageBeeGrammar';

export const esA1GenderAgreement: GrammarConcept[] = [
  {
    schemaVersion: 1,
    conceptId: 'grammar-es-a1-gender-agreement',
    topic: 'gender-agreement',
    cefr: 'A1',
    targetLanguage: 'es',
    ageBands: ['8-10', '11-13', '14-18'],
    title: { en: 'Noun and adjective agreement', es: 'Concordancia entre sustantivo y adjetivo', fr: 'Accord entre nom et adjectif', de: 'Übereinstimmung von Nomen und Adjektiv', hi: 'संज्ञा और विशेषण का मेल' },
    explanation: { en: 'In Spanish, articles and adjectives match the noun. Match masculine or feminine, and singular or plural: el gato negro, la casa blanca, los libros nuevos, las flores rojas.', es: 'En español, los artículos y los adjetivos concuerdan con el sustantivo. Coinciden en masculino o femenino, y singular o plural: el gato negro, la casa blanca, los libros nuevos, las flores rojas.', fr: 'En espagnol, les articles et les adjectifs vont avec le nom. Ils suivent le masculin ou le féminin, et le singulier ou le pluriel : el gato negro, la casa blanca, los libros nuevos, las flores rojas.', de: 'Im Spanischen passen Artikel und Adjektive zum Nomen. Sie folgen maskulin oder feminin, Singular oder Plural: el gato negro, la casa blanca, los libros nuevos, las flores rojas.', hi: 'स्पैनिश में articles और adjectives noun से मेल खाते हैं। masculine या feminine, और singular या plural मिलते हैं: el gato negro, la casa blanca, los libros nuevos, las flores rojas।' },
    examples: [
      { id: 'ex-1', target: 'El gato negro duerme.' },
      { id: 'ex-2', target: 'La casa blanca es grande.' },
      { id: 'ex-3', target: 'Los libros nuevos están aquí.' },
      { id: 'ex-4', target: 'Las flores rojas son bonitas.' },
    ],
    practice: [
      { id: 'gender-agreement-1', prompt: { en: 'Choose the matching adjective: el gato ____', es: 'Elige el adjetivo que concuerda: el gato ____', fr: 'Choisis l’adjectif qui va avec : el gato ____', de: 'Wähle das passende Adjektiv: el gato ____', hi: 'मेल खाने वाला विशेषण चुनो: el gato ____' }, answer: 'negro', distractors: ['negra', 'negros'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-2', prompt: { en: 'Choose the matching adjective: la casa ____', es: 'Elige el adjetivo que concuerda: la casa ____', fr: 'Choisis l’adjectif qui va avec : la casa ____', de: 'Wähle das passende Adjektiv: la casa ____', hi: 'मेल खाने वाला विशेषण चुनो: la casa ____' }, answer: 'blanca', distractors: ['blanco', 'blancas'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-3', prompt: { en: 'Choose the matching adjective: los libros ____', es: 'Elige el adjetivo que concuerda: los libros ____', fr: 'Choisis l’adjectif qui va avec : los libros ____', de: 'Wähle das passende Adjektiv: los libros ____', hi: 'मेल खाने वाला विशेषण चुनो: los libros ____' }, answer: 'nuevos', distractors: ['nuevo', 'nueva'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-4', prompt: { en: 'Choose the matching adjective: las flores ____', es: 'Elige el adjetivo que concuerda: las flores ____', fr: 'Choisis l’adjectif qui va avec : las flores ____', de: 'Wähle das passende Adjektiv: las flores ____', hi: 'मेल खाने वाला विशेषण चुनो: las flores ____' }, answer: 'rojas', distractors: ['rojo', 'roja'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-5', prompt: { en: 'Choose the matching article: ____ perro pequeño', es: 'Elige el artículo que concuerda: ____ perro pequeño', fr: 'Choisis l’article qui va avec : ____ perro pequeño', de: 'Wähle den passenden Artikel: ____ perro pequeño', hi: 'मेल खाने वाला article चुनो: ____ perro pequeño' }, answer: 'el', distractors: ['la', 'las'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-6', prompt: { en: 'Choose the matching article: ____ niñas felices', es: 'Elige el artículo que concuerda: ____ niñas felices', fr: 'Choisis l’article qui va avec : ____ niñas felices', de: 'Wähle den passenden Artikel: ____ niñas felices', hi: 'मेल खाने वाला article चुनो: ____ niñas felices' }, answer: 'las', distractors: ['la', 'los'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-7', prompt: { en: 'Choose the matching adjective: una mesa ____', es: 'Elige el adjetivo que concuerda: una mesa ____', fr: 'Choisis l’adjectif qui va avec : una mesa ____', de: 'Wähle das passende Adjektiv: una mesa ____', hi: 'मेल खाने वाला विशेषण चुनो: una mesa ____' }, answer: 'pequeña', distractors: ['pequeño', 'pequeños'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-8', prompt: { en: 'Choose the matching adjective: unos zapatos ____', es: 'Elige el adjetivo que concuerda: unos zapatos ____', fr: 'Choisis l’adjectif qui va avec : unos zapatos ____', de: 'Wähle das passende Adjektiv: unos zapatos ____', hi: 'मेल खाने वाला विशेषण चुनो: unos zapatos ____' }, answer: 'limpios', distractors: ['limpio', 'limpias'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-9', prompt: { en: 'Choose the matching adjective: el coche ____', es: 'Elige el adjetivo que concuerda: el coche ____', fr: 'Choisis l’adjectif qui va avec : el coche ____', de: 'Wähle das passende Adjektiv: el coche ____', hi: 'मेल खाने वाला विशेषण चुनो: el coche ____' }, answer: 'rápido', distractors: ['rápida', 'rápidos'], mistakeType: 'gender-article' },
      { id: 'gender-agreement-10', prompt: { en: 'Choose the matching adjective: las sillas ____', es: 'Elige el adjetivo que concuerda: las sillas ____', fr: 'Choisis l’adjectif qui va avec : las sillas ____', de: 'Wähle das passende Adjektiv: las sillas ____', hi: 'मेल खाने वाला विशेषण चुनो: las sillas ____' }, answer: 'altas', distractors: ['alta', 'altos'], mistakeType: 'gender-article' },
    ],
  },
];