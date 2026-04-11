import { describe, expect, it } from 'vitest';
import { createLevel0Questions } from '../engine/generators/level0';
import { createLevel7Questions } from '../engine/generators/level7';
import { createLevel8Questions } from '../engine/generators/level8';
import type { HoraQuestion } from '../types/core';

// ─── shared validators ───────────────────────────────────────────────────────

function assertValidQuestion(q: HoraQuestion): void {
  expect(typeof q.id).toBe('string');
  expect(q.id.length).toBeGreaterThan(0);
  expect(q.localizedPrompt.en.length).toBeGreaterThan(0);
  expect(q.localizedPrompt.hi.length).toBeGreaterThan(0);
  expect(q.evaluationConfig).toBeDefined();
  expect(q.difficultyBand).toMatch(/^(easy|medium|hard)$/);
  expect(q.interactionType).toMatch(/^(MCQ|DRAG_CLOCK|MATCH|TIMELINE|INPUT)$/);
}

function assertAtLeastOneCorrectOption(q: HoraQuestion): void {
  if (q.options) {
    const correctCount = q.options.filter((o) => o.isCorrect).length;
    expect(correctCount).toBeGreaterThanOrEqual(1);
  }
}

function assertAllOptionsHaveLabels(q: HoraQuestion): void {
  if (q.options) {
    for (const option of q.options) {
      expect(option.label.en.length).toBeGreaterThan(0);
      expect(option.label.hi.length).toBeGreaterThan(0);
    }
  }
}

// ─── Level 0 — Time Concepts ─────────────────────────────────────────────────

describe('createLevel0Questions', () => {
  const questions = createLevel0Questions();

  it('returns exactly 6 questions', () => {
    expect(questions).toHaveLength(6);
  });

  it('every question has level = 0', () => {
    for (const q of questions) {
      expect(q.level).toBe(0);
    }
  });

  it('every question has skillTag = "time-concept"', () => {
    for (const q of questions) {
      expect(q.skillTag).toBe('time-concept');
    }
  });

  it('every question uses MCQ interaction type', () => {
    for (const q of questions) {
      expect(q.interactionType).toBe('MCQ');
    }
  });

  it('every question has valid structure (id, prompt, evaluationConfig)', () => {
    for (const q of questions) {
      assertValidQuestion(q);
    }
  });

  it('every question has at least one correct option', () => {
    for (const q of questions) {
      assertAtLeastOneCorrectOption(q);
    }
  });

  it('all option labels have en and hi text', () => {
    for (const q of questions) {
      assertAllOptionsHaveLabels(q);
    }
  });

  it('all questions have unique IDs', () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('no question checks hour, minute or second (time-concept level)', () => {
    for (const q of questions) {
      expect(q.evaluationConfig.checkHour).toBe(false);
      expect(q.evaluationConfig.checkMinute).toBe(false);
      expect(q.evaluationConfig.checkSecond).toBe(false);
    }
  });

  it('breakfast question (T0.1) marks breakfast as the correct answer', () => {
    const q = questions[0];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('breakfast');
  });

  it('afternoon question (T0.2) marks afternoon as the correct answer', () => {
    const q = questions[1];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('afternoon');
  });

  it('duration question (T0.3) marks 2 minutes as the correct answer', () => {
    const q = questions[2];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('2min');
  });

  it('T0.6 difficulty is "hard" (before/after with arithmetic)', () => {
    const last = questions[5];
    expect(last.difficultyBand).toBe('hard');
  });

  it('every question has a support hint in both en and hi', () => {
    for (const q of questions) {
      expect(q.support?.hint.en.length).toBeGreaterThan(0);
      expect(q.support?.hint.hi.length).toBeGreaterThan(0);
    }
  });
});

// ─── Level 7 — Seconds + Elapsed Time ───────────────────────────────────────

describe('createLevel7Questions', () => {
  const questions = createLevel7Questions();

  it('returns exactly 6 questions', () => {
    expect(questions).toHaveLength(6);
  });

  it('every question has level = 7', () => {
    for (const q of questions) {
      expect(q.level).toBe(7);
    }
  });

  it('uses only "seconds-read" and "elapsed-time" skill tags', () => {
    const validTags = new Set(['seconds-read', 'elapsed-time']);
    for (const q of questions) {
      expect(validTags.has(q.skillTag)).toBe(true);
    }
  });

  it('has at least one question for each skill tag', () => {
    const tags = questions.map((q) => q.skillTag);
    expect(tags).toContain('seconds-read');
    expect(tags).toContain('elapsed-time');
  });

  it('every question has valid structure', () => {
    for (const q of questions) {
      assertValidQuestion(q);
    }
  });

  it('every question has at least one correct option (MCQ) or a canonicalTime (DRAG)', () => {
    for (const q of questions) {
      const hasMcqAnswer = q.options && q.options.some((o) => o.isCorrect);
      const hasDragTime = q.canonicalTime != null;
      expect(hasMcqAnswer || hasDragTime).toBe(true);
    }
  });

  it('all option labels have en and hi text', () => {
    for (const q of questions) {
      assertAllOptionsHaveLabels(q);
    }
  });

  it('all questions have unique IDs', () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('T7.1 — "second hand" question marks "second" as correct', () => {
    const q = questions[0];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('second');
  });

  it('T7.2 — "60 seconds" question marks "60" as correct', () => {
    const q = questions[1];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('60');
  });

  it('T7.3 — stopwatch 1:45 converts to 105 seconds', () => {
    const q = questions[2];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('105');
  });

  it('T7.4 — elapsed time 2:15 to 4:45 is 2h30m', () => {
    const q = questions[3];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('2h30');
  });

  it('T7.5 — DRAG_CLOCK question has canonicalTime with seconds', () => {
    const dragQ = questions.find((q) => q.interactionType === 'DRAG_CLOCK');
    expect(dragQ).toBeDefined();
    expect(dragQ?.canonicalTime?.seconds).toBe(30);
  });

  it('T7.6 — movie elapsed time 6:50→9:05 is 2h15m', () => {
    const q = questions[5];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('2h15');
  });

  it('difficulty bands escalate from easy → medium → hard', () => {
    const bands = questions.map((q) => q.difficultyBand);
    const easy = bands.filter((b) => b === 'easy').length;
    const medium = bands.filter((b) => b === 'medium').length;
    const hard = bands.filter((b) => b === 'hard').length;
    expect(easy).toBeGreaterThan(0);
    expect(medium).toBeGreaterThan(0);
    expect(hard).toBeGreaterThan(0);
  });
});

// ─── Level 8 — Mixed Mastery + Spanish Word Problems ────────────────────────

describe('createLevel8Questions', () => {
  const questions = createLevel8Questions();

  it('returns exactly 6 questions', () => {
    expect(questions).toHaveLength(6);
  });

  it('every question has level = 8', () => {
    for (const q of questions) {
      expect(q.level).toBe(8);
    }
  });

  it('covers a mix of skill tags', () => {
    const tags = new Set(questions.map((q) => q.skillTag));
    expect(tags.size).toBeGreaterThanOrEqual(2);
  });

  it('every question has valid structure', () => {
    for (const q of questions) {
      assertValidQuestion(q);
    }
  });

  it('every question has at least one correct answer (option or DRAG canonicalTime)', () => {
    for (const q of questions) {
      const hasMcqAnswer = q.options && q.options.some((o) => o.isCorrect);
      const hasDragTime = q.canonicalTime != null;
      expect(hasMcqAnswer || hasDragTime).toBe(true);
    }
  });

  it('all questions have unique IDs', () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('T8.1 — María travel time: correct answer is 35 minutes', () => {
    const q = questions[0];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('35');
  });

  it('T8.2 — 11:45 Spanish has two correct options (both formats)', () => {
    const q = questions[1];
    const correctCount = q.options?.filter((o) => o.isCorrect).length ?? 0;
    expect(correctCount).toBe(2);
  });

  it('T8.3 — "Son las dos y media" maps to 2:30', () => {
    const q = questions[2];
    expect(q.canonicalTime?.hours).toBe(2);
    expect(q.canonicalTime?.minutes).toBe(30);
  });

  it('T8.4 — "Son las seis menos veinte" maps to 5:40', () => {
    const q = questions[3];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('5:40');
  });

  it('T8.5 — Roman IX:XX to XI:05 elapsed time is 1h45m', () => {
    const q = questions[4];
    const correct = q.options?.find((o) => o.isCorrect);
    expect(correct?.id).toBe('1h45');
  });

  it('T8.6 — "Son las nueve menos cuarto" canonicalTime is 8:45', () => {
    const q = questions[5];
    expect(q.canonicalTime?.hours).toBe(8);
    expect(q.canonicalTime?.minutes).toBe(45);
  });

  it('includes at least one DRAG_CLOCK question', () => {
    expect(questions.some((q) => q.interactionType === 'DRAG_CLOCK')).toBe(true);
  });

  it('includes at least one spanish-phrase-understand question', () => {
    expect(questions.some((q) => q.skillTag === 'spanish-phrase-understand')).toBe(true);
  });

  it('includes at least one spanish-phrase-produce question', () => {
    expect(questions.some((q) => q.skillTag === 'spanish-phrase-produce')).toBe(true);
  });

  it('all hard questions have a hint', () => {
    const hardQuestions = questions.filter((q) => q.difficultyBand === 'hard');
    for (const q of hardQuestions) {
      expect(q.support?.hint.en.length).toBeGreaterThan(0);
    }
  });
});

