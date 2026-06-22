import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  computePriority,
  detectFatigue,
  getAttentionLimitMs,
  rankSkillsByPriority,
} from '../engine/scheduler';
import type { Attempt, HoraMastery, SkillMasteryRecord } from '../types/core';

// Fixed timestamp so Date.now() is deterministic in all tests
const NOW = 1_700_000_000_000;

// ─── helpers ────────────────────────────────────────────────────────────────

function makeAttempt(overrides: Partial<Attempt> & { correct: boolean }): Attempt {
  return {
    id: Math.random().toString(36).slice(2),
    questionId: 'q1',
    timestamp: NOW,
    promptShown: 'test prompt',
    expectedAnswer: '3:15',
    childAnswer: '3:15',
    hourCorrect: overrides.correct,
    minuteCorrect: overrides.correct,
    secondCorrect: true,
    formatCorrect: true,
    skillTag: 'analog-read',
    reflectionTriggered: false,
    level: 3,
    mode: 'practice',
    difficultyBand: 'medium',
    responseTimeMs: 3000,
    ...overrides,
  } as Attempt;
}

function makeMasteryRecord(overrides: Partial<SkillMasteryRecord> = {}): SkillMasteryRecord {
  return {
    accuracy: 0.5,
    lastNAttempts: [true],
    consecutiveCorrect: 0,
    lastPracticed: NOW,
    mastered: false,
    ...overrides,
  };
}

// ─── getAttentionLimitMs ────────────────────────────────────────────────────

describe('getAttentionLimitMs', () => {
  it('returns 20 minutes for age 8', () => {
    expect(getAttentionLimitMs(8)).toBe(20 * 60_000);
  });

  it('returns 20 minutes for age 10 (boundary)', () => {
    expect(getAttentionLimitMs(10)).toBe(20 * 60_000);
  });

  it('returns 25 minutes for age 11', () => {
    expect(getAttentionLimitMs(11)).toBe(25 * 60_000);
  });

  it('returns 25 minutes for age 13 (boundary)', () => {
    expect(getAttentionLimitMs(13)).toBe(25 * 60_000);
  });

  it('returns 35 minutes for age 14', () => {
    expect(getAttentionLimitMs(14)).toBe(35 * 60_000);
  });

  it('returns 35 minutes for age 17', () => {
    expect(getAttentionLimitMs(17)).toBe(35 * 60_000);
  });
});

// ─── computePriority ────────────────────────────────────────────────────────

describe('computePriority', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns score 0.65 when skill has never been practiced (no record)', () => {
    const result = computePriority('analog-read', {}, [], false);
    expect(result.score).toBe(0.65);
    expect(result.reason).toBe('Not yet practiced');
  });

  it('returns score 0.65 when skill record exists but has zero attempts', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ lastNAttempts: [] }),
    };
    const result = computePriority('analog-read', mastery, [], false);
    expect(result.score).toBe(0.65);
    expect(result.reason).toBe('Not yet practiced');
  });

  it('returns score 0.05 when mastered and still within spaced-repetition window', () => {
    // consecutiveCorrect = 1 → interval = 1 day; practiced 1 second ago → not due yet
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({
        mastered: true,
        consecutiveCorrect: 1,
        lastPracticed: NOW - 1_000,
        lastNAttempts: [true, true, true],
      }),
    };
    const result = computePriority('analog-read', mastery, [], false);
    expect(result.score).toBe(0.05);
    expect(result.reason).toMatch(/not due/i);
  });

  it('returns score 0.20 when mastered and spaced-repetition review is overdue', () => {
    // consecutiveCorrect = 1 → interval = 1 day; practiced 2 days ago → overdue
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({
        mastered: true,
        consecutiveCorrect: 1,
        lastPracticed: NOW - 2 * 86_400_000,
        lastNAttempts: [true, true, true],
      }),
    };
    const result = computePriority('analog-read', mastery, [], false);
    expect(result.score).toBe(0.20);
    expect(result.reason).toMatch(/review due/i);
  });

  it('uses longer spaced-repetition interval for higher consecutiveCorrect', () => {
    // consecutiveCorrect = 3 → interval = 7 days; practiced 3 days ago → still within window
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({
        mastered: true,
        consecutiveCorrect: 3,
        lastPracticed: NOW - 3 * 86_400_000,
        lastNAttempts: [true, true, true],
      }),
    };
    const result = computePriority('analog-read', mastery, [], false);
    expect(result.score).toBe(0.05); // not due yet
  });

  it('gives higher priority to a skill with low accuracy', () => {
    const lowAccMastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ accuracy: 0.1, lastNAttempts: [false] }),
    };
    const highAccMastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ accuracy: 0.9, lastNAttempts: [true] }),
    };
    const lowResult = computePriority('analog-read', lowAccMastery, [], false);
    const highResult = computePriority('analog-read', highAccMastery, [], false);
    expect(lowResult.score).toBeGreaterThan(highResult.score);
  });

  it('reduces score by ~0.10 when fatigue is detected', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ accuracy: 0.5, lastNAttempts: [true, false] }),
    };
    const withoutFatigue = computePriority('analog-read', mastery, [], false);
    const withFatigue = computePriority('analog-read', mastery, [], true);
    expect(withoutFatigue.score - withFatigue.score).toBeCloseTo(0.10, 5);
  });

  it('boosts score when the same error subtype appears 3+ times in recent attempts', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ accuracy: 0.5, lastNAttempts: [false] }),
    };
    const repeated = [
      makeAttempt({ skillTag: 'analog-read', correct: false, errorSubType: 'minute_off_by_5' }),
      makeAttempt({ skillTag: 'analog-read', correct: false, errorSubType: 'minute_off_by_5' }),
      makeAttempt({ skillTag: 'analog-read', correct: false, errorSubType: 'minute_off_by_5' }),
    ];
    const withErrors = computePriority('analog-read', mastery, repeated, false);
    const noErrors = computePriority('analog-read', mastery, [], false);
    expect(withErrors.score).toBeGreaterThan(noErrors.score);
  });

  it('score is always clamped between 0 and 1', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ accuracy: 0.0, lastNAttempts: [false] }),
    };
    const highPressureAttempts = Array.from({ length: 5 }, () =>
      makeAttempt({
        skillTag: 'analog-read',
        correct: false,
        errorSubType: 'minute_off_by_1',
        timestamp: NOW - 60_000,
      }),
    );
    const result = computePriority('analog-read', mastery, highPressureAttempts, false);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(1);
  });

  it('includes reason label for low accuracy skill', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ accuracy: 0.3, lastNAttempts: [false] }),
    };
    const result = computePriority('analog-read', mastery, [], false);
    expect(result.reason.length).toBeGreaterThan(0);
  });
});

// ─── rankSkillsByPriority ───────────────────────────────────────────────────

describe('rankSkillsByPriority', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns an empty array when mastery is empty', () => {
    expect(rankSkillsByPriority({}, [], false)).toHaveLength(0);
  });

  it('returns skills sorted by priority descending', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({ accuracy: 0.1, lastNAttempts: [false] }), // high priority
      'digital-read': makeMasteryRecord({ accuracy: 0.9, lastNAttempts: [true] }), // low priority
    };
    const result = rankSkillsByPriority(mastery, [], false);
    expect(result[0].skillTag).toBe('analog-read');
    expect(result[1].skillTag).toBe('digital-read');
    expect(result[0].score).toBeGreaterThan(result[1].score);
  });

  it('places mastered skills below unmastered skills', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord({
        mastered: true,
        consecutiveCorrect: 1,
        lastPracticed: NOW - 1_000, // within window → score 0.05
        lastNAttempts: [true],
      }),
      'digital-read': makeMasteryRecord({ accuracy: 0.5, lastNAttempts: [true, false] }),
    };
    const result = rankSkillsByPriority(mastery, [], false);
    const analogIdx = result.findIndex((r) => r.skillTag === 'analog-read');
    const digitalIdx = result.findIndex((r) => r.skillTag === 'digital-read');
    expect(analogIdx).toBeGreaterThan(digitalIdx);
  });

  it('returns one entry per skill tag in mastery', () => {
    const mastery: HoraMastery = {
      'analog-read': makeMasteryRecord(),
      'digital-read': makeMasteryRecord(),
      'roman-read': makeMasteryRecord(),
    };
    const result = rankSkillsByPriority(mastery, [], false);
    expect(result).toHaveLength(3);
  });
});

// ─── detectFatigue ──────────────────────────────────────────────────────────

describe('detectFatigue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // --- no fatigue ---

  it('returns no fatigue when fewer than 3 recent attempts', () => {
    const attempts = [
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.detected).toBe(false);
    expect(result.level).toBe('none');
    expect(result.recommendedAction.type).toBe('NONE');
  });

  it('returns no fatigue for consistently correct steady-paced performance', () => {
    const attempts = Array.from({ length: 5 }, () =>
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
    );
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.detected).toBe(false);
    expect(result.level).toBe('none');
  });

  // --- Signal 1: response time increasing ---

  it('detects Signal 1 — response time increasing > 20%', () => {
    // avgFirst2 = 1050ms, avgLast2 = 1650ms → ratio 1.57 > 1.2
    const attempts = [
      makeAttempt({ correct: true, responseTimeMs: 1000 }),
      makeAttempt({ correct: true, responseTimeMs: 1100 }),
      makeAttempt({ correct: true, responseTimeMs: 1200 }),
      makeAttempt({ correct: true, responseTimeMs: 1500 }),
      makeAttempt({ correct: true, responseTimeMs: 1800 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals).toContain('Response time increasing');
  });

  it('does NOT detect Signal 1 when response time increase is under 20%', () => {
    // avgFirst2 = 2000, avgLast2 = 2200 → ratio 1.1 < 1.2
    const attempts = Array.from({ length: 5 }, (_, i) =>
      makeAttempt({ correct: true, responseTimeMs: 2000 + i * 50 }),
    );
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals).not.toContain('Response time increasing');
  });

  // --- Signal 2: accuracy dropping ---

  it('detects Signal 2 — accuracy below 50% in last 5 attempts', () => {
    const attempts = [
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals).toContain('Accuracy below 50% in last 5 items');
  });

  it('does NOT detect Signal 2 when accuracy is exactly 50%', () => {
    const attempts = [
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals).not.toContain('Accuracy below 50% in last 5 items');
  });

  // --- Signal 3: same error subtype repeated ---

  it('detects Signal 3 — same errorSubType in all 3 most recent attempts', () => {
    const attempts = [
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals.some((s) => s.startsWith('Repeated error:'))).toBe(true);
  });

  it('does NOT detect Signal 3 when error subtypes differ in last 3 attempts', () => {
    const attempts = [
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'hour_lagging' }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals.some((s) => s.startsWith('Repeated error:'))).toBe(false);
  });

  // --- Signal 4: fast guessing ---

  it('detects Signal 4 — fast guessing (>=2 fast incorrect answers < 1.5s)', () => {
    const attempts = [
      makeAttempt({ correct: false, responseTimeMs: 800 }),
      makeAttempt({ correct: false, responseTimeMs: 900 }),
      makeAttempt({ correct: true,  responseTimeMs: 3000 }),
      makeAttempt({ correct: true,  responseTimeMs: 3000 }),
      makeAttempt({ correct: true,  responseTimeMs: 3000 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals).toContain('Fast guessing pattern detected');
  });

  it('does NOT detect Signal 4 when fast answers are correct', () => {
    const attempts = Array.from({ length: 5 }, () =>
      makeAttempt({ correct: true, responseTimeMs: 500 }),
    );
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals).not.toContain('Fast guessing pattern detected');
  });

  it('does NOT detect Signal 4 when only 1 fast incorrect answer', () => {
    const attempts = [
      makeAttempt({ correct: false, responseTimeMs: 800 }),
      makeAttempt({ correct: true,  responseTimeMs: 3000 }),
      makeAttempt({ correct: true,  responseTimeMs: 3000 }),
      makeAttempt({ correct: true,  responseTimeMs: 3000 }),
      makeAttempt({ correct: true,  responseTimeMs: 3000 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals).not.toContain('Fast guessing pattern detected');
  });

  // --- Signal 5: session duration ---

  it('detects Signal 5 — session exceeds attention limit for age 10 (20 min)', () => {
    const attempts = Array.from({ length: 5 }, () =>
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
    );
    // Session started 25 minutes ago → exceeds 20-min limit for age 10
    const result = detectFatigue(attempts, NOW - 25 * 60_000, 10);
    expect(result.signals.some((s) => s.includes('minute'))).toBe(true);
    expect(result.detected).toBe(true);
  });

  it('detects Signal 5 for age 13 at 26 minutes (exceeds 25-min limit)', () => {
    const attempts = Array.from({ length: 5 }, () =>
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
    );
    const result = detectFatigue(attempts, NOW - 26 * 60_000, 13);
    expect(result.detected).toBe(true);
  });

  it('does NOT detect Signal 5 when session is within the attention limit', () => {
    const attempts = Array.from({ length: 5 }, () =>
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
    );
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.signals.some((s) => s.includes('minute'))).toBe(false);
  });

  // --- fatigue levels ---

  it('returns HIGH fatigue + SUGGEST_BREAK when 3+ signals are active', () => {
    // Signal 1 (time increasing) + Signal 2 (accuracy 0%) + Signal 4 (fast guessing)
    const attempts = [
      makeAttempt({ correct: false, responseTimeMs: 800 }),   // fast+wrong → Signal 4
      makeAttempt({ correct: false, responseTimeMs: 900 }),   // fast+wrong → Signal 4
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 3000 }),
      makeAttempt({ correct: false, responseTimeMs: 4000 }),  // Signal 1 + Signal 2
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.level).toBe('high');
    expect(result.recommendedAction.type).toBe('SUGGEST_BREAK');
  });

  it('SUGGEST_BREAK message includes both English and Hindi', () => {
    const attempts = Array.from({ length: 5 }, () =>
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
    );
    // Force high fatigue via session overtime
    const result = detectFatigue(attempts, NOW - 25 * 60_000, 10);
    if (result.recommendedAction.type === 'SUGGEST_BREAK') {
      expect(result.recommendedAction.message.en.length).toBeGreaterThan(0);
      expect(result.recommendedAction.message.hi.length).toBeGreaterThan(0);
    }
  });

  it('returns HIGH fatigue when session is overtime (Signal 5 alone)', () => {
    const attempts = Array.from({ length: 5 }, () =>
      makeAttempt({ correct: true, responseTimeMs: 2000 }),
    );
    const result = detectFatigue(attempts, NOW - 21 * 60_000, 8);
    expect(result.level).toBe('high');
    expect(result.recommendedAction.type).toBe('SUGGEST_BREAK');
  });

  it('returns MODERATE fatigue + LOWER_DIFFICULTY when repeated subtype + accuracy drop', () => {
    // Signal 2 (accuracy 1/5 = 0.2 < 0.5) + Signal 3 (same subtype in last 3)
    // signalCount = 2 → moderate; allSameSubtype = true → LOWER_DIFFICULTY
    const attempts = [
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
      makeAttempt({ correct: false, responseTimeMs: 2000, errorSubType: 'roman_swap' }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.level).toBe('moderate');
    expect(result.recommendedAction.type).toBe('LOWER_DIFFICULTY');
  });

  it('returns MODERATE fatigue + QUICK_WIN for two different signals (no subtype repeat)', () => {
    // Signal 1 (time increasing) + Signal 2 (accuracy < 50%)
    const attempts = [
      makeAttempt({ correct: true,  responseTimeMs: 1000 }),
      makeAttempt({ correct: true,  responseTimeMs: 1100 }),
      makeAttempt({ correct: false, responseTimeMs: 1200 }),
      makeAttempt({ correct: false, responseTimeMs: 1500 }),
      makeAttempt({ correct: false, responseTimeMs: 1800 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.level).toBe('moderate');
    expect(result.recommendedAction.type).toBe('QUICK_WIN');
  });

  it('returns MILD fatigue + SWITCH_TO_MCQ for a single signal', () => {
    // Only Signal 2: accuracy = 1/5 < 50%. All same response time → no Signal 1.
    const attempts = [
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.level).toBe('mild');
    expect(result.recommendedAction.type).toBe('SWITCH_TO_MCQ');
  });

  it('detected flag is true whenever level is not none', () => {
    // Mild fatigue scenario
    const attempts = [
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
      makeAttempt({ correct: true,  responseTimeMs: 2000 }),
      makeAttempt({ correct: false, responseTimeMs: 2000 }),
    ];
    const result = detectFatigue(attempts, NOW - 5_000, 10);
    expect(result.detected).toBe(result.level !== 'none');
  });
});

