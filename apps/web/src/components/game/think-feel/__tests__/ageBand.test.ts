/**
 * Think-Feel — Age Band Tests
 *
 * MODULE_BIBLE §4 + TEST_BIBLE Rule 1:
 *   - Verify LEVEL_MIN_AGE and isLevelAllowed() are exported.
 *   - Test boundary: minAge-1 = locked, minAge = allowed.
 *   - Test all 5 Piaget bands: 3-5, 5-7, 8-10, 11-13, 14-17.
 */

import { describe, it, expect } from 'vitest';
import { LEVEL_MIN_AGE, isLevelAllowed } from '../engine';
import { thinkFeelManifest } from '../manifest';

// ── Required exports ────────────────────────────────────────────────────────

describe('LEVEL_MIN_AGE export', () => {
  it('exports LEVEL_MIN_AGE map', () => {
    expect(LEVEL_MIN_AGE).toBeDefined();
  });

  it('has all four difficulty levels', () => {
    expect(LEVEL_MIN_AGE).toHaveProperty('easy');
    expect(LEVEL_MIN_AGE).toHaveProperty('medium');
    expect(LEVEL_MIN_AGE).toHaveProperty('hard');
    expect(LEVEL_MIN_AGE).toHaveProperty('expert');
  });

  it('levels are ordered by increasing min age', () => {
    expect(LEVEL_MIN_AGE.easy).toBeLessThanOrEqual(LEVEL_MIN_AGE.medium);
    expect(LEVEL_MIN_AGE.medium).toBeLessThanOrEqual(LEVEL_MIN_AGE.hard);
    expect(LEVEL_MIN_AGE.hard).toBeLessThanOrEqual(LEVEL_MIN_AGE.expert);
  });

  it('easy starts at age 3 (Piaget pre-operational)', () => {
    expect(LEVEL_MIN_AGE.easy).toBe(3);
  });

  it('expert requires formal operations (age 11+)', () => {
    expect(LEVEL_MIN_AGE.expert).toBeGreaterThanOrEqual(11);
  });
});

describe('isLevelAllowed', () => {
  it('exports isLevelAllowed function', () => {
    expect(typeof isLevelAllowed).toBe('function');
  });

  // ── easy: minAge = 3 ────────────────────────────────────────────────────
  it('easy: age 2 is BLOCKED (boundary below)', () => {
    expect(isLevelAllowed('easy', 2)).toBe(false);
  });

  it('easy: age 3 is ALLOWED (boundary)', () => {
    expect(isLevelAllowed('easy', 3)).toBe(true);
  });

  // ── medium: minAge = 5 ──────────────────────────────────────────────────
  it('medium: age 4 is BLOCKED (below boundary)', () => {
    expect(isLevelAllowed('medium', 4)).toBe(false);
  });

  it('medium: age 5 is ALLOWED (boundary)', () => {
    expect(isLevelAllowed('medium', 5)).toBe(true);
  });

  // ── hard: minAge = 8 ────────────────────────────────────────────────────
  it('hard: age 7 is BLOCKED (below boundary)', () => {
    expect(isLevelAllowed('hard', 7)).toBe(false);
  });

  it('hard: age 8 is ALLOWED (boundary)', () => {
    expect(isLevelAllowed('hard', 8)).toBe(true);
  });

  // ── expert: minAge = 11 ─────────────────────────────────────────────────
  it('expert: age 10 is BLOCKED (below boundary)', () => {
    expect(isLevelAllowed('expert', 10)).toBe(false);
  });

  it('expert: age 11 is ALLOWED (boundary)', () => {
    expect(isLevelAllowed('expert', 11)).toBe(true);
  });
});

// ── Piaget bands — representative ages (TEST_BIBLE Rule 2) ─────────────────

describe('Piaget band coverage', () => {
  // Age 4 (pre-operational) — only easy
  it('age 4: only easy is allowed', () => {
    expect(isLevelAllowed('easy',   4)).toBe(true);
    expect(isLevelAllowed('medium', 4)).toBe(false);
    expect(isLevelAllowed('hard',   4)).toBe(false);
    expect(isLevelAllowed('expert', 4)).toBe(false);
  });

  // Age 6 (early concrete) — easy + medium
  it('age 6: easy and medium are allowed', () => {
    expect(isLevelAllowed('easy',   6)).toBe(true);
    expect(isLevelAllowed('medium', 6)).toBe(true);
    expect(isLevelAllowed('hard',   6)).toBe(false);
    expect(isLevelAllowed('expert', 6)).toBe(false);
  });

  // Age 9 (concrete operational) — easy + medium + hard
  it('age 9: easy, medium, and hard are allowed', () => {
    expect(isLevelAllowed('easy',   9)).toBe(true);
    expect(isLevelAllowed('medium', 9)).toBe(true);
    expect(isLevelAllowed('hard',   9)).toBe(true);
    expect(isLevelAllowed('expert', 9)).toBe(false);
  });

  // Age 12 (formal operational) — all levels
  it('age 12: all levels are allowed', () => {
    expect(isLevelAllowed('easy',   12)).toBe(true);
    expect(isLevelAllowed('medium', 12)).toBe(true);
    expect(isLevelAllowed('hard',   12)).toBe(true);
    expect(isLevelAllowed('expert', 12)).toBe(true);
  });

  // Age 16 (mature formal) — all levels
  it('age 16: all levels are allowed', () => {
    expect(isLevelAllowed('easy',   16)).toBe(true);
    expect(isLevelAllowed('medium', 16)).toBe(true);
    expect(isLevelAllowed('hard',   16)).toBe(true);
    expect(isLevelAllowed('expert', 16)).toBe(true);
  });
});

// ── Module manifest age bands ────────────────────────────────────────────────

describe('thinkFeelManifest ageBands', () => {
  it('covers all 5 Piaget age bands', () => {
    const bands = thinkFeelManifest.ageBands ?? [];
    expect(bands).toContain('3-5');
    expect(bands).toContain('5-7');
    expect(bands).toContain('8-10');
    expect(bands).toContain('11-13');
    expect(bands).toContain('14-17');
  });
});

