import { describe, expect, it } from 'vitest';
import { evaluateAnswer } from '../engine/evaluator';
import { questionFactory } from '../engine/questionFactory';

describe('hora-espanola evaluator', () => {
  const dragQuestion = questionFactory({
    level: 3,
    difficultyBand: 'medium',
    skillTag: 'analog-read',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: { en: 'Set the clock to 3:15', hi: 'घड़ी को 3:15 पर सेट करो' },
    fr: Set the clock to 3:15Set the clock to 3:15Set the clock to 3:15,
    canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
    toleranceRule: { minuteTolerance: 2, hourTolerance: 0, mode: 'kids' },
    evaluationConfig: {
      checkHour: true,
      checkMinute: true,
      checkSecond: false,
      checkFormat: false,
      acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'Count by 5', hi: '5-5 गिनो' } },
  });

  it('returns partial correctness when minutes are right and hour is wrong', () => {
    const result = evaluateAnswer(dragQuestion, {
      type: 'time',
      value: { hours: 2, minutes: 15, seconds: 0 },
    });

    expect(result.correct).toBe(false);
    expect(result.minuteCorrect).toBe(true);
    expect(result.hourCorrect).toBe(false);
    expect(result.partialCorrect).toBe(true);
    expect(result.errorSubType).toBe('hour_lagging');
  });

  it('accepts level 3 tolerance in kids mode', () => {
    const result = evaluateAnswer(dragQuestion, {
      type: 'time',
      value: { hours: 3, minutes: 13, seconds: 0 },
    });

    expect(result.correct).toBe(true);
  });

  it('accepts both Spanish phrase formats', () => {
    const phraseQuestion = questionFactory({
      level: 2,
      difficultyBand: 'easy',
      skillTag: 'spanish-phrase-understand',
      interactionType: 'INPUT',
      localizedPrompt: { en: 'Write 3:15 in Spanish', hi: '3:15 स्पैनिश में लिखो' },
      canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: true,
        acceptBothSpanishFormats: true,
      },
      support: { hint: { en: 'Use the time phrase', hi: 'समय वाला वाक्य लिखो' } },
    });

    expect(evaluateAnswer(phraseQuestion, { type: 'phrase', value: 'Son las tres y cuarto' }).correct).toBe(true);
    expect(evaluateAnswer(phraseQuestion, { type: 'phrase', value: 'Las tres y quince' }).correct).toBe(true);
  });
});

