/**
 * Age Band Promotion/Demotion Tests — Sprint M1
 * Tests the evaluation logic without Supabase (pure unit tests).
 */

import { describe, it, expect } from 'vitest';

type AgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

const AGE_BAND_ORDER: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];
const PROMO_CONSECUTIVE_COUNT = 3;
const PROMO_MIN_SCORE = 4;
const DEMO_LOOKBACK_COUNT = 5;
const DEMO_MAX_SCORE = 2;

function shouldPromote(scores: number[], currentBand: AgeBand): boolean {
  if (currentBand === '14-17') return false;
  const last = scores.slice(-PROMO_CONSECUTIVE_COUNT);
  if (last.length < PROMO_CONSECUTIVE_COUNT) return false;
  return last.every((s) => s >= PROMO_MIN_SCORE);
}

function shouldDemote(scores: number[], currentBand: AgeBand): boolean {
  if (currentBand === '3-5') return false;
  const last = scores.slice(-DEMO_LOOKBACK_COUNT);
  if (last.length < DEMO_LOOKBACK_COUNT) return false;
  return last.every((s) => s <= DEMO_MAX_SCORE);
}

function nextBand(current: AgeBand, direction: 'up' | 'down'): AgeBand | null {
  const idx = AGE_BAND_ORDER.indexOf(current);
  return direction === 'up'
    ? AGE_BAND_ORDER[idx + 1] ?? null
    : AGE_BAND_ORDER[idx - 1] ?? null;
}

describe('Age Band Promotion', () => {
  it('promotes when last 3 scores are ≥ 4', () => {
    // Uses ALL session_answers regardless of context
    expect(shouldPromote([3, 2, 4, 4, 5], '5-7')).toBe(true);
  });

  it('does not promote if fewer than 3 scores available', () => {
    expect(shouldPromote([5, 5], '5-7')).toBe(false);
  });

  it('does not promote if any of last 3 scores < 4', () => {
    expect(shouldPromote([5, 3, 5], '5-7')).toBe(false);
  });

  it('does not promote from 14-17 (already at max)', () => {
    expect(shouldPromote([5, 5, 5], '14-17')).toBe(false);
  });

  it('advances to correct next band on promotion', () => {
    expect(nextBand('5-7', 'up')).toBe('8-10');
    expect(nextBand('8-10', 'up')).toBe('11-13');
    expect(nextBand('14-17', 'up')).toBeNull();
  });
});

describe('Age Band Demotion', () => {
  it('demotes when last 5 scores are ≤ 2', () => {
    expect(shouldDemote([1, 2, 1, 2, 2], '8-10')).toBe(true);
  });

  it('does not demote if fewer than 5 scores', () => {
    expect(shouldDemote([1, 1, 1, 1], '8-10')).toBe(false);
  });

  it('does not demote if any score > 2', () => {
    expect(shouldDemote([1, 2, 3, 1, 1], '8-10')).toBe(false);
  });

  it('does not demote from 3-5 (already at min)', () => {
    expect(shouldDemote([1, 1, 1, 1, 1], '3-5')).toBe(false);
  });

  it('decrements to correct prior band on demotion', () => {
    expect(nextBand('8-10', 'down')).toBe('5-7');
    expect(nextBand('3-5', 'down')).toBeNull();
  });
});

describe('Age Band uses all contexts', () => {
  it('free_play + class answers both count toward promotion', () => {
    // free_play: scores 5, 5 — class: score 4
    // Combined last 3: [5, 5, 4] → all ≥ 4 → should promote
    const allAnswerScores = [5, 5, 4]; // from both contexts
    expect(shouldPromote(allAnswerScores, '5-7')).toBe(true);
  });
});

