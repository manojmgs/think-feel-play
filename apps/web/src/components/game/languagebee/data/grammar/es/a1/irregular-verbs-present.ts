// @languagebee-mode
import type { GrammarConcept } from '../../../../types/languageBeeGrammar';

export const esA1IrregularVerbsPresent: GrammarConcept[] = [
  {
    schemaVersion: 1,
    conceptId: 'grammar-es-a1-irregular-verbs-present',
    topic: 'irregular-verbs-present',
    cefr: 'A1',
    targetLanguage: 'es',
    ageBands: ['8-10', '11-13', '14-18'],
    title: { en: 'Common irregular verbs in the present', es: 'Verbos irregulares comunes en presente', fr: 'Verbes irréguliers courants au présent', de: 'Häufige unregelmäßige Verben im Präsens', hi: 'वर्तमान काल में सामान्य अनियमित क्रियाएँ' },
    explanation: { en: 'Some very common Spanish verbs have special present forms. Learn them as friendly patterns: tengo, voy, hago, quiero, puedo, vengo, digo, pongo.', es: 'Algunos verbos muy comunes en español tienen formas especiales en presente. Apréndelos como patrones amigables: tengo, voy, hago, quiero, puedo, vengo, digo, pongo.', fr: 'Certains verbes très courants en espagnol ont des formes spéciales au présent. Apprends-les comme des modèles utiles : tengo, voy, hago, quiero, puedo, vengo, digo, pongo.', de: 'Einige sehr häufige spanische Verben haben besondere Präsensformen. Lerne sie als hilfreiche Muster: tengo, voy, hago, quiero, puedo, vengo, digo, pongo.', hi: 'स्पैनिश की कुछ बहुत सामान्य क्रियाओं के वर्तमान काल में खास रूप होते हैं। इन्हें आसान पैटर्न की तरह सीखो: tengo, voy, hago, quiero, puedo, vengo, digo, pongo।' },
    examples: [
      { id: 'ex-1', target: 'Yo tengo un perro.' },
      { id: 'ex-2', target: 'Tú vas al parque.' },
      { id: 'ex-3', target: 'Ella hace la tarea.' },
      { id: 'ex-4', target: 'Nosotros podemos jugar.' },
    ],
    practice: [
      { id: 'irregular-verbs-present-1', prompt: { en: 'Choose the verb form: Yo ____ un perro.', es: 'Elige la forma verbal: Yo ____ un perro.', fr: 'Choisis la forme du verbe : Yo ____ un perro.', de: 'Wähle die Verbform: Yo ____ un perro.', hi: 'क्रिया रूप चुनो: Yo ____ un perro.' }, answer: 'tengo', distractors: ['tienes', 'tiene', 'teno'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-2', prompt: { en: 'Choose the verb form: Tú ____ al parque.', es: 'Elige la forma verbal: Tú ____ al parque.', fr: 'Choisis la forme du verbe : Tú ____ al parque.', de: 'Wähle die Verbform: Tú ____ al parque.', hi: 'क्रिया रूप चुनो: Tú ____ al parque.' }, answer: 'vas', distractors: ['voy', 'va', 'vamos'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-3', prompt: { en: 'Choose the verb form: Ella ____ la tarea.', es: 'Elige la forma verbal: Ella ____ la tarea.', fr: 'Choisis la forme du verbe : Ella ____ la tarea.', de: 'Wähle die Verbform: Ella ____ la tarea.', hi: 'क्रिया रूप चुनो: Ella ____ la tarea.' }, answer: 'hace', distractors: ['hago', 'haces', 'hacen'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-4', prompt: { en: 'Choose the verb form: Nosotros ____ agua.', es: 'Elige la forma verbal: Nosotros ____ agua.', fr: 'Choisis la forme du verbe : Nosotros ____ agua.', de: 'Wähle die Verbform: Nosotros ____ agua.', hi: 'क्रिया रूप चुनो: Nosotros ____ agua.' }, answer: 'queremos', distractors: ['quiero', 'quiere', 'quieren'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-5', prompt: { en: 'Choose the verb form: Vosotros ____ jugar.', es: 'Elige la forma verbal: Vosotros ____ jugar.', fr: 'Choisis la forme du verbe : Vosotros ____ jugar.', de: 'Wähle die Verbform: Vosotros ____ jugar.', hi: 'क्रिया रूप चुनो: Vosotros ____ jugar.' }, answer: 'podéis', distractors: ['puedo', 'puede', 'poden'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-6', prompt: { en: 'Choose the verb form: Ellos ____ a clase.', es: 'Elige la forma verbal: Ellos ____ a clase.', fr: 'Choisis la forme du verbe : Ellos ____ a clase.', de: 'Wähle die Verbform: Ellos ____ a clase.', hi: 'क्रिया रूप चुनो: Ellos ____ a clase.' }, answer: 'vienen', distractors: ['vengo', 'vienes', 'veno'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-7', prompt: { en: 'Choose the verb form: Usted ____ la verdad.', es: 'Elige la forma verbal: Usted ____ la verdad.', fr: 'Choisis la forme du verbe : Usted ____ la verdad.', de: 'Wähle die Verbform: Usted ____ la verdad.', hi: 'क्रिया रूप चुनो: Usted ____ la verdad.' }, answer: 'dice', distractors: ['digo', 'dices', 'dico'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-8', prompt: { en: 'Choose the verb form: Yo ____ la mochila aquí.', es: 'Elige la forma verbal: Yo ____ la mochila aquí.', fr: 'Choisis la forme du verbe : Yo ____ la mochila aquí.', de: 'Wähle die Verbform: Yo ____ la mochila aquí.', hi: 'क्रिया रूप चुनो: Yo ____ la mochila aquí.' }, answer: 'pongo', distractors: ['pones', 'pone', 'pono'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-9', prompt: { en: 'Choose the verb form: Ustedes ____ libros.', es: 'Elige la forma verbal: Ustedes ____ libros.', fr: 'Choisis la forme du verbe : Ustedes ____ libros.', de: 'Wähle die Verbform: Ustedes ____ libros.', hi: 'क्रिया रूप चुनो: Ustedes ____ libros.' }, answer: 'tienen', distractors: ['tengo', 'tienes', 'tiene'], mistakeType: 'recall' },
      { id: 'irregular-verbs-present-10', prompt: { en: 'Choose the verb form: María ____ leer.', es: 'Elige la forma verbal: María ____ leer.', fr: 'Choisis la forme du verbe : María ____ leer.', de: 'Wähle die Verbform: María ____ leer.', hi: 'क्रिया रूप चुनो: María ____ leer.' }, answer: 'quiere', distractors: ['quiero', 'quieres', 'quieren'], mistakeType: 'recall' },
    ],
  },
];