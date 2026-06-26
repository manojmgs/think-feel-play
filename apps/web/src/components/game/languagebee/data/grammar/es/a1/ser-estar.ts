// @languagebee-mode
import type { GrammarConcept } from '../../../../types/languageBeeGrammar';

export const esA1SerEstar: GrammarConcept[] = [
  {
    schemaVersion: 1,
    conceptId: 'grammar-es-a1-ser-estar',
    topic: 'ser-estar',
    cefr: 'A1',
    targetLanguage: 'es',
    ageBands: ['8-10', '11-13', '14-18'],
    title: { en: 'Ser and estar in the present', es: 'Ser y estar en presente', fr: 'Ser et estar au présent', de: 'Ser und estar im Präsens', hi: 'वर्तमान काल में ser और estar' },
    explanation: { en: 'Use ser for identity, origin, jobs, traits, and time. Use estar for place and current state: soy estudiante, estoy en casa, somos de España, están felices.', es: 'Usa ser para identidad, origen, profesión, rasgos y hora. Usa estar para lugar y estado actual: soy estudiante, estoy en casa, somos de España, están felices.', fr: 'Utilise ser pour identité, origine, métier, traits et heure. Utilise estar pour lieu et état actuel : soy estudiante, estoy en casa, somos de España, están felices.', de: 'Nutze ser für Identität, Herkunft, Beruf, Eigenschaften und Uhrzeit. Nutze estar für Ort und aktuellen Zustand: soy estudiante, estoy en casa, somos de España, están felices.', hi: 'पहचान, मूल स्थान, काम, गुण और समय के लिए ser उपयोग करो। जगह और अभी की स्थिति के लिए estar उपयोग करो: soy estudiante, estoy en casa, somos de España, están felices।' },
    examples: [
      { id: 'ex-1', target: 'Yo soy estudiante.' },
      { id: 'ex-2', target: 'Tú estás en casa.' },
      { id: 'ex-3', target: 'Nosotros somos de España.' },
      { id: 'ex-4', target: 'Ellas están felices.' },
    ],
    practice: [
      { id: 'ser-estar-1', prompt: { en: 'Choose the verb that fits: Yo ____ de México.', es: 'Elige el verbo que encaja: Yo ____ de México.', fr: 'Choisis le verbe qui convient : Yo ____ de México.', de: 'Wähle das passende Verb: Yo ____ de México.', hi: 'मेल खाने वाली क्रिया चुनो: Yo ____ de México.' }, answer: 'soy', distractors: ['estoy', 'eres', 'es'], mistakeType: 'meaning' },
      { id: 'ser-estar-2', prompt: { en: 'Choose the verb that fits: Tú ____ en la escuela.', es: 'Elige el verbo que encaja: Tú ____ en la escuela.', fr: 'Choisis le verbe qui convient : Tú ____ en la escuela.', de: 'Wähle das passende Verb: Tú ____ en la escuela.', hi: 'मेल खाने वाली क्रिया चुनो: Tú ____ en la escuela.' }, answer: 'estás', distractors: ['eres', 'estoy', 'está'], mistakeType: 'meaning' },
      { id: 'ser-estar-3', prompt: { en: 'Choose the verb that fits: Ella ____ doctora.', es: 'Elige el verbo que encaja: Ella ____ doctora.', fr: 'Choisis le verbe qui convient : Ella ____ doctora.', de: 'Wähle das passende Verb: Ella ____ doctora.', hi: 'मेल खाने वाली क्रिया चुनो: Ella ____ doctora.' }, answer: 'es', distractors: ['está', 'soy', 'son'], mistakeType: 'meaning' },
      { id: 'ser-estar-4', prompt: { en: 'Choose the verb that fits: Nosotros ____ en el parque.', es: 'Elige el verbo que encaja: Nosotros ____ en el parque.', fr: 'Choisis le verbe qui convient : Nosotros ____ en el parque.', de: 'Wähle das passende Verb: Nosotros ____ en el parque.', hi: 'मेल खाने वाली क्रिया चुनो: Nosotros ____ en el parque.' }, answer: 'estamos', distractors: ['somos', 'estoy', 'están'], mistakeType: 'meaning' },
      { id: 'ser-estar-5', prompt: { en: 'Choose the verb that fits: Vosotros ____ altos.', es: 'Elige el verbo que encaja: Vosotros ____ altos.', fr: 'Choisis le verbe qui convient : Vosotros ____ altos.', de: 'Wähle das passende Verb: Vosotros ____ altos.', hi: 'मेल खाने वाली क्रिया चुनो: Vosotros ____ altos.' }, answer: 'sois', distractors: ['estáis', 'somos', 'son'], mistakeType: 'meaning' },
      { id: 'ser-estar-6', prompt: { en: 'Choose the verb that fits: Ellos ____ cansados hoy.', es: 'Elige el verbo que encaja: Ellos ____ cansados hoy.', fr: 'Choisis le verbe qui convient : Ellos ____ cansados hoy.', de: 'Wähle das passende Verb: Ellos ____ cansados hoy.', hi: 'मेल खाने वाली क्रिया चुनो: Ellos ____ cansados hoy.' }, answer: 'están', distractors: ['son', 'está', 'estamos'], mistakeType: 'meaning' },
      { id: 'ser-estar-7', prompt: { en: 'Choose the verb that fits: La clase ____ a las nueve.', es: 'Elige el verbo que encaja: La clase ____ a las nueve.', fr: 'Choisis le verbe qui convient : La clase ____ a las nueve.', de: 'Wähle das passende Verb: La clase ____ a las nueve.', hi: 'मेल खाने वाली क्रिया चुनो: La clase ____ a las nueve.' }, answer: 'es', distractors: ['está', 'eres', 'son'], mistakeType: 'meaning' },
      { id: 'ser-estar-8', prompt: { en: 'Choose the verb that fits: Yo ____ feliz hoy.', es: 'Elige el verbo que encaja: Yo ____ feliz hoy.', fr: 'Choisis le verbe qui convient : Yo ____ feliz hoy.', de: 'Wähle das passende Verb: Yo ____ feliz hoy.', hi: 'मेल खाने वाली क्रिया चुनो: Yo ____ feliz hoy.' }, answer: 'estoy', distractors: ['soy', 'estás', 'está'], mistakeType: 'meaning' },
      { id: 'ser-estar-9', prompt: { en: 'Choose the verb that fits: Ustedes ____ profesores.', es: 'Elige el verbo que encaja: Ustedes ____ profesores.', fr: 'Choisis le verbe qui convient : Ustedes ____ profesores.', de: 'Wähle das passende Verb: Ustedes ____ profesores.', hi: 'मेल खाने वाली क्रिया चुनो: Ustedes ____ profesores.' }, answer: 'son', distractors: ['están', 'es', 'somos'], mistakeType: 'meaning' },
      { id: 'ser-estar-10', prompt: { en: 'Choose the verb that fits: Tú ____ cerca de la puerta.', es: 'Elige el verbo que encaja: Tú ____ cerca de la puerta.', fr: 'Choisis le verbe qui convient : Tú ____ cerca de la puerta.', de: 'Wähle das passende Verb: Tú ____ cerca de la puerta.', hi: 'मेल खाने वाली क्रिया चुनो: Tú ____ cerca de la puerta.' }, answer: 'estás', distractors: ['eres', 'estoy', 'están'], mistakeType: 'recall' },
    ],
  },
];