import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

/**
 * Level 4 — Any-minute precision.
 * Snap granularity: 1 minute (exact for all modes).
 * Focus error subtypes: between_numbers_misread, minute_off_by_1
 */
export function createLevel4Questions(): HoraQuestion[] {
  return [
    // Q1 — Easy: near-round time, hour correct
    questionFactory({
      level: 4,
      difficultyBand: 'easy',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to 2:47.',
        hi: 'घड़ी को 2:47 पर सेट करो।',
      },
      canonicalTime: { hours: 2, minutes: 47, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'The minute hand must land between the 9 and 10. Count individual tick marks.',
          hi: 'मिनट हाथ 9 और 10 के बीच होना चाहिए। एक-एक निशान गिनो।',
        },
        highlightHand: 'minute',
      },
    }),

    // Q2 — Medium: hour lagging zone (:45-:59)
    questionFactory({
      level: 4,
      difficultyBand: 'medium',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to 8:53.',
        hi: 'घड़ी को 8:53 पर सेट करो।',
      },
      canonicalTime: { hours: 8, minutes: 53, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'The short hand is almost at 9, but the time is still 8-something. Count 53 individual marks.',
          hi: 'छोटा हाथ 9 के करीब है, लेकिन समय अभी 8 कुछ है। 53 निशान गिनो।',
        },
        highlightHand: 'both',
      },
    }),

    // Q3 — MCQ: identify hour-hand position when minute between numbers
    questionFactory({
      level: 4,
      difficultyBand: 'medium',
      skillTag: 'analog-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The short hand is between 4 and 5. The long hand points at 9. What time is it?',
        hi: 'छोटा हाथ 4 और 5 के बीच है। लंबा हाथ 9 पर है। समय क्या है?',
      },
      canonicalTime: { hours: 4, minutes: 45, seconds: 0 },
      options: [
        { id: 'a', label: { en: '5:45', hi: '5:45' }, isCorrect: false },
        { id: 'b', label: { en: '4:45', hi: '4:45' }, isCorrect: true },
        { id: 'c', label: { en: '4:09', hi: '4:09' }, isCorrect: false },
        { id: 'd', label: { en: '5:09', hi: '5:09' }, isCorrect: false },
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
          en: 'The short hand has NOT reached 5 yet — it is still 4-something.',
          hi: 'छोटा हाथ अभी 5 तक नहीं पहुँचा — यह अभी 4 कुछ है।',
        },
      },
    }),

    // Q4 — Hard: asymmetric time
    questionFactory({
      level: 4,
      difficultyBand: 'hard',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to 11:17.',
        hi: 'घड़ी को 11:17 पर सेट करो।',
      },
      canonicalTime: { hours: 11, minutes: 17, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: '17 minutes: count 15 (3 on the clock) + 2 individual marks.',
          hi: '17 मिनट: 15 (घड़ी पर 3) + 2 अलग निशान गिनो।',
        },
        highlightHand: 'minute',
      },
    }),

    // Q5 — Hard: read and type (INPUT style via MCQ with exact value)
    questionFactory({
      level: 4,
      difficultyBand: 'hard',
      skillTag: 'analog-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The long hand points to the 3rd tick mark after 6. The short hand is just past 9. What time is it?',
        hi: 'लंबा हाथ 6 के बाद तीसरे निशान पर है। छोटा हाथ 9 के ठीक बाद है। समय क्या है?',
      },
      canonicalTime: { hours: 9, minutes: 33, seconds: 0 },
      options: [
        { id: 'a', label: { en: '9:30', hi: '9:30' }, isCorrect: false },
        { id: 'b', label: { en: '9:33', hi: '9:33' }, isCorrect: true },
        { id: 'c', label: { en: '10:33', hi: '10:33' }, isCorrect: false },
        { id: 'd', label: { en: '9:35', hi: '9:35' }, isCorrect: false },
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
          en: '6 × 5 = 30, then 3 more ticks = 33 minutes.',
          hi: '6 × 5 = 30, फिर 3 निशान और = 33 मिनट।',
        },
      },
    }),
  ];
}

