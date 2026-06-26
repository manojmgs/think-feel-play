// @languagebee-mode
import type { GrammarConcept } from '../../../../types/languageBeeGrammar';

export const esA1BasicQuestions: GrammarConcept[] = [
  {
    schemaVersion: 1,
    conceptId: 'grammar-es-a1-basic-questions',
    topic: 'basic-questions',
    cefr: 'A1',
    targetLanguage: 'es',
    ageBands: ['8-10', '11-13', '14-18'],
    title: { en: 'Spanish question words', es: 'Palabras para preguntar en español', fr: 'Mots de question en espagnol', de: 'Spanische Fragewörter', hi: 'स्पैनिश प्रश्न शब्द' },
    explanation: { en: 'Spanish questions open with ¿ and close with ?. Match the question word to the clue: thing, person, place, time, way, reason, amount, or choice.', es: 'Las preguntas en español abren con ¿ y cierran con ?. Une la palabra de pregunta con la pista: cosa, persona, lugar, tiempo, modo, razón, cantidad u opción.', fr: 'Les questions en espagnol commencent avec ¿ et finissent avec ?. Associe le mot de question au signal : chose, personne, lieu, temps, manière, raison, quantité ou choix.', de: 'Spanische Fragen beginnen mit ¿ und enden mit ?. Verbinde das Fragewort mit dem Hinweis: Sache, Person, Ort, Zeit, Art, Grund, Menge oder Auswahl.', hi: 'स्पैनिश सवाल ¿ से शुरू होते हैं और ? पर खत्म होते हैं। प्रश्न शब्द को संकेत से मिलाओ: चीज़, व्यक्ति, जगह, समय, तरीका, कारण, मात्रा या चुनाव।' },
    examples: [
      { id: 'ex-1', target: '¿Qué es esto?' },
      { id: 'ex-2', target: '¿Cuándo es la clase?' },
      { id: 'ex-3', target: '¿Cuánto cuesta el agua?' },
      { id: 'ex-4', target: '¿Por qué estás feliz?' },
    ],
    practice: [
      { id: 'basic-questions-1',  prompt: { en: 'Choose the question word: ¿____ te llamas?', es: 'Elige la palabra de pregunta: ¿____ te llamas?', fr: 'Choisis le mot de question : ¿____ te llamas?', de: 'Wähle das Fragewort: ¿____ te llamas?', hi: 'प्रश्न शब्द चुनो: ¿____ te llamas?' }, answer: 'Cómo', distractors: ['Cuándo', 'Dónde'], mistakeType: 'meaning' },
      { id: 'basic-questions-2',  prompt: { en: 'Choose the question word: ¿____ está tu mochila?', es: 'Elige la palabra de pregunta: ¿____ está tu mochila?', fr: 'Choisis le mot de question : ¿____ está tu mochila?', de: 'Wähle das Fragewort: ¿____ está tu mochila?', hi: 'प्रश्न शब्द चुनो: ¿____ está tu mochila?' }, answer: 'Dónde', distractors: ['Quién', 'Qué'], mistakeType: 'meaning' },
      { id: 'basic-questions-3',  prompt: { en: 'Choose the question word: ¿____ es tu amiga?', es: 'Elige la palabra de pregunta: ¿____ es tu amiga?', fr: 'Choisis le mot de question : ¿____ es tu amiga?', de: 'Wähle das Fragewort: ¿____ es tu amiga?', hi: 'प्रश्न शब्द चुनो: ¿____ es tu amiga?' }, answer: 'Quién', distractors: ['Cuánto', 'Cuál'], mistakeType: 'meaning' },
      { id: 'basic-questions-4',  prompt: { en: 'Choose the question word: ¿____ es tu color favorito?', es: 'Elige la palabra de pregunta: ¿____ es tu color favorito?', fr: 'Choisis le mot de question : ¿____ es tu color favorito?', de: 'Wähle das Fragewort: ¿____ es tu color favorito?', hi: 'प्रश्न शब्द चुनो: ¿____ es tu color favorito?' }, answer: 'Cuál', distractors: ['Qué', 'Dónde'], mistakeType: 'meaning' },
      { id: 'basic-questions-5',  prompt: { en: 'Choose the question word: ¿____ cuesta el agua?', es: 'Elige la palabra de pregunta: ¿____ cuesta el agua?', fr: 'Choisis le mot de question : ¿____ cuesta el agua?', de: 'Wähle das Fragewort: ¿____ cuesta el agua?', hi: 'प्रश्न शब्द चुनो: ¿____ cuesta el agua?' }, answer: 'Cuánto', distractors: ['Cuándo', 'Cómo'], mistakeType: 'meaning' },
      { id: 'basic-questions-6',  prompt: { en: 'Choose the question word: ¿____ es esto?', es: 'Elige la palabra de pregunta: ¿____ es esto?', fr: 'Choisis le mot de question : ¿____ es esto?', de: 'Wähle das Fragewort: ¿____ es esto?', hi: 'प्रश्न शब्द चुनो: ¿____ es esto?' }, answer: 'Qué', distractors: ['Quién', 'Cuál'], mistakeType: 'meaning' },
      { id: 'basic-questions-7',  prompt: { en: 'Choose the question word: ¿____ es la fiesta?', es: 'Elige la palabra de pregunta: ¿____ es la fiesta?', fr: 'Choisis le mot de question : ¿____ es la fiesta?', de: 'Wähle das Fragewort: ¿____ es la fiesta?', hi: 'प्रश्न शब्द चुनो: ¿____ es la fiesta?' }, answer: 'Cuándo', distractors: ['Dónde', 'Cómo'], mistakeType: 'meaning' },
      { id: 'basic-questions-8',  prompt: { en: 'Choose the question word: ¿____ estás triste?', es: 'Elige la palabra de pregunta: ¿____ estás triste?', fr: 'Choisis le mot de question : ¿____ estás triste?', de: 'Wähle das Fragewort: ¿____ estás triste?', hi: 'प्रश्न शब्द चुनो: ¿____ estás triste?' }, answer: 'Por qué', distractors: ['Para qué', 'Cómo'], mistakeType: 'meaning' },
      { id: 'basic-questions-9',  prompt: { en: 'Choose the question word: ¿____ años tienes?', es: 'Elige la palabra de pregunta: ¿____ años tienes?', fr: 'Choisis le mot de question : ¿____ años tienes?', de: 'Wähle das Fragewort: ¿____ años tienes?', hi: 'प्रश्न शब्द चुनो: ¿____ años tienes?' }, answer: 'Cuántos', distractors: ['Cuánto', 'Cuántas'], mistakeType: 'gender-article' },
      { id: 'basic-questions-10', prompt: { en: 'Choose the question word: ¿____ hora es?', es: 'Elige la palabra de pregunta: ¿____ hora es?', fr: 'Choisis le mot de question : ¿____ hora es?', de: 'Wähle das Fragewort: ¿____ hora es?', hi: 'प्रश्न शब्द चुनो: ¿____ hora es?' }, answer: 'Qué', distractors: ['Cuál', 'Cómo'], mistakeType: 'meaning' },
    ],
  },
];