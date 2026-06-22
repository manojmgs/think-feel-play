import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

/**
 * Level 7 — Seconds + stopwatch + elapsed time.
 * New: showSecondHand, seconds drag, elapsed-time INPUT-style (MCQ for now).
 * Focus error subtypes: minute_off_by_1, minute_off_by_5 (for elapsed)
 */
export function createLevel7Questions(): HoraQuestion[] {
  return [
    // T7.1 — Identify second hand
    questionFactory({
      level: 7,
      difficultyBand: 'easy',
      skillTag: 'seconds-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'On an analog clock, which hand moves the fastest?',
        hi: 'एनालॉग घड़ी पर कौन सा हाथ सबसे तेज़ चलता है?',
      },
      options: [
        { id: 'hour', label: { en: 'The short hour hand', hi: 'छोटा घंटे वाला हाथ' }, isCorrect: false },
        { id: 'minute', label: { en: 'The long minute hand', hi: 'लंबा मिनट वाला हाथ' }, isCorrect: false },
        { id: 'second', label: { en: 'The thin second hand', hi: 'पतला सेकंड वाला हाथ' }, isCorrect: true },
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
          en: 'The second hand makes one full circle every minute — much faster than the others!',
          hi: 'सेकंड हाथ हर मिनट में एक पूरा चक्कर लगाता है — बाकी हाथों से बहुत तेज़!',
        },
      },
    }),

    // T7.2 — How many seconds in a minute
    questionFactory({
      level: 7,
      difficultyBand: 'easy',
      skillTag: 'seconds-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'How many seconds are in one minute?',
        hi: 'एक मिनट में कितने सेकंड होते हैं?',
      },
      options: [
        { id: '100', label: { en: '100', hi: '100' }, isCorrect: false },
        { id: '60', label: { en: '60', hi: '60' }, isCorrect: true },
        { id: '12', label: { en: '12', hi: '12' }, isCorrect: false },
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
          en: '60 seconds = 1 minute. 60 minutes = 1 hour. Both use the number 60!',
          hi: '60 सेकंड = 1 मिनट। 60 मिनट = 1 घंटा। दोनों में 60 है!',
        },
      },
    }),

    // T7.3 — Stopwatch reading
    questionFactory({
      level: 7,
      difficultyBand: 'medium',
      skillTag: 'seconds-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A stopwatch shows 1:45. How many total seconds is that?',
        hi: 'एक स्टॉपवॉच 1:45 दिखाती है। यह कुल कितने सेकंड हैं?',
      },
      options: [
        { id: '145', label: { en: '145 seconds', hi: '145 सेकंड' }, isCorrect: false },
        { id: '105', label: { en: '105 seconds', hi: '105 सेकंड' }, isCorrect: true },
        { id: '75', label: { en: '75 seconds', hi: '75 सेकंड' }, isCorrect: false },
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
          en: '1 minute = 60 seconds. So 1:45 = 60 + 45 = 105 seconds.',
          hi: '1 मिनट = 60 सेकंड। तो 1:45 = 60 + 45 = 105 सेकंड।',
        },
      },
    }),

    // T7.4 — Elapsed time (simple)
    questionFactory({
      level: 7,
      difficultyBand: 'medium',
      skillTag: 'elapsed-time',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'From 2:15 to 4:45, how much time has passed?',
        hi: '2:15 से 4:45 तक कितना समय बीत गया?',
      },
      options: [
        { id: '1h30', label: { en: '1 hour 30 minutes', hi: '1 घंटा 30 मिनट' }, isCorrect: false },
        { id: '2h30', label: { en: '2 hours 30 minutes', hi: '2 घंटे 30 मिनट' }, isCorrect: true },
        { id: '2h15', label: { en: '2 hours 15 minutes', hi: '2 घंटे 15 मिनट' }, isCorrect: false },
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
          en: 'From 2:15 → 4:15 is 2 hours. From 4:15 → 4:45 is 30 more minutes. Total: 2h 30min.',
          hi: '2:15 → 4:15 = 2 घंटे। 4:15 → 4:45 = 30 मिनट और। कुल: 2 घंटे 30 मिनट।',
        },
      },
    }),

    // T7.5 — Drag clock to set seconds (uses second hand)
    questionFactory({
      level: 7,
      difficultyBand: 'hard',
      skillTag: 'seconds-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to show exactly 3:22 and 30 seconds.',
        hi: 'घड़ी को ठीक 3:22 और 30 सेकंड पर सेट करो।',
      },
      canonicalTime: { hours: 3, minutes: 22, seconds: 30 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false, // second-hand drag evaluated visually only at this stage
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'First set hour and minute hands to 3:22, then place the second hand at the 6 (30 seconds).',
          hi: 'पहले घंटे और मिनट हाथ 3:22 पर सेट करो, फिर सेकंड हाथ 6 पर रखो (30 सेकंड)।',
        },
        highlightHand: 'both',
      },
    }),

    // T7.6 — Elapsed time (harder, crosses hour)
    questionFactory({
      level: 7,
      difficultyBand: 'hard',
      skillTag: 'elapsed-time',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A movie starts at 6:50 PM and ends at 9:05 PM. How long is the movie?',
        hi: 'एक फिल्म शाम 6:50 पर शुरू होती है और रात 9:05 पर खत्म होती है। फिल्म कितनी लंबी है?',
      },
      options: [
        { id: '2h15', label: { en: '2 hours 15 minutes', hi: '2 घंटे 15 मिनट' }, isCorrect: true },
        { id: '3h15', label: { en: '3 hours 15 minutes', hi: '3 घंटे 15 मिनट' }, isCorrect: false },
        { id: '2h55', label: { en: '2 hours 55 minutes', hi: '2 घंटे 55 मिनट' }, isCorrect: false },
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
          en: '6:50 → 7:50 = 1 hour. 7:50 → 8:50 = 1 more hour. 8:50 → 9:05 = 15 minutes. Total: 2h 15min.',
          hi: '6:50 → 7:50 = 1 घंटा। 7:50 → 8:50 = 1 और घंटा। 8:50 → 9:05 = 15 मिनट। कुल: 2 घंटे 15 मिनट।',
        },
      },
    }),
  ];
}

