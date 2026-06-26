// @languagebee-mode
import type { GrammarConcept } from '../../../../types/languageBeeGrammar';

export const esA1PresentSimple: GrammarConcept[] = [
  {
    schemaVersion: 1,
    conceptId: 'grammar-es-a1-present-simple',
    topic: 'present-simple',
    cefr: 'A1',
    targetLanguage: 'es',
    ageBands: ['8-10', '11-13', '14-18'],
    title: { en: 'Regular verbs in the present', es: 'Verbos regulares en presente', fr: 'Verbes réguliers au présent', de: 'Regelmäßige Verben im Präsens', hi: 'वर्तमान काल में नियमित क्रियाएँ' },
    explanation: { en: 'Regular Spanish verbs change their ending in the present. AR verbs use endings like hablo, hablas, habla. ER verbs use como, comes, come. IR verbs use vivo, vives, vive.', es: 'Los verbos regulares en español cambian su terminación en presente. Los verbos AR usan formas como hablo, hablas, habla. Los verbos ER usan como, comes, come. Los verbos IR usan vivo, vives, vive.', fr: 'Les verbes réguliers espagnols changent de terminaison au présent. Les verbes AR utilisent hablo, hablas, habla. Les verbes ER utilisent como, comes, come. Les verbes IR utilisent vivo, vives, vive.', de: 'Regelmäßige spanische Verben ändern ihre Endung im Präsens. AR-Verben nutzen Formen wie hablo, hablas, habla. ER-Verben nutzen como, comes, come. IR-Verben nutzen vivo, vives, vive.', hi: 'स्पैनिश में नियमित क्रियाएँ वर्तमान काल में अपना अंत बदलती हैं। AR क्रियाएँ hablo, hablas, habla जैसी होती हैं। ER क्रियाएँ como, comes, come जैसी होती हैं। IR क्रियाएँ vivo, vives, vive जैसी होती हैं।' },
    examples: [
      { id: 'ex-1', target: 'Yo hablo español.' },
      { id: 'ex-2', target: 'Tú comes pan.' },
      { id: 'ex-3', target: 'Ella vive en Sevilla.' },
      { id: 'ex-4', target: 'Nosotros estudiamos juntos.' },
    ],
    practice: [
      { id: 'present-simple-1', prompt: { en: 'Choose the verb that fits: Yo ____ español.', es: 'Elige el verbo que encaja: Yo ____ español.', fr: 'Choisis le verbe qui convient : Yo ____ español.', de: 'Wähle das passende Verb: Yo ____ español.', hi: 'मेल खाने वाली क्रिया चुनो: Yo ____ español.' }, answer: 'hablo', distractors: ['hablas', 'habla', 'hablamos'], mistakeType: 'recall' },
      { id: 'present-simple-2', prompt: { en: 'Choose the verb that fits: Tú ____ en clase.', es: 'Elige el verbo que encaja: Tú ____ en clase.', fr: 'Choisis le verbe qui convient : Tú ____ en clase.', de: 'Wähle das passende Verb: Tú ____ en clase.', hi: 'मेल खाने वाली क्रिया चुनो: Tú ____ en clase.' }, answer: 'estudias', distractors: ['estudio', 'estudia', 'estudiamos'], mistakeType: 'recall' },
      { id: 'present-simple-3', prompt: { en: 'Choose the verb that fits: Ella ____ una carta.', es: 'Elige el verbo que encaja: Ella ____ una carta.', fr: 'Choisis le verbe qui convient : Ella ____ una carta.', de: 'Wähle das passende Verb: Ella ____ una carta.', hi: 'मेल खाने वाली क्रिया चुनो: Ella ____ una carta.' }, answer: 'escribe', distractors: ['escribo', 'escribes', 'escriben'], mistakeType: 'recall' },
      { id: 'present-simple-4', prompt: { en: 'Choose the verb that fits: Nosotros ____ agua.', es: 'Elige el verbo que encaja: Nosotros ____ agua.', fr: 'Choisis le verbe qui convient : Nosotros ____ agua.', de: 'Wähle das passende Verb: Nosotros ____ agua.', hi: 'मेल खाने वाली क्रिया चुनो: Nosotros ____ agua.' }, answer: 'bebemos', distractors: ['bebo', 'bebes', 'beben'], mistakeType: 'recall' },
      { id: 'present-simple-5', prompt: { en: 'Choose the verb that fits: Vosotros ____ el libro.', es: 'Elige el verbo que encaja: Vosotros ____ el libro.', fr: 'Choisis le verbe qui convient : Vosotros ____ el libro.', de: 'Wähle das passende Verb: Vosotros ____ el libro.', hi: 'मेल खाने वाली क्रिया चुनो: Vosotros ____ el libro.' }, answer: 'leéis', distractors: ['leo', 'lees', 'leen'], mistakeType: 'recall' },
      { id: 'present-simple-6', prompt: { en: 'Choose the verb that fits: Ellos ____ en Madrid.', es: 'Elige el verbo que encaja: Ellos ____ en Madrid.', fr: 'Choisis le verbe qui convient : Ellos ____ en Madrid.', de: 'Wähle das passende Verb: Ellos ____ en Madrid.', hi: 'मेल खाने वाली क्रिया चुनो: Ellos ____ en Madrid.' }, answer: 'viven', distractors: ['vivo', 'vives', 'vive'], mistakeType: 'recall' },
      { id: 'present-simple-7', prompt: { en: 'Choose the verb that fits: Yo ____ la puerta.', es: 'Elige el verbo que encaja: Yo ____ la puerta.', fr: 'Choisis le verbe qui convient : Yo ____ la puerta.', de: 'Wähle das passende Verb: Yo ____ la puerta.', hi: 'मेल खाने वाली क्रिया चुनो: Yo ____ la puerta.' }, answer: 'abro', distractors: ['abres', 'abre', 'abrimos'], mistakeType: 'recall' },
      { id: 'present-simple-8', prompt: { en: 'Choose the verb that fits: Ustedes ____ mucho.', es: 'Elige el verbo que encaja: Ustedes ____ mucho.', fr: 'Choisis le verbe qui convient : Ustedes ____ mucho.', de: 'Wähle das passende Verb: Ustedes ____ mucho.', hi: 'मेल खाने वाली क्रिया चुनो: Ustedes ____ mucho.' }, answer: 'trabajan', distractors: ['trabajo', 'trabajas', 'trabaja'], mistakeType: 'recall' },
      { id: 'present-simple-9', prompt: { en: 'Choose the verb that fits: Marta ____ una manzana.', es: 'Elige el verbo que encaja: Marta ____ una manzana.', fr: 'Choisis le verbe qui convient : Marta ____ una manzana.', de: 'Wähle das passende Verb: Marta ____ una manzana.', hi: 'मेल खाने वाली क्रिया चुनो: Marta ____ una manzana.' }, answer: 'come', distractors: ['como', 'comes', 'comen'], mistakeType: 'recall' },
      { id: 'present-simple-10', prompt: { en: 'Choose the verb that fits: Ana y yo ____ la lección.', es: 'Elige el verbo que encaja: Ana y yo ____ la lección.', fr: 'Choisis le verbe qui convient : Ana y yo ____ la lección.', de: 'Wähle das passende Verb: Ana y yo ____ la lección.', hi: 'मेल खाने वाली क्रिया चुनो: Ana y yo ____ la lección.' }, answer: 'comprendemos', distractors: ['comprendo', 'comprendes', 'comprenden'], mistakeType: 'recall' },
    ],
  },
];