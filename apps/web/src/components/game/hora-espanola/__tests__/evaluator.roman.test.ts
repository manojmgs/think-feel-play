import { describe, expect, it } from 'vitest';
import { evaluateAnswer } from '../engine/evaluator';
import { questionFactory } from '../engine/questionFactory';

/**
 * Evaluator — roman_swap classification tests (Phase 4, PRD EC-4 / EC-5).
 *
 * classifyChoiceError fires roman_swap when:
 *   - skillTag = 'roman-read' AND canonicalTime is set
 *   - The selected option ID is a Roman numeral string
 *   - fromRoman(selectedId) and expectedHour form a classic swap pair
 *     (IV↔VI = 4↔6, IX↔XI = 9↔11)
 */

// ─── helpers ─────────────────────────────────────────────────────────────────

function romanQuestion(canonicalHour: number, options: Array<{ id: string; isCorrect: boolean }>) {
  return questionFactory({
    level: 6,
    difficultyBand: 'medium',
    skillTag: 'roman-read',
    interactionType: 'MCQ',
    localizedPrompt: {
      en: `What hour does ${canonicalHour} show?`,
      hi: `${canonicalHour} कौन सा समय है?`,
    },
    canonicalTime: { hours: canonicalHour, minutes: 0, seconds: 0 },
    options: options.map(({ id, isCorrect }) => ({
      id,
      label: { en: id, hi: id },
      isCorrect,
    })),
    evaluationConfig: {
      checkHour: false,
      checkMinute: false,
      checkSecond: false,
      checkFormat: false,
      acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'hint', hi: 'संकेत' } },
  });
}

// ─── IV ↔ VI (4 ↔ 6) swap pair ───────────────────────────────────────────────

describe('evaluator — roman_swap (IV ↔ VI, 4 ↔ 6)', () => {
  const q = romanQuestion(4, [
    { id: 'IV', isCorrect: true },
    { id: 'VI', isCorrect: false },
    { id: 'IX', isCorrect: false },
    { id: 'XI', isCorrect: false },
  ]);

  it('classifies selecting VI when IV is correct as roman_swap', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'VI' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('roman_swap');
  });

  it('classifies selecting IX when IV is correct as format_confusion (not a swap pair)', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'IX' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('format_confusion');
  });

  it('classifies selecting XI when IV is correct as format_confusion', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'XI' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('format_confusion');
  });

  it('marks selecting IV as correct with no errorSubType', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'IV' });
    expect(result.correct).toBe(true);
    expect(result.errorSubType).toBeUndefined();
  });
});

describe('evaluator — roman_swap reverse (VI expected, IV selected)', () => {
  const q = romanQuestion(6, [
    { id: 'VI', isCorrect: true },
    { id: 'IV', isCorrect: false },
    { id: 'IX', isCorrect: false },
    { id: 'XI', isCorrect: false },
  ]);

  it('classifies selecting IV when VI is correct as roman_swap', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'IV' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('roman_swap');
  });

  it('marks selecting VI as correct', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'VI' });
    expect(result.correct).toBe(true);
  });
});

// ─── IX ↔ XI (9 ↔ 11) swap pair ─────────────────────────────────────────────

describe('evaluator — roman_swap (IX ↔ XI, 9 ↔ 11)', () => {
  const q = romanQuestion(9, [
    { id: 'IX', isCorrect: true },
    { id: 'XI', isCorrect: false },
    { id: 'IV', isCorrect: false },
    { id: 'VI', isCorrect: false },
  ]);

  it('classifies selecting XI when IX is correct as roman_swap', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'XI' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('roman_swap');
  });

  it('classifies selecting IV when IX is correct as format_confusion', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'IV' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('format_confusion');
  });

  it('marks selecting IX as correct with no errorSubType', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'IX' });
    expect(result.correct).toBe(true);
    expect(result.errorSubType).toBeUndefined();
  });
});

describe('evaluator — roman_swap reverse (XI expected, IX selected)', () => {
  const q = romanQuestion(11, [
    { id: 'XI', isCorrect: true },
    { id: 'IX', isCorrect: false },
    { id: 'IV', isCorrect: false },
    { id: 'VI', isCorrect: false },
  ]);

  it('classifies selecting IX when XI is correct as roman_swap', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'IX' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('roman_swap');
  });

  it('marks selecting XI as correct', () => {
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'XI' });
    expect(result.correct).toBe(true);
  });
});

// ─── Non-roman-read skill → always format_confusion ──────────────────────────

describe('evaluator — non roman-read skill does not produce roman_swap', () => {
  const digitalQ = questionFactory({
    level: 5,
    difficultyBand: 'medium',
    skillTag: 'digital-read',
    interactionType: 'MCQ',
    localizedPrompt: { en: 'What time is shown?', hi: 'क्या समय दिखाई देता है?' },
    canonicalTime: { hours: 4, minutes: 0, seconds: 0 },
    options: [
      { id: 'IV',    label: { en: 'IV',    hi: 'IV'    }, isCorrect: false },
      { id: 'VI',    label: { en: 'VI',    hi: 'VI'    }, isCorrect: false },
      { id: '4:00',  label: { en: '4:00',  hi: '4:00'  }, isCorrect: true  },
    ],
    evaluationConfig: {
      checkHour: false,
      checkMinute: false,
      checkSecond: false,
      checkFormat: false,
      acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'hint', hi: 'संकेत' } },
  });

  it('classifies wrong answer as format_confusion, not roman_swap', () => {
    const result = evaluateAnswer(digitalQ, { type: 'choice', optionId: 'VI' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('format_confusion');
    expect(result.errorSubType).not.toBe('roman_swap');
  });
});

// ─── roman-read without canonicalTime → always format_confusion ──────────────

describe('evaluator — roman-read without canonicalTime does not produce roman_swap', () => {
  const noTimeQ = questionFactory({
    level: 6,
    difficultyBand: 'easy',
    skillTag: 'roman-read',
    interactionType: 'MCQ',
    localizedPrompt: { en: 'Which numeral is 4?', hi: '4 कौन सा अंक है?' },
    // no canonicalTime
    options: [
      { id: 'IV', label: { en: 'IV', hi: 'IV' }, isCorrect: true },
      { id: 'VI', label: { en: 'VI', hi: 'VI' }, isCorrect: false },
    ],
    evaluationConfig: {
      checkHour: false,
      checkMinute: false,
      checkSecond: false,
      checkFormat: false,
      acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'hint', hi: 'संकेत' } },
  });

  it('classifies wrong answer as format_confusion when no canonicalTime', () => {
    const result = evaluateAnswer(noTimeQ, { type: 'choice', optionId: 'VI' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('format_confusion');
  });
});

// ─── edge cases ──────────────────────────────────────────────────────────────

describe('evaluator — roman_swap edge cases', () => {
  it('normalises hour 12 correctly (12 % 12 || 12 = 12, not a swap pair)', () => {
    const q = romanQuestion(12, [
      { id: 'XII', isCorrect: true },
      { id: 'XI',  isCorrect: false },
    ]);
    // XI = 11; isRomanSwapPair(12, 11) → neither swap pair → format_confusion
    const result = evaluateAnswer(q, { type: 'choice', optionId: 'XI' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('format_confusion');
  });

  it('arabic string option IDs (not valid Roman) produce format_confusion', () => {
    // If option IDs are arabic strings, fromRoman returns null → falls through to format_confusion
    const q = questionFactory({
      level: 6,
      difficultyBand: 'medium',
      skillTag: 'roman-read',
      interactionType: 'MCQ',
      localizedPrompt: { en: 'What is IX?', hi: 'IX क्या है?' },
      canonicalTime: { hours: 9, minutes: 0, seconds: 0 },
      options: [
        { id: '9',  label: { en: '9',  hi: '9'  }, isCorrect: true  },
        { id: '11', label: { en: '11', hi: '11' }, isCorrect: false },
      ],
      evaluationConfig: {
        checkHour: false,
        checkMinute: false,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: { hint: { en: 'hint', hi: 'संकेत' } },
    });
    // fromRoman('11') = null → path 2: correctArabic = fromRoman('9') = null → format_confusion
    const result = evaluateAnswer(q, { type: 'choice', optionId: '11' });
    expect(result.correct).toBe(false);
    expect(result.errorSubType).toBe('format_confusion');
  });
});

