import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

export function createLevel1Questions(): HoraQuestion[] {
  return [
    questionFactory({
      level: 1,
      difficultyBand: 'easy',
      skillTag: 'analog-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Which hand is the hour hand?',
        hi: 'कौन सा हाथ घंटे वाला हाथ है?',
      },
      options: [
        { id: 'long', label: { en: 'The long hand', hi: 'लंबा हाथ' }, isCorrect: false },
        { id: 'short', label: { en: 'The short hand', hi: 'छोटा हाथ' }, isCorrect: true },
        { id: 'both', label: { en: 'Both hands', hi: 'दोनों हाथ' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'The short, thicker hand tells the hour.',
          hi: 'छोटा और थोड़ा मोटा हाथ घंटा बताता है।',
        },
        highlightHand: 'hour',
      },
    }),
    questionFactory({
      level: 1,
      difficultyBand: 'easy',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: "Drag the hour hand to 3 o'clock.",
        hi: 'घंटे वाले हाथ को 3 बजे पर ले जाओ।',
      },
      canonicalTime: { hours: 3, minutes: 0, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'The short hand should point right at 3.',
          hi: 'छोटा हाथ सीधे 3 पर होना चाहिए।',
        },
        highlightHand: 'hour',
      },
    }),
    questionFactory({
      level: 1,
      difficultyBand: 'easy',
      skillTag: 'analog-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The short hand points to 8. What time is it?',
        hi: 'छोटा हाथ 8 पर है। अभी कितने बजे हैं?',
      },
      canonicalTime: { hours: 8, minutes: 0, seconds: 0 },
      options: [
        { id: '8', label: { en: "8 o'clock", hi: '8 बजे' }, isCorrect: true },
        { id: '6', label: { en: "6 o'clock", hi: '6 बजे' }, isCorrect: false },
        { id: '10', label: { en: "10 o'clock", hi: '10 बजे' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'Follow only the short hand for this question.',
          hi: 'इस सवाल में केवल छोटे हाथ को देखो।',
        },
        highlightHand: 'hour',
      },
    }),
    questionFactory({
      level: 1,
      difficultyBand: 'medium',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: "Make the clock show 11 o'clock.",
        hi: 'घड़ी को 11 बजे दिखाओ।',
      },
      canonicalTime: { hours: 11, minutes: 0, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'Move the short hand only. Keep the minute hand at the top.',
          hi: 'केवल छोटा हाथ चलाओ। मिनट वाला हाथ ऊपर ही रहेगा।',
        },
        highlightHand: 'hour',
      },
    }),
  ];
}

