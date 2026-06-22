import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

export function createLevel3Questions(mode: 'kids' | 'challenge'): HoraQuestion[] {
  const tolerance = mode === 'challenge' ? 0 : 2;

  return [
    questionFactory({
      level: 3,
      difficultyBand: 'easy',
      skillTag: 'analog-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'The minute hand is on 4. How many minutes is that?',
        hi: 'मिनट वाला हाथ 4 पर है। यह कितने मिनट हैं?',
        es: 'La manecilla de los minutos está en el 4. ¿Cuántos minutos son?',
      },
      canonicalTime: { hours: 2, minutes: 20, seconds: 0 },
      options: [
        { id: '4', label: { en: '4 minutes', hi: '4 मिनट', es: '4 minutos' }, isCorrect: false },
        { id: '20', label: { en: '20 minutes', hi: '20 मिनट', es: '20 minutos' }, isCorrect: true },
        { id: '40', label: { en: '40 minutes', hi: '40 मिनट', es: '40 minutos' }, isCorrect: false },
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
          en: 'Count by 5: 5, 10, 15, 20.',
          hi: '5-5 करके गिनो: 5, 10, 15, 20।',
          es: 'Cuenta de 5 en 5: 5, 10, 15, 20.',
        },
        highlightHand: 'minute',
      },
    }),
    questionFactory({
      level: 3,
      difficultyBand: 'medium',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to 7:35.',
        hi: 'घड़ी को 7:35 पर सेट करो।',
        es: 'Ajusta el reloj a las 7:35.',
      },
      canonicalTime: { hours: 7, minutes: 35, seconds: 0 },
      toleranceRule: { minuteTolerance: tolerance, hourTolerance: 0, mode },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: '7:35 means the long hand lands on 7, because 7 × 5 = 35.',
          hi: '7:35 में लंबा हाथ 7 पर जाता है, क्योंकि 7 × 5 = 35।',
          es: '7:35 significa que la manecilla larga está en el 7, porque 7 × 5 = 35.',
        },
        highlightHand: 'minute',
      },
    }),
    questionFactory({
      level: 3,
      difficultyBand: 'medium',
      skillTag: 'analog-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'What comes after 25 when you count around the clock by 5s?',
        hi: 'घड़ी पर 5-5 गिनने पर 25 के बाद क्या आता है?',
        es: '¿Qué viene después de 25 si cuentas alrededor del reloj de 5 en 5?',
      },
      options: [
        { id: '26', label: { en: '26', hi: '26', es: '26' }, isCorrect: false },
        { id: '30', label: { en: '30', hi: '30', es: '30' }, isCorrect: true },
        { id: '35', label: { en: '35', hi: '35', es: '35' }, isCorrect: false },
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
          en: 'Keep jumping by 5, not by 1.',
          hi: '1-1 नहीं, 5-5 की छलाँग लगाओ।',
          es: 'Sigue saltando de 5 en 5, no de 1 en 1.',
        },
      },
    }),
    questionFactory({
      level: 3,
      difficultyBand: 'hard',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to 2:55.',
        hi: 'घड़ी को 2:55 पर सेट करो।',
        es: 'Ajusta el reloj a las 2:55.',
      },
      canonicalTime: { hours: 2, minutes: 55, seconds: 0 },
      toleranceRule: { minuteTolerance: tolerance, hourTolerance: 0, mode },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: {
        hint: {
          en: 'At 2:55, the short hand is almost at 3—but not there yet.',
          hi: '2:55 पर छोटा हाथ 3 के बहुत पास होता है—लेकिन अभी 3 नहीं हुआ।',
          es: 'A las 2:55, la manecilla corta está casi en el 3 — pero aún no.',
        },
        highlightHand: 'both',
      },
    }),
  ];
}

