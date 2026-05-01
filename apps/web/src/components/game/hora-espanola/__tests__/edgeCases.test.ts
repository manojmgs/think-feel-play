import { describe, expect, it } from 'vitest';
import { evaluateAnswer } from '../engine/evaluator';
import { detectFatigue } from '../engine/scheduler';
import { questionFactory } from '../engine/questionFactory';
import {
  clampClockPoint,
  formatTime24,
  getHourDifference,
  timeToAngle,
  toDisplayHour,
} from '../clock/timeMath';
import { parseSpanishTimePhrase } from '../i18n/timeParsing.es';
import { migrateHoraState } from '../state/migration';
import type { Attempt } from '../types/core';

// ─── EC-1: 12:00 vs 0:00 ─────────────────────────────────────────────────────
/**
 * PRD §12.1 EC-1
 * Internal TimeModel: {hours:0} (midnight) ≠ {hours:12} (noon).
 * Display: both show "12" on the analog face.
 * The evaluator's getHourDifference normalises by %12 so both map to the
 * same clock-face position — the child cannot distinguish them on an analog clock.
 */
describe('EC-1 — 12:00 vs 0:00', () => {
  it('toDisplayHour returns 12 for both hour=0 and hour=12', () => {
    expect(toDisplayHour(0)).toBe(12);
    expect(toDisplayHour(12)).toBe(12);
  });

  it('hour-hand angle is 0° for both midnight and noon', () => {
    expect(timeToAngle({ hours: 0, minutes: 0, seconds: 0 }, 'hour')).toBeCloseTo(0, 5);
    expect(timeToAngle({ hours: 12, minutes: 0, seconds: 0 }, 'hour')).toBeCloseTo(0, 5);
  });

  it('formatTime24 distinguishes midnight from noon in 24-h format', () => {
    expect(formatTime24({ hours: 0, minutes: 0, seconds: 0 })).toBe('00:00');
    expect(formatTime24({ hours: 12, minutes: 0, seconds: 0 })).toBe('12:00');
  });

  it('evaluator treats 0:00 answer as correct for a 12:00 canonical question (analog face equiv)', () => {
    const q = questionFactory({
      level: 1,
      difficultyBand: 'easy',
      skillTag: 'analog-read',
      interactionType: 'DRAG_CLOCK',
      localizedPrompt: { en: 'Set the clock to 12:00', hi: 'घड़ी को 12:00 पर सेट करो' },
      fr: Set the clock to 12:00Set the clock to 12:00Set the clock to 12:00,
      canonicalTime: { hours: 12, minutes: 0, seconds: 0 },
      toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'kids' },
      evaluationConfig: {
        checkHour: true,
        checkMinute: true,
        checkSecond: false,
        checkFormat: false,
        acceptBothSpanishFormats: false,
      },
      support: { hint: { en: 'Both hands point to 12', hi: 'दोनों हाथ 12 पर हैं' } },
    });
    // {hours:0} and {hours:12} both display as 12 on the face → hour diff = 0
    const result = evaluateAnswer(q, { type: 'time', value: { hours: 0, minutes: 0, seconds: 0 } });
    expect(result.correct).toBe(true);
    expect(result.hourCorrect).toBe(true);
  });

  it('getHourDifference between 0:00 and 12:00 is 0 (same clock-face position)', () => {
    expect(getHourDifference(
      { hours: 0, minutes: 0, seconds: 0 },
      { hours: 12, minutes: 0, seconds: 0 },
    )).toBe(0);
  });
});

// ─── EC-2: 11:59 → 12:00 transition ─────────────────────────────────────────
/**
 * PRD §12.1 EC-2
 * The hour hand at 11:59 should be just before 360° (≈359.5°), and at 12:00
 * it wraps to 0°.  The angular DIFFERENCE between consecutive minute steps
 * near midnight must be tiny — confirming smooth, glitch-free rendering.
 */
describe('EC-2 — 11:59 → 12:00 transition', () => {
  it('hour hand at 11:59 is just before 360° (≈359.5°)', () => {
    const angle = timeToAngle({ hours: 11, minutes: 59, seconds: 0 }, 'hour');
    expect(angle).toBeCloseTo(359.5, 1);
    expect(angle).toBeLessThan(360);
  });

  it('hour hand at 12:00 wraps cleanly to 0°', () => {
    expect(timeToAngle({ hours: 12, minutes: 0, seconds: 0 }, 'hour')).toBeCloseTo(0, 5);
    expect(timeToAngle({ hours: 0, minutes: 0, seconds: 0 }, 'hour')).toBeCloseTo(0, 5);
  });

  it('minute hand at 11:59 is at 354°, not a backwards jump', () => {
    expect(timeToAngle({ hours: 11, minutes: 59, seconds: 0 }, 'minute')).toBeCloseTo(354, 1);
  });

  it('hour hand advances only ~0.5° per minute near midnight (no large jump)', () => {
    const at11_58 = timeToAngle({ hours: 11, minutes: 58, seconds: 0 }, 'hour');
    const at11_59 = timeToAngle({ hours: 11, minutes: 59, seconds: 0 }, 'hour');
    expect(at11_59 - at11_58).toBeCloseTo(0.5, 2);
  });
});

// ─── EC-3: Roman IX vs XI ─────────────────────────────────────────────────────
/**
 * PRD §12.1 EC-3
 * IX (9) and XI (11) are a classic confusion pair.  The evaluator must
 * classify each independently and tag the swap as roman_swap.
 * (Full roman_swap drill lives in evaluator.roman.test.ts — this test asserts
 * the critical EC distinction in isolation.)
 */
describe('EC-3 — Roman IX vs XI distinct evaluation', () => {
  const qIX = questionFactory({
    level: 6,
    difficultyBand: 'medium',
    skillTag: 'roman-read',
    interactionType: 'MCQ',
    localizedPrompt: { en: 'What hour is IX?', hi: 'IX का समय क्या है?' },
    canonicalTime: { hours: 9, minutes: 0, seconds: 0 },
    options: [
      { id: 'IX', label: { en: 'IX', hi: 'IX' }, isCorrect: true },
      { id: 'XI', label: { en: 'XI', hi: 'XI' }, isCorrect: false },
    ],
    evaluationConfig: {
      checkHour: false, checkMinute: false, checkSecond: false,
      checkFormat: false, acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'hint', hi: 'संकेत' } },
  });

  it('correctly selects IX → correct, no errorSubType', () => {
    const r = evaluateAnswer(qIX, { type: 'choice', optionId: 'IX' });
    expect(r.correct).toBe(true);
    expect(r.errorSubType).toBeUndefined();
  });

  it('confuses XI for IX → roman_swap subtype', () => {
    const r = evaluateAnswer(qIX, { type: 'choice', optionId: 'XI' });
    expect(r.correct).toBe(false);
    expect(r.errorSubType).toBe('roman_swap');
  });
});

// ─── EC-4: Roman IV vs VI ─────────────────────────────────────────────────────
/**
 * PRD §12.1 EC-4
 * IV (4) and VI (6) are the other classic swap pair.
 */
describe('EC-4 — Roman IV vs VI distinct evaluation', () => {
  const qVI = questionFactory({
    level: 6,
    difficultyBand: 'medium',
    skillTag: 'roman-read',
    interactionType: 'MCQ',
    localizedPrompt: { en: 'What hour is VI?', hi: 'VI का समय क्या है?' },
    canonicalTime: { hours: 6, minutes: 0, seconds: 0 },
    options: [
      { id: 'VI', label: { en: 'VI', hi: 'VI' }, isCorrect: true },
      { id: 'IV', label: { en: 'IV', hi: 'IV' }, isCorrect: false },
    ],
    evaluationConfig: {
      checkHour: false, checkMinute: false, checkSecond: false,
      checkFormat: false, acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'hint', hi: 'संकेत' } },
  });

  it('correctly selects VI → correct', () => {
    const r = evaluateAnswer(qVI, { type: 'choice', optionId: 'VI' });
    expect(r.correct).toBe(true);
    expect(r.errorSubType).toBeUndefined();
  });

  it('confuses IV for VI → roman_swap subtype', () => {
    const r = evaluateAnswer(qVI, { type: 'choice', optionId: 'IV' });
    expect(r.correct).toBe(false);
    expect(r.errorSubType).toBe('roman_swap');
  });
});

// ─── EC-5: Drag outside clock bounds ─────────────────────────────────────────
/**
 * PRD §12.1 EC-5
 * Pointer events outside the SVG radius must be clamped to the circle's edge.
 * No crash; the returned point must be within (or exactly at) radius.
 */
describe('EC-5 — Drag outside clock bounds (pointer clamping)', () => {
  const RADIUS = 100;

  it('point well outside to the right is clamped to x=radius, y≈0', () => {
    const { x, y } = clampClockPoint(300, 0, RADIUS);
    expect(x).toBeCloseTo(RADIUS, 5);
    expect(y).toBeCloseTo(0, 5);
    expect(Math.sqrt(x * x + y * y)).toBeCloseTo(RADIUS, 3);
  });

  it('point well outside diagonally is clamped to the circle edge', () => {
    const { x, y } = clampClockPoint(200, 200, RADIUS);
    const dist = Math.sqrt(x * x + y * y);
    expect(dist).toBeCloseTo(RADIUS, 3);
  });

  it('point inside the circle is returned unchanged', () => {
    const { x, y } = clampClockPoint(50, 50, RADIUS);
    expect(x).toBe(50);
    expect(y).toBe(50);
  });

  it('center point (0,0) is returned unchanged and does not crash', () => {
    const { x, y } = clampClockPoint(0, 0, RADIUS);
    expect(x).toBe(0);
    expect(y).toBe(0);
  });

  it('exact boundary point is returned unchanged', () => {
    const { x, y } = clampClockPoint(RADIUS, 0, RADIUS);
    expect(x).toBeCloseTo(RADIUS, 5);
    expect(y).toBeCloseTo(0, 5);
  });
});

// ─── EC-6: Level 3 tolerance ±2 min ──────────────────────────────────────────
/**
 * PRD §12.1 EC-6
 * Kids mode: ±2 minute tolerance → 3:13 accepted, 3:12 rejected.
 * Challenge mode: 0 tolerance → 3:13 rejected.
 */
describe('EC-6 — Tolerance ±2 min (kids vs challenge mode)', () => {
  const kidsQ = questionFactory({
    level: 3,
    difficultyBand: 'medium',
    skillTag: 'analog-read',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: { en: 'Set to 3:15', hi: '3:15 पर सेट करो' },
    fr: Set to 3:15Set to 3:15Set to 3:15,
    canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
    toleranceRule: { minuteTolerance: 2, hourTolerance: 0, mode: 'kids' },
    evaluationConfig: {
      checkHour: true, checkMinute: true, checkSecond: false,
      checkFormat: false, acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'Count by 5', hi: '5-5 गिनो' } },
  });

  const challengeQ = questionFactory({
    level: 4,
    difficultyBand: 'hard',
    skillTag: 'analog-read',
    interactionType: 'DRAG_CLOCK',
    localizedPrompt: { en: 'Set to 3:15', hi: '3:15 पर सेट करो' },
    fr: Set to 3:15Set to 3:15Set to 3:15,
    canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
    toleranceRule: { minuteTolerance: 0, hourTolerance: 0, mode: 'challenge' },
    evaluationConfig: {
      checkHour: true, checkMinute: true, checkSecond: false,
      checkFormat: false, acceptBothSpanishFormats: false,
    },
    support: { hint: { en: 'Exact minute required', hi: 'सटीक मिनट चाहिए' } },
  });

  it('3:13 is accepted in kids mode (diff=2, within ±2)', () => {
    const r = evaluateAnswer(kidsQ, { type: 'time', value: { hours: 3, minutes: 13, seconds: 0 } });
    expect(r.correct).toBe(true);
  });

  it('3:17 is accepted in kids mode (diff=2, within ±2)', () => {
    const r = evaluateAnswer(kidsQ, { type: 'time', value: { hours: 3, minutes: 17, seconds: 0 } });
    expect(r.correct).toBe(true);
  });

  it('3:12 is rejected in kids mode (diff=3, exceeds ±2)', () => {
    const r = evaluateAnswer(kidsQ, { type: 'time', value: { hours: 3, minutes: 12, seconds: 0 } });
    expect(r.correct).toBe(false);
  });

  it('3:13 is rejected in challenge mode (0 tolerance)', () => {
    const r = evaluateAnswer(challengeQ, { type: 'time', value: { hours: 3, minutes: 13, seconds: 0 } });
    expect(r.correct).toBe(false);
  });

  it('3:15 exact is accepted in both modes', () => {
    const rKids = evaluateAnswer(kidsQ, { type: 'time', value: { hours: 3, minutes: 15, seconds: 0 } });
    const rChallenge = evaluateAnswer(challengeQ, { type: 'time', value: { hours: 3, minutes: 15, seconds: 0 } });
    expect(rKids.correct).toBe(true);
    expect(rChallenge.correct).toBe(true);
  });
});

// ─── EC-7: Spanish phrase equivalence ────────────────────────────────────────
/**
 * PRD §12.1 EC-7
 * "Son las tres y cuarto" and "Las tres y quince" are both valid for 3:15.
 * Both forms must parse to the same TimeModel and evaluate as correct.
 */
describe('EC-7 — Spanish phrase equivalence (3:15)', () => {
  it('parses "Son las tres y cuarto" to {hours:3, minutes:15}', () => {
    const r = parseSpanishTimePhrase('Son las tres y cuarto');
    expect(r).toEqual({ hours: 3, minutes: 15, seconds: 0 });
  });

  it('parses "Las tres y quince" to {hours:3, minutes:15}', () => {
    const r = parseSpanishTimePhrase('Las tres y quince');
    expect(r).toEqual({ hours: 3, minutes: 15, seconds: 0 });
  });

  it('evaluator accepts both forms when acceptBothSpanishFormats=true', () => {
    const phraseQ = questionFactory({
      level: 2,
      difficultyBand: 'easy',
      skillTag: 'spanish-phrase-understand',
      interactionType: 'INPUT',
      localizedPrompt: { en: 'Write 3:15 in Spanish', hi: '3:15 स्पैनिश में लिखो' },
      canonicalTime: { hours: 3, minutes: 15, seconds: 0 },
      evaluationConfig: {
        checkHour: false, checkMinute: false, checkSecond: false,
        checkFormat: true, acceptBothSpanishFormats: true,
      },
      support: { hint: { en: 'Use time phrase', hi: 'समय वाक्य' } },
    });

    expect(evaluateAnswer(phraseQ, { type: 'phrase', value: 'Son las tres y cuarto' }).correct).toBe(true);
    expect(evaluateAnswer(phraseQ, { type: 'phrase', value: 'Las tres y quince' }).correct).toBe(true);
  });
});

// ─── EC-8: Leading zeros ──────────────────────────────────────────────────────
/**
 * PRD §12.1 EC-8
 * Digital format must display leading zeros: 09:05 not 9:5.
 */
describe('EC-8 — Leading zeros in digital format', () => {
  it('09:05 — single-digit hour and minute both zero-padded', () => {
    expect(formatTime24({ hours: 9, minutes: 5, seconds: 0 })).toBe('09:05');
  });

  it('00:00 — midnight is fully zero-padded', () => {
    expect(formatTime24({ hours: 0, minutes: 0, seconds: 0 })).toBe('00:00');
  });

  it('01:01 — both components zero-padded', () => {
    expect(formatTime24({ hours: 1, minutes: 1, seconds: 0 })).toBe('01:01');
  });

  it('10:10 — no padding needed for double-digit values', () => {
    expect(formatTime24({ hours: 10, minutes: 10, seconds: 0 })).toBe('10:10');
  });

  it('00:05 — midnight with 5 minutes', () => {
    expect(formatTime24({ hours: 0, minutes: 5, seconds: 0 })).toBe('00:05');
  });
});

// ─── EC-9: Corrupt localStorage ───────────────────────────────────────────────
/**
 * PRD §12.1 EC-9
 * migrateHoraState must handle every form of corrupt / missing data without
 * throwing.  The result must always be a valid HoraPersistedState.
 */
describe('EC-9 — Corrupt localStorage graceful reset', () => {
  it('null raw data → default state, no throw', () => {
    const state = migrateHoraState(null);
    expect(state.version).toBe(2);
    expect(state.profile.currentLevel).toBe(1);
    expect(Array.isArray(state.attempts)).toBe(true);
  });

  it('undefined raw data → default state', () => {
    const state = migrateHoraState(undefined);
    expect(state.version).toBe(2);
    expect(state.profile.currentLevel).toBe(1);
  });

  it('string raw data → default state', () => {
    const state = migrateHoraState('{"not":"valid json state"}');
    // typeof string → falls through to createDefaultHoraState
    expect(state.version).toBe(2);
    expect(state.attempts).toEqual([]);
  });

  it('array raw data → default state', () => {
    const state = migrateHoraState([]);
    expect(state.version).toBe(2);
  });

  it('empty object → migrated default (treated as v1)', () => {
    const state = migrateHoraState({});
    expect(state.version).toBe(2);
    expect(state.profile.currentLevel).toBe(1);
  });

  it('out-of-range currentLevel is clamped to 1', () => {
    const state = migrateHoraState({ version: 1, profile: { currentLevel: 99 } });
    expect(state.profile.currentLevel).toBe(1);
  });

  it('negative currentLevel is clamped to 1', () => {
    const state = migrateHoraState({ version: 2, profile: { currentLevel: -5 } });
    expect(state.profile.currentLevel).toBe(1);
  });

  it('non-array attempts field is reset to []', () => {
    const state = migrateHoraState({ version: 2, attempts: 'corrupted' });
    expect(state.attempts).toEqual([]);
  });

  it('missing mastery field defaults to empty object', () => {
    const state = migrateHoraState({ version: 2 });
    expect(state.mastery).toEqual({});
  });

  it('valid v2 data passes through correctly', () => {
    const validV2 = {
      version: 2,
      profile: { mode: 'auto' as const, uiLang: 'hi' as const, currentLevel: 3 as const },
      mastery: {},
      attempts: [],
      settings: { highContrast: true, reducedMotion: false, audioEnabled: true },
    };
    const state = migrateHoraState(validV2);
    expect(state.profile.currentLevel).toBe(3);
    expect(state.profile.uiLang).toBe('hi');
    expect(state.settings.highContrast).toBe(true);
  });
});

// ─── EC-10: Very fast answers (< 500ms) ──────────────────────────────────────
/**
 * PRD §12.1 EC-10
 * Answers under 500ms (well below the 1500ms threshold) with low accuracy
 * must trigger the "fast guessing" fatigue signal, which in turn causes
 * the confidence check / fatigue break logic to activate.
 */
describe('EC-10 — Very fast answers trigger fatigue signal', () => {
  function makeAttempt(overrides: Partial<Attempt>): Attempt {
    return {
      id: 'a-' + Math.random(),
      questionId: 'q1',
      timestamp: Date.now(),
      promptShown: 'What time?',
      expectedAnswer: '03:15:00',
      childAnswer: '02:00:00',
      hourCorrect: false,
      minuteCorrect: false,
      secondCorrect: true,
      formatCorrect: true,
      correct: false,
      skillTag: 'analog-read',
      responseTimeMs: 400,
      reflectionTriggered: false,
      level: 3,
      mode: 'practice',
      difficultyBand: 'medium',
      ...overrides,
    };
  }

  it('2+ wrong answers under 500ms triggers fast-guessing signal (mild fatigue)', () => {
    const attempts: Attempt[] = [
      makeAttempt({ responseTimeMs: 400, correct: false }),
      makeAttempt({ responseTimeMs: 350, correct: false }),
      makeAttempt({ responseTimeMs: 2000, correct: true }),
      makeAttempt({ responseTimeMs: 2500, correct: true }),
      makeAttempt({ responseTimeMs: 1800, correct: true }),
    ];
    const result = detectFatigue(attempts, Date.now() - 5 * 60_000, 10);
    // Signal 4 fires: 2 fast wrong answers
    expect(result.signals).toContain('Fast guessing pattern detected');
    expect(result.detected).toBe(true);
  });

  it('fast answers under 500ms that are correct do NOT trigger fast-guessing', () => {
    const attempts: Attempt[] = [
      makeAttempt({ responseTimeMs: 400, correct: true }),
      makeAttempt({ responseTimeMs: 350, correct: true }),
      makeAttempt({ responseTimeMs: 420, correct: true }),
      makeAttempt({ responseTimeMs: 380, correct: true }),
      makeAttempt({ responseTimeMs: 410, correct: true }),
    ];
    const result = detectFatigue(attempts, Date.now() - 5 * 60_000, 10);
    expect(result.signals).not.toContain('Fast guessing pattern detected');
  });

  it('single fast wrong answer (< 500ms) does not alone trigger signal (threshold=2)', () => {
    const attempts: Attempt[] = [
      makeAttempt({ responseTimeMs: 400, correct: false }),
      makeAttempt({ responseTimeMs: 2000, correct: true }),
      makeAttempt({ responseTimeMs: 2200, correct: true }),
      makeAttempt({ responseTimeMs: 1900, correct: true }),
      makeAttempt({ responseTimeMs: 2100, correct: true }),
    ];
    const result = detectFatigue(attempts, Date.now() - 5 * 60_000, 10);
    expect(result.signals).not.toContain('Fast guessing pattern detected');
  });

  it('fast answers with 400ms response time (under 1500ms threshold) still count as fast-guess', () => {
    // The scheduler checks < 1500ms — 400ms is well within that window
    const attempts: Attempt[] = [
      makeAttempt({ responseTimeMs: 400, correct: false }),
      makeAttempt({ responseTimeMs: 450, correct: false }),
      makeAttempt({ responseTimeMs: 500, correct: false }),
      makeAttempt({ responseTimeMs: 2000, correct: true }),
      makeAttempt({ responseTimeMs: 2200, correct: true }),
    ];
    const result = detectFatigue(attempts, Date.now() - 5 * 60_000, 10);
    expect(result.signals).toContain('Fast guessing pattern detected');
    expect(result.detected).toBe(true);
  });
});

