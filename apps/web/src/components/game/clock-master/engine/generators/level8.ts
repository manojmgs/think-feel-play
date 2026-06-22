import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

/**
 * Level 8 — Mixed mastery + Spanish word problems.
 * Adaptive: questions are selected by scheduler based on weak skill tags.
 * Static pool here; scheduler.ts picks the right subset at runtime.
 */
export function createLevel8Questions(): HoraQuestion[] {
  return [
    // T8.1 — Spanish word problem (elapsed time)
    questionFactory({
      level: 8,
      difficultyBand: 'medium',
      skillTag: 'spanish-phrase-understand',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A las tres y cuarto, María sale de casa. Llega al colegio a las cuatro menos diez. ¿Cuánto tiempo tarda?',
        hi: 'तीन बजकर पंद्रह पर मारिया घर से निकलती है। वह स्कूल चार बजने में दस मिनट बाकी पर पहुँचती है। कितना समय लगा?',
      },
      canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
      options: [
        { id: '25', label: { en: '25 minutes', hi: '25 मिनट' }, isCorrect: false },
        { id: '35', label: { en: '35 minutes', hi: '35 मिनट' }, isCorrect: true },
        { id: '45', label: { en: '45 minutes', hi: '45 मिनट' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: true,
      },
      support: {
        hint: {
          en: '"Las tres y cuarto" = 3:15. "Las cuatro menos diez" = 3:50. From 3:15 to 3:50 = 35 minutes.',
          hi: '"तीन बजकर पंद्रह" = 3:15। "चार बजने में दस मिनट" = 3:50। 3:15 से 3:50 तक = 35 मिनट।',
        },
      },
    }),

    // T8.2 — Mixed: analog read + Spanish produce
    questionFactory({
      level: 8,
      difficultyBand: 'medium',
      skillTag: 'spanish-phrase-produce',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The clock shows 11:45. Which Spanish phrase is correct?',
        hi: 'घड़ी 11:45 दिखाती है। कौन सी स्पेनिश phrase सही है?',
      },
      canonicalTime: { hours: 11, minutes: 45, seconds: 0 },
      options: [
        { id: 'a', label: { en: 'Son las once y cuarenta y cinco', hi: 'Son las once y cuarenta y cinco' }, isCorrect: true },
        { id: 'b', label: { en: 'Son las doce menos cuarto', hi: 'Son las doce menos cuarto' }, isCorrect: true },
        { id: 'c', label: { en: 'Son las once y media', hi: 'Son las once y media' }, isCorrect: false },
        { id: 'd', label: { en: 'Son las doce menos veinte', hi: 'Son las doce menos veinte' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: true,
      },
      support: {
        hint: {
          en: '11:45 can be said two ways: "las once y cuarenta y cinco" (numeric) or "las doce menos cuarto" (conversational). Both are correct!',
          hi: '11:45 दो तरह कह सकते हैं: "las once y cuarenta y cinco" (संख्या में) या "las doce menos cuarto" (बातचीत में)। दोनों सही!',
        },
      },
    }),

    // T8.3 — Mixed: digital + Spanish understand
    questionFactory({
      level: 8,
      difficultyBand: 'medium',
      skillTag: 'spanish-phrase-understand',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Son las dos y media. Set the clock.',
        hi: '"Son las dos y media" — घड़ी सेट करो।',
      },
      canonicalTime: { hours: 2, minutes: 30, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: true,
      },
      support: {
        hint: {
          en: '"dos" = 2, "media" = half = 30 minutes. So 2:30.',
          hi: '"dos" = 2, "media" = आधा = 30 मिनट। यानी 2:30।',
        },
        highlightHand: 'both',
      },
    }),

    // T8.4 — Hard: Spanish direction confusion
    questionFactory({
      level: 8,
      difficultyBand: 'hard',
      skillTag: 'spanish-phrase-understand',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'What time does "Son las seis menos veinte" mean?',
        hi: '"Son las seis menos veinte" का मतलब क्या है?',
      },
      canonicalTime: { hours: 5, minutes: 40, seconds: 0 },
      options: [
        { id: '6:20', label: { en: '6:20', hi: '6:20' }, isCorrect: false },
        { id: '5:40', label: { en: '5:40', hi: '5:40' }, isCorrect: true },
        { id: '5:20', label: { en: '5:20', hi: '5:20' }, isCorrect: false },
        { id: '6:40', label: { en: '6:40', hi: '6:40' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: true,
      },
      support: {
        hint: {
          en: '"menos" means MINUS/BEFORE. "Las seis menos veinte" = 6:00 - 20 min = 5:40.',
          hi: '"menos" का मतलब MINUS/पहले। "Las seis menos veinte" = 6:00 - 20 मिनट = 5:40।',
        },
      },
    }),

    // T8.5 — Hard: Roman + elapsed time combined
    questionFactory({
      level: 8,
      difficultyBand: 'hard',
      skillTag: 'roman-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A Roman clock shows IX:XX at the start of class and XI:05 at the end. How long was the class?',
        hi: 'एक रोमन घड़ी क्लास शुरू में IX:XX और अंत में XI:05 दिखाती है। क्लास कितनी लंबी थी?',
      },
      canonicalTime: { hours: 9, minutes: 20, seconds: 0 },
      options: [
        { id: '1h45', label: { en: '1 hour 45 minutes', hi: '1 घंटा 45 मिनट' }, isCorrect: true },
        { id: '2h45', label: { en: '2 hours 45 minutes', hi: '2 घंटे 45 मिनट' }, isCorrect: false },
        { id: '1h25', label: { en: '1 hour 25 minutes', hi: '1 घंटा 25 मिनट' }, isCorrect: false },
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
          en: 'IX = 9, XI = 11. From 9:20 → 10:20 = 1 hour. 10:20 → 11:05 = 45 minutes. Total: 1h 45min.',
          hi: 'IX = 9, XI = 11। 9:20 → 10:20 = 1 घंटा। 10:20 → 11:05 = 45 मिनट। कुल: 1 घंटा 45 मिनट।',
        },
      },
    }),

    // T8.6 — Hard: all skills combined
    questionFactory({
      level: 8,
      difficultyBand: 'hard',
      skillTag: 'spanish-phrase-produce',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: '"Son las nueve menos cuarto" — set the clock AND tell what 24h digital time this is.',
        hi: '"Son las nueve menos cuarto" — घड़ी सेट करो और 24 घंटे का डिजिटल समय बताओ।',
      },
      canonicalTime: { hours: 8, minutes: 45, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'always' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: true,
      },
      support: {
        hint: {
          en: '"nueve menos cuarto" = 9:00 - 15 min = 8:45. In 24h: 08:45.',
          hi: '"nueve menos cuarto" = 9:00 - 15 मिनट = 8:45। 24h में: 08:45।',
        },
        highlightHand: 'both',
      },
    }),
  ];
}

