import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

/**
 * Level 9 — Advanced Second-Hand Module.
 *
 * Learning cycle: concept → evaluate → reflect → reinforce → progress.
 * Questions are grouped by concept card ID so the session orchestrator
 * can draw from the right pool at each cycle phase.
 *
 * Error subtypes introduced here:
 *   second_off_by_5    — misread at 5-second boundary
 *   second_off_by_1    — off by 1–4 seconds
 *   second_hand_confusion — confused second with minute hand
 */

// ─── C9.1 evaluate/reinforce: second hand identity ───────────────────────────
export function createL9C1Questions(): HoraQuestion[] {
  return [
    // 9.1.E1 — identify second hand by description
    questionFactory({
      level: 9,
      difficultyBand: 'easy',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Which hand completes one full circle every 60 seconds?',
        hi: 'कौन सा हाथ हर 60 सेकंड में एक पूरा चक्कर लगाता है?',
      },
      options: [
        { id: 'hour',   label: { en: 'The short hour hand',   hi: 'छोटा घंटे वाला हाथ'   }, isCorrect: false },
        { id: 'minute', label: { en: 'The long minute hand',  hi: 'लंबा मिनट वाला हाथ'    }, isCorrect: false },
        { id: 'second', label: { en: 'The thin second hand',  hi: 'पतला सेकंड वाला हाथ'  }, isCorrect: true  },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: "60 seconds = 1 lap. That's the second hand's job!", hi: '60 सेकंड = 1 चक्कर। यही सेकंड हाथ का काम है!' } },
    }),

    // 9.1.E2 — discover: how many seconds in one minute
    questionFactory({
      level: 9,
      difficultyBand: 'easy',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'When the second hand reaches 12 from 12, how many seconds have passed?',
        hi: 'जब सेकंड हाथ 12 से 12 तक वापस पहुँचे, तो कितने सेकंड बीते?',
      },
      options: [
        { id: '30', label: { en: '30', hi: '30' }, isCorrect: false },
        { id: '60', label: { en: '60', hi: '60' }, isCorrect: true  },
        { id: '12', label: { en: '12', hi: '12' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: 'One full lap around the face = 60 seconds = 1 minute.', hi: 'पूरा एक चक्कर = 60 सेकंड = 1 मिनट।' } },
    }),

    // 9.1.R1 — reinforce: speed comparison
    questionFactory({
      level: 9,
      difficultyBand: 'easy',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Which hand moves the SLOWEST?',
        hi: 'कौन सा हाथ सबसे धीमा चलता है?',
      },
      options: [
        { id: 'hour',   label: { en: 'Hour hand',   hi: 'घंटे वाला हाथ'  }, isCorrect: true  },
        { id: 'minute', label: { en: 'Minute hand', hi: 'मिनट वाला हाथ'  }, isCorrect: false },
        { id: 'second', label: { en: 'Second hand', hi: 'सेकंड वाला हाथ' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: 'The hour hand takes 12 hours for one full lap. Very slow!', hi: 'घंटे वाले हाथ को एक चक्कर के लिए 12 घंटे चाहिए। बहुत धीमा!' } },
    }),
  ];
}

// ─── C9.2 evaluate/reinforce: 5-second pattern ───────────────────────────────
export function createL9C2Questions(): HoraQuestion[] {
  return [
    // 9.2.E1 — number 6 = 30 seconds
    questionFactory({
      level: 9,
      difficultyBand: 'easy',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The second hand points to the 6. How many seconds have passed?',
        hi: 'सेकंड हाथ 6 पर है। कितने सेकंड बीत चुके हैं?',
      },
      canonicalTime: { hours: 3, minutes: 0, seconds: 30 },
      options: [
        { id: '6',  label: { en: '6 seconds',  hi: '6 सेकंड'  }, isCorrect: false },
        { id: '30', label: { en: '30 seconds', hi: '30 सेकंड' }, isCorrect: true  },
        { id: '36', label: { en: '36 seconds', hi: '36 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: 'Number 6 × 5 = 30 seconds. Each big number is worth 5 seconds.', hi: 'नंबर 6 × 5 = 30 सेकंड। हर बड़ा नंबर 5 सेकंड का है।' } },
    }),

    // 9.2.E2 — number 9 = 45 seconds
    questionFactory({
      level: 9,
      difficultyBand: 'easy',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The second hand points to the 9. How many seconds have passed?',
        hi: 'सेकंड हाथ 9 पर है। कितने सेकंड बीत चुके हैं?',
      },
      canonicalTime: { hours: 3, minutes: 0, seconds: 45 },
      options: [
        { id: '9',  label: { en: '9 seconds',  hi: '9 सेकंड'  }, isCorrect: false },
        { id: '45', label: { en: '45 seconds', hi: '45 सेकंड' }, isCorrect: true  },
        { id: '54', label: { en: '54 seconds', hi: '54 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: 'Number 9 × 5 = 45 seconds. 3, 6, 9 marks are the quarter-laps!', hi: 'नंबर 9 × 5 = 45 सेकंड। 3, 6, 9 वाले निशान चौथाई लैप हैं!' } },
    }),

    // 9.2.E3 — drag second hand to 20 seconds
    questionFactory({
      level: 9,
      difficultyBand: 'medium',
      skillTag: 'seconds-read-advanced',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Drag the second hand to show exactly 20 seconds.',
        hi: 'सेकंड हाथ को ठीक 20 सेकंड पर खींचो।',
      },
      canonicalTime: { hours: 0, minutes: 0, seconds: 20 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: true, checkFormat: false, acceptBothSpanishFormats: false },
      support: {
        hint: { en: '20 seconds = the 4 on the clock face (4 × 5 = 20).', hi: '20 सेकंड = घड़ी पर 4 (4 × 5 = 20)।' },
        highlightHand: 'both',
      },
    }),

    // 9.2.R1 — reinforce: number 3 = 15 seconds
    questionFactory({
      level: 9,
      difficultyBand: 'easy',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The second hand is at the 3. That is the same as ___ seconds.',
        hi: 'सेकंड हाथ 3 पर है। यह ___ सेकंड के बराबर है।',
      },
      canonicalTime: { hours: 0, minutes: 0, seconds: 15 },
      options: [
        { id: '3',  label: { en: '3 seconds',  hi: '3 सेकंड'  }, isCorrect: false },
        { id: '15', label: { en: '15 seconds', hi: '15 सेकंड' }, isCorrect: true  },
        { id: '25', label: { en: '25 seconds', hi: '25 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: '3 × 5 = 15. The same multiplication rule as minutes!', hi: '3 × 5 = 15। मिनट वाला वही गुणा नियम!' } },
    }),
  ];
}

// ─── C9.3 evaluate/reinforce: reading exact seconds ──────────────────────────
export function createL9C3Questions(): HoraQuestion[] {
  return [
    // 9.3.E1 — MCQ: second hand between 3 and 4, 2 ticks past = 17 seconds
    questionFactory({
      level: 9,
      difficultyBand: 'medium',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The second hand is just past the 3, with 2 small ticks after it. How many seconds?',
        hi: 'सेकंड हाथ 3 के ठीक बाद है, 2 छोटे टिक बाद। कितने सेकंड?',
      },
      canonicalTime: { hours: 0, minutes: 0, seconds: 17 },
      options: [
        { id: '15', label: { en: '15 seconds', hi: '15 सेकंड' }, isCorrect: false },
        { id: '17', label: { en: '17 seconds', hi: '17 सेकंड' }, isCorrect: true  },
        { id: '20', label: { en: '20 seconds', hi: '20 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: '3 = 15 seconds. 2 ticks past = 15 + 2 = 17 seconds.', hi: '3 = 15 सेकंड। 2 टिक बाद = 15 + 2 = 17 सेकंड।' } },
    }),

    // 9.3.E2 — drag to exact 37 seconds
    questionFactory({
      level: 9,
      difficultyBand: 'hard',
      skillTag: 'seconds-read-advanced',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Drag the second hand to show exactly 37 seconds.',
        hi: 'सेकंड हाथ को ठीक 37 सेकंड पर खींचो।',
      },
      canonicalTime: { hours: 0, minutes: 0, seconds: 37 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: true, checkFormat: false, acceptBothSpanishFormats: false },
      support: {
        hint: { en: '37 = 7 × 5 + 2. Find the 7 position (between 7 and 8), then count 2 small ticks.', hi: '37 = 7 × 5 + 2। 7 की जगह खोजो, फिर 2 छोटे टिक गिनो।' },
        highlightHand: 'both',
      },
    }),

    // 9.3.R1 — reinforce: 47 seconds
    questionFactory({
      level: 9,
      difficultyBand: 'medium',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The second hand is between 9 and 10, two small ticks past the 9. What time in seconds?',
        hi: 'सेकंड हाथ 9 और 10 के बीच है, 9 के बाद 2 छोटे टिक। सेकंड में क्या समय है?',
      },
      canonicalTime: { hours: 0, minutes: 0, seconds: 47 },
      options: [
        { id: '45', label: { en: '45 seconds', hi: '45 सेकंड' }, isCorrect: false },
        { id: '47', label: { en: '47 seconds', hi: '47 सेकंड' }, isCorrect: true  },
        { id: '49', label: { en: '49 seconds', hi: '49 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: '9 × 5 = 45. Plus 2 ticks = 47 seconds.', hi: '9 × 5 = 45। 2 टिक और = 47 सेकंड।' } },
    }),
  ];
}

// ─── C9.4 evaluate/reinforce: elapsed seconds ────────────────────────────────
export function createL9C4Questions(): HoraQuestion[] {
  return [
    // 9.4.E1 — simple elapsed (no wrap)
    questionFactory({
      level: 9,
      difficultyBand: 'medium',
      skillTag: 'seconds-elapsed',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The second hand started at 10 seconds and stopped at 35 seconds. How many seconds passed?',
        hi: 'सेकंड हाथ 10 सेकंड पर शुरू हुआ और 35 सेकंड पर रुका। कितने सेकंड बीते?',
      },
      options: [
        { id: '35', label: { en: '35 seconds', hi: '35 सेकंड' }, isCorrect: false },
        { id: '25', label: { en: '25 seconds', hi: '25 सेकंड' }, isCorrect: true  },
        { id: '45', label: { en: '45 seconds', hi: '45 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: '35 - 10 = 25 seconds.', hi: '35 - 10 = 25 सेकंड।' } },
    }),

    // 9.4.E2 — elapsed crossing 60 (wrap around)
    questionFactory({
      level: 9,
      difficultyBand: 'hard',
      skillTag: 'seconds-elapsed',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A timer starts at 50 seconds and ends at 15 seconds (the hand crossed 12). How many seconds elapsed?',
        hi: 'एक टाइमर 50 सेकंड पर शुरू और 15 सेकंड पर खत्म (हाथ ने 12 पार किया)। कितने सेकंड बीते?',
      },
      options: [
        { id: '35', label: { en: '35 seconds', hi: '35 सेकंड' }, isCorrect: false },
        { id: '25', label: { en: '25 seconds', hi: '25 सेकंड' }, isCorrect: true  },
        { id: '65', label: { en: '65 seconds', hi: '65 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: '(60 - 50) + 15 = 10 + 15 = 25 seconds.', hi: '(60 - 50) + 15 = 10 + 15 = 25 सेकंड।' } },
    }),

    // 9.4.R1 — reinforce: straightforward
    questionFactory({
      level: 9,
      difficultyBand: 'easy',
      skillTag: 'seconds-elapsed',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A stopwatch reads 0:00, then reads 0:42. How many seconds have passed?',
        hi: 'स्टॉपवॉच पहले 0:00 था, अब 0:42 है। कितने सेकंड बीते?',
      },
      options: [
        { id: '24', label: { en: '24 seconds', hi: '24 सेकंड' }, isCorrect: false },
        { id: '42', label: { en: '42 seconds', hi: '42 सेकंड' }, isCorrect: true  },
        { id: '58', label: { en: '58 seconds', hi: '58 सेकंड' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: 'From 0 to 42 = 42 seconds straight!', hi: '0 से 42 = 42 सेकंड सीधे!' } },
    }),
  ];
}

// ─── C9.5 evaluate/reinforce: full H:MM:SS reading ───────────────────────────
export function createL9C5Questions(): HoraQuestion[] {
  return [
    // 9.5.E1 — read 4:15:30
    questionFactory({
      level: 9,
      difficultyBand: 'medium',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The short hand is just past 4, the long hand is at the 3, and the thin hand is at the 6. What is the full time?',
        hi: 'छोटा हाथ 4 के ठीक बाद है, लंबा 3 पर है, पतला 6 पर है। पूरा समय क्या है?',
      },
      canonicalTime: { hours: 4, minutes: 15, seconds: 30 },
      options: [
        { id: '4:15:30', label: { en: '4:15:30', hi: '4:15:30' }, isCorrect: true  },
        { id: '4:30:15', label: { en: '4:30:15', hi: '4:30:15' }, isCorrect: false },
        { id: '3:15:30', label: { en: '3:15:30', hi: '3:15:30' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: 'Short at 4 → hour=4. Long at 3 → 15 min. Thin at 6 → 30 sec. = 4:15:30', hi: 'छोटा 4 → घंटा=4। लंबा 3 → 15 मिनट। पतला 6 → 30 सेकंड। = 4:15:30' } },
    }),

    // 9.5.E2 — drag clock to 7:22:45
    questionFactory({
      level: 9,
      difficultyBand: 'hard',
      skillTag: 'seconds-read-advanced',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to 7:22:45 — hour, minute, AND second hands.',
        hi: 'घड़ी को 7:22:45 पर सेट करो — घंटा, मिनट, और सेकंड हाथ।',
      },
      canonicalTime: { hours: 7, minutes: 22, seconds: 45 },
      toleranceRule: { minuteTolerance: 1, hourTolerance: 0, mode: 'always' },
      evaluationConfig: { checkHour: true, checkMinute: true, checkSecond: true, checkFormat: false, acceptBothSpanishFormats: false },
      support: {
        hint: { en: 'Set hour hand near 7, minute hand at 22 (between 4 and 5), second hand at 9 (=45 sec).', hi: 'घंटा 7 के पास, मिनट 22 पर (4 और 5 के बीच), सेकंड 9 पर (=45 सेकंड)।' },
        highlightHand: 'both',
      },
    }),

    // 9.5.R1 — reinforce: identify full time 2:50:10
    questionFactory({
      level: 9,
      difficultyBand: 'medium',
      skillTag: 'seconds-read-advanced',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Short hand almost at 3, long hand at 10 (=50 min), thin hand between 2 and 3 at exactly 10 seconds. The full time is:',
        hi: 'छोटा हाथ लगभग 3 के पास, लंबा 10 (=50 मिनट) पर, पतला 2 और 3 के बीच ठीक 10 सेकंड पर। पूरा समय:',
      },
      canonicalTime: { hours: 2, minutes: 50, seconds: 10 },
      options: [
        { id: '2:50:10', label: { en: '2:50:10', hi: '2:50:10' }, isCorrect: true  },
        { id: '3:50:10', label: { en: '3:50:10', hi: '3:50:10' }, isCorrect: false },
        { id: '2:10:50', label: { en: '2:10:50', hi: '2:10:50' }, isCorrect: false },
      ],
      evaluationConfig: { checkHour: false, checkMinute: false, checkSecond: false, checkFormat: false, acceptBothSpanishFormats: false },
      support: { hint: { en: 'When the long hand is at 10 (50 min), the hour is still the PASSED hour. Short is near 3 but not there yet → hour = 2.', hi: 'जब लंबा 10 (50 मिनट) पर हो, घंटा अभी भी गुज़रा हुआ है। छोटा 3 के पास लेकिन वहाँ नहीं → घंटा = 2।' } },
    }),
  ];
}

/**
 * All Level 9 questions as a flat pool (used by questionEngine for test mode).
 */
export function createLevel9Questions(): HoraQuestion[] {
  return [
    ...createL9C1Questions(),
    ...createL9C2Questions(),
    ...createL9C3Questions(),
    ...createL9C4Questions(),
    ...createL9C5Questions(),
  ];
}

/**
 * Returns the question pool for a specific concept card ID.
 * Used by the learning cycle orchestrator to draw evaluate/reinforce questions.
 */
export function getQuestionsForConcept(conceptId: string): HoraQuestion[] {
  switch (conceptId) {
    case 'L9-C1-second-hand-identity': return createL9C1Questions();
    case 'L9-C2-second-marks':         return createL9C2Questions();
    case 'L9-C3-read-exact-seconds':   return createL9C3Questions();
    case 'L9-C4-elapsed-seconds':      return createL9C4Questions();
    case 'L9-C5-full-time-reading':    return createL9C5Questions();
    default: return [];
  }
}

