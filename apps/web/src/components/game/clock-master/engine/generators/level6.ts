import { questionFactory } from '../questionFactory';
import type { HoraQuestion } from '../../types/core';

/**
 * Level 6 — Roman numeral clock face.
 * Focus error subtype: roman_swap (IV↔VI, IX↔XI)
 * roman_swap classification is handled by evaluator.ts (imports clock/roman directly).
 */
export function createLevel6Questions(): HoraQuestion[] {
  return [
    // Q1 — Identify what IX means
    questionFactory({
      level: 6,
      difficultyBand: 'easy',
      skillTag: 'roman-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'On a Roman clock face, what number is IX?',
        hi: 'रोमन घड़ी पर IX कौन सा नंबर है?',
      },
      options: [
        { id: '11', label: { en: '11', hi: '11' }, isCorrect: false },
        { id: '9', label: { en: '9', hi: '9' }, isCorrect: true },
        { id: '4', label: { en: '4', hi: '4' }, isCorrect: false },
        { id: '6', label: { en: '6', hi: '6' }, isCorrect: false },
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
          en: 'IX = 10 - 1 = 9. The I before X means "one less than ten".',
          hi: 'IX = 10 - 1 = 9. X के पहले I का मतलब "दस से एक कम"।',
        },
      },
    }),

    // Q2 — Identify IV vs VI drill
    questionFactory({
      level: 6,
      difficultyBand: 'easy',
      skillTag: 'roman-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'Which Roman numeral means 4?',
        hi: 'कौन सा रोमन अंक 4 होता है?',
      },
      options: [
        { id: 'IV', label: { en: 'IV', hi: 'IV' }, isCorrect: true },
        { id: 'VI', label: { en: 'VI', hi: 'VI' }, isCorrect: false },
        { id: 'IX', label: { en: 'IX', hi: 'IX' }, isCorrect: false },
        { id: 'XI', label: { en: 'XI', hi: 'XI' }, isCorrect: false },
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
          en: 'IV: the I comes BEFORE V, so it subtracts. VI: the I comes AFTER V, so it adds. IV = 4, VI = 6.',
          hi: 'IV में I, V के पहले है यानी घटाओ। VI में I, V के बाद है यानी जोड़ो। IV = 4, VI = 6।',
        },
      },
    }),

    // Q3 — Read time from Roman clock face (drag)
    questionFactory({
      level: 6,
      difficultyBand: 'medium',
      skillTag: 'roman-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the Roman clock to VI:XX (6:20).',
        hi: 'रोमन घड़ी को VI:XX (6:20) पर सेट करो।',
      },
      canonicalTime: { hours: 6, minutes: 20, seconds: 0 },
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
          en: 'VI is 6. The minute hand points at 4 (=20 minutes).',
          hi: 'VI यानी 6। मिनट हाथ 4 पर (=20 मिनट)।',
        },
        highlightHand: 'both',
      },
    }),

    // Q4 — IX vs XI confusion drill
    questionFactory({
      level: 6,
      difficultyBand: 'medium',
      skillTag: 'roman-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'On the Roman clock, the short hand points at XI. What hour is it?',
        hi: 'रोमन घड़ी पर छोटा हाथ XI पर है। कितने बजे हैं?',
      },
      canonicalTime: { hours: 11, minutes: 0, seconds: 0 },
      options: [
        { id: '9', label: { en: '9 (IX)', hi: '9 (IX)' }, isCorrect: false },
        { id: '11', label: { en: '11 (XI)', hi: '11 (XI)' }, isCorrect: true },
        { id: '10', label: { en: '10 (X)', hi: '10 (X)' }, isCorrect: false },
        { id: '12', label: { en: '12 (XII)', hi: '12 (XII)' }, isCorrect: false },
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
          en: 'XI = X (10) + I (1) = 11. IX = X (10) - I (1) = 9. The I position tells you add or subtract.',
          hi: 'XI = X (10) + I (1) = 11। IX = X (10) - I (1) = 9। I की जगह बताती है जोड़ना है या घटाना।',
        },
      },
    }),

    // Q5 — Hard: read full time with Roman hour
    questionFactory({
      level: 6,
      difficultyBand: 'hard',
      skillTag: 'roman-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: {
        en: 'Set the clock to IV:47 (4:47).',
        hi: 'घड़ी को IV:47 (4:47) पर सेट करो।',
      },
      canonicalTime: { hours: 4, minutes: 47, seconds: 0 },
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
          en: 'IV = 4. 47 minutes: 9 five-minute marks (45) + 2 extra ticks.',
          hi: 'IV = 4. 47 मिनट: 9 पाँच-मिनट निशान (45) + 2 अलग निशान।',
        },
        highlightHand: 'both',
      },
    }),

    // Q6 — Hard: Spanish phrase with Roman clock (integrates level 2 learning)
    questionFactory({
      level: 6,
      difficultyBand: 'hard',
      skillTag: 'roman-read',
      interactionType: 'MCQ',
      localizedPrompt: {
        en: 'A Roman clock shows IX:XV. In Spanish, this is "Son las nueve y _____".',
        hi: 'एक रोमन घड़ी IX:XV दिखाती है। स्पेनिश में यह "Son las nueve y _____" है।',
      },
      canonicalTime: { hours: 9, minutes: 15, seconds: 0 },
      options: [
        { id: 'cuarto', label: { en: 'cuarto (quarter)', hi: 'cuarto (चौथाई)' }, isCorrect: true },
        { id: 'media', label: { en: 'media (half)', hi: 'media (आधा)' }, isCorrect: false },
        { id: 'quince', label: { en: 'quince (fifteen) — also correct!', hi: 'quince (पंद्रह) — यह भी सही है!' }, isCorrect: true },
        { id: 'treinta', label: { en: 'treinta (thirty)', hi: 'treinta (तीस)' }, isCorrect: false },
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
          en: 'XV = 15 minutes. 15 minutes in Spanish = "y cuarto" (quarter past) or "y quince" (fifteen). Both are correct!',
          hi: 'XV = 15 मिनट। स्पेनिश में 15 मिनट = "y cuarto" (चौथाई) या "y quince" (पंद्रह)। दोनों सही हैं!',
        },
      },
    }),
  ];
}

