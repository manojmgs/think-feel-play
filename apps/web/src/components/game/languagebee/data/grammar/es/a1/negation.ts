// @languagebee-mode
import type { GrammarConcept } from '../../../../types/languageBeeGrammar';

export const esA1Negation: GrammarConcept[] = [
  {
    schemaVersion: 1,
    conceptId: 'grammar-es-a1-negation',
    topic: 'negation',
    cefr: 'A1',
    targetLanguage: 'es',
    ageBands: ['8-10', '11-13', '14-18'],
    title: { en: 'Saying no in Spanish', es: 'Decir no en español', fr: 'Dire non en espagnol', de: 'Verneinen auf Spanisch', hi: 'स्पैनिश में नकारात्मक बात कहना' },
    explanation: { en: 'Spanish puts no right before the verb: No hablo inglés. With words like nada, nadie, nunca, ningún, you keep no before the verb too: No tengo nada. No veo a nadie. No voy nunca.', es: 'En español, no va justo antes del verbo: No hablo inglés. Con palabras como nada, nadie, nunca o ningún, no también va antes del verbo: No tengo nada. No veo a nadie. No voy nunca.', fr: 'En espagnol, no se place juste avant le verbe : No hablo inglés. Avec nada, nadie, nunca, ningún, on garde no avant le verbe : No tengo nada. No veo a nadie. No voy nunca.', de: 'Im Spanischen steht no direkt vor dem Verb: No hablo inglés. Mit nada, nadie, nunca, ningún bleibt no auch vor dem Verb: No tengo nada. No veo a nadie. No voy nunca.', hi: 'स्पैनिश में no क्रिया से ठीक पहले आता है: No hablo inglés. nada, nadie, nunca, ningún के साथ भी no क्रिया से पहले रहता है: No tengo nada. No veo a nadie. No voy nunca।' },
    examples: [
      { id: 'ex-1', target: 'No hablo inglés.' },
      { id: 'ex-2', target: 'No tengo nada.' },
      { id: 'ex-3', target: 'No veo a nadie.' },
      { id: 'ex-4', target: 'No voy nunca al cine.' },
    ],
    practice: [
      { id: 'negation-1', prompt: { en: 'Choose the word that fits: Yo ____ hablo inglés.', es: 'Elige la palabra que encaja: Yo ____ hablo inglés.', fr: 'Choisis le mot qui convient : Yo ____ hablo inglés.', de: 'Wähle das passende Wort: Yo ____ hablo inglés.', hi: 'मेल खाने वाला शब्द चुनो: Yo ____ hablo inglés.' }, answer: 'no', distractors: ['nada', 'nadie', 'ningún'], mistakeType: 'word-order' },
      { id: 'negation-2', prompt: { en: 'Choose the word that fits: No hay ____ en la caja.', es: 'Elige la palabra que encaja: No hay ____ en la caja.', fr: 'Choisis le mot qui convient : No hay ____ en la caja.', de: 'Wähle das passende Wort: No hay ____ en la caja.', hi: 'मेल खाने वाला शब्द चुनो: No hay ____ en la caja.' }, answer: 'nada', distractors: ['nadie', 'nunca', 'algo'], mistakeType: 'meaning' },
      { id: 'negation-3', prompt: { en: 'Choose the word that fits: No veo a ____ en la sala.', es: 'Elige la palabra que encaja: No veo a ____ en la sala.', fr: 'Choisis le mot qui convient : No veo a ____ en la sala.', de: 'Wähle das passende Wort: No veo a ____ en la sala.', hi: 'मेल खाने वाला शब्द चुनो: No veo a ____ en la sala.' }, answer: 'nadie', distractors: ['nada', 'alguien', 'nunca'], mistakeType: 'meaning' },
      { id: 'negation-4', prompt: { en: 'Choose the word that fits: No voy ____ al cine.', es: 'Elige la palabra que encaja: No voy ____ al cine.', fr: 'Choisis le mot qui convient : No voy ____ al cine.', de: 'Wähle das passende Wort: No voy ____ al cine.', hi: 'मेल खाने वाला शब्द चुनो: No voy ____ al cine.' }, answer: 'nunca', distractors: ['siempre', 'nada', 'nadie'], mistakeType: 'meaning' },
      { id: 'negation-5', prompt: { en: 'Choose the word that fits: Nosotros ____ comemos carne.', es: 'Elige la palabra que encaja: Nosotros ____ comemos carne.', fr: 'Choisis le mot qui convient : Nosotros ____ comemos carne.', de: 'Wähle das passende Wort: Nosotros ____ comemos carne.', hi: 'मेल खाने वाला शब्द चुनो: Nosotros ____ comemos carne.' }, answer: 'no', distractors: ['nada', 'nadie', 'ningún'], mistakeType: 'word-order' },
      { id: 'negation-6', prompt: { en: 'Choose the word that fits: No tengo ____ libro nuevo.', es: 'Elige la palabra que encaja: No tengo ____ libro nuevo.', fr: 'Choisis le mot qui convient : No tengo ____ libro nuevo.', de: 'Wähle das passende Wort: No tengo ____ libro nuevo.', hi: 'मेल खाने वाला शब्द चुनो: No tengo ____ libro nuevo.' }, answer: 'ningún', distractors: ['ninguna', 'nada', 'nadie'], mistakeType: 'meaning' },
      { id: 'negation-7', prompt: { en: 'Choose the word that fits: No tengo ____ idea.', es: 'Elige la palabra que encaja: No tengo ____ idea.', fr: 'Choisis le mot qui convient : No tengo ____ idea.', de: 'Wähle das passende Wort: No tengo ____ idea.', hi: 'मेल खाने वाला शब्द चुनो: No tengo ____ idea.' }, answer: 'ninguna', distractors: ['ningún', 'nada', 'nadie'], mistakeType: 'meaning' },
      { id: 'negation-8', prompt: { en: 'Choose the word that fits: Yo no como pescado. Mi hermano ____ come pescado.', es: 'Elige la palabra que encaja: Yo no como pescado. Mi hermano ____ come pescado.', fr: 'Choisis le mot qui convient : Yo no como pescado. Mi hermano ____ come pescado.', de: 'Wähle das passende Wort: Yo no como pescado. Mi hermano ____ come pescado.', hi: 'मेल खाने वाला शब्द चुनो: Yo no como pescado. Mi hermano ____ come pescado.' }, answer: 'tampoco', distractors: ['también', 'nunca', 'nada'], mistakeType: 'meaning' },
      { id: 'negation-9', prompt: { en: 'Choose the word that fits: Ella ____ habla en clase.', es: 'Elige la palabra que encaja: Ella ____ habla en clase.', fr: 'Choisis le mot qui convient : Ella ____ habla en clase.', de: 'Wähle das passende Wort: Ella ____ habla en clase.', hi: 'मेल खाने वाला शब्द चुनो: Ella ____ habla en clase.' }, answer: 'no', distractors: ['nada', 'nadie', 'ningún'], mistakeType: 'word-order' },
      { id: 'negation-10', prompt: { en: 'Choose the word that fits: No quiero comer ____.', es: 'Elige la palabra que encaja: No quiero comer ____.', fr: 'Choisis le mot qui convient : No quiero comer ____.', de: 'Wähle das passende Wort: No quiero comer ____.', hi: 'मेल खाने वाला शब्द चुनो: No quiero comer ____.' }, answer: 'nada', distractors: ['algo', 'nadie', 'nunca'], mistakeType: 'meaning' },
    ],
  },
];