/**
 * AdaptiveDifficultyStrategy — Standalone Unit Tests
 *
 * P1 test file — validates within-band difficulty logic at the PACKAGE level.
 *
 * TEST_BIBLE compliance:
 *   Rule 1: Boundary tests at threshold edges
 *   Rule 5: Scaffolding includes keywords
 *
 * Covers:
 *   - Mastery detection (avgAttempts < 1.5 AND efficiency > 0.9)
 *   - Struggling detection (avgAttempts > 4 AND efficiency < 0.5)
 *   - Teen skip-ahead (age 14+ → skip 2 difficulty levels)
 *   - Available difficulties per age group
 *   - Scaffolding triggers and content
 */

import { describe, it, expect } from 'vitest';
import { AdaptiveDifficultyStrategy } from '../AdaptiveDifficultyStrategy';
import type { PerformanceData } from '../../types/ruleEngine';

const strategy = new AdaptiveDifficultyStrategy();

// ── Helpers ───────────────────────────────────────────────────────────────────

function makePerf(overrides: Partial<PerformanceData> = {}): PerformanceData {
  return {
    userId: 'test-user',
    sessionId: 'test-session',
    gameMode: 'think-feel',
    difficulty: 'easy',
    questionId: `q-${Math.random().toString(36).slice(2, 8)}`,
    attempts: 1,
    timeToComplete: 5000,
    efficiency: 0.8,
    planningTime: 0,
    hintsUsed: 0,
    optionsExamined: 4,
    totalOptions: 4,
    correct: true,
    timestamp: Date.now(),
    ageAtPlay: 9,
    ...overrides,
  };
}

function makeHistory(
  count: number,
  overrides: Partial<PerformanceData> = {},
): PerformanceData[] {
  return Array.from({ length: count }, (_, i) =>
    makePerf({ questionId: `q-${i}`, ...overrides }),
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. INSUFFICIENT DATA
// ═══════════════════════════════════════════════════════════════════════════════

describe('determine — insufficient data', () => {
  it('0 data points → continue with low confidence', () => {
    const rec = strategy.determine('easy', [], 9);
    expect(rec.recommendation).toBe('continue');
    expect(rec.confidence).toBe(0.5);
    expect(rec.reason).toContain('need 3+');
  });

  it('1 data point → continue', () => {
    const rec = strategy.determine('easy', makeHistory(1), 9);
    expect(rec.recommendation).toBe('continue');
  });

  it('2 data points → continue', () => {
    const rec = strategy.determine('easy', makeHistory(2), 9);
    expect(rec.recommendation).toBe('continue');
  });

  it('3 data points → evaluates (threshold met)', () => {
    const history = makeHistory(3, { efficiency: 0.95, attempts: 1 });
    const rec = strategy.determine('easy', history, 9);
    // With high mastery data, should recommend level-up
    expect(rec.recommendation).not.toBe('continue');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. MASTERY DETECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('determine — mastery detection', () => {
  it('avgAttempts < 1.5 AND efficiency > 0.9 → level-up', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1 });
    const rec = strategy.determine('easy', history, 9);
    expect(rec.recommendation).toBe('level-up');
    expect(rec.targetDifficulty).toBe('medium');
    expect(rec.confidence).toBe(0.95);
  });

  it('mastery at medium → promotes to hard', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1, difficulty: 'medium' });
    const rec = strategy.determine('medium', history, 9);
    expect(rec.recommendation).toBe('level-up');
    expect(rec.targetDifficulty).toBe('hard');
  });

  it('mastery at hard → promotes to expert', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1, difficulty: 'hard' });
    const rec = strategy.determine('hard', history, 9);
    expect(rec.recommendation).toBe('level-up');
    expect(rec.targetDifficulty).toBe('expert');
  });

  it('mastery at expert → cannot go higher → maintain excellence', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1, difficulty: 'expert' });
    const rec = strategy.determine('expert', history, 9);
    expect(rec.recommendation).toBe('continue');
    expect(rec.reason).toContain('highest difficulty');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. TEEN SKIP-AHEAD
// ═══════════════════════════════════════════════════════════════════════════════

describe('determine — teen skip-ahead (age 14+)', () => {
  it('teen mastering easy → skips to hard (skip 2)', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1 });
    const rec = strategy.determine('easy', history, 14);
    expect(rec.recommendation).toBe('skip-ahead');
    expect(rec.targetDifficulty).toBe('hard');
  });

  it('teen mastering medium → skips to expert (skip 2)', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1, difficulty: 'medium' });
    const rec = strategy.determine('medium', history, 14);
    expect(rec.recommendation).toBe('skip-ahead');
    expect(rec.targetDifficulty).toBe('expert');
  });

  it('teen mastering hard → promotes to expert (skip clamped to 1)', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1, difficulty: 'hard' });
    const rec = strategy.determine('hard', history, 14);
    // skip=2 from hard would be beyond expert → clamped to expert
    expect(['level-up', 'skip-ahead']).toContain(rec.recommendation);
    expect(rec.targetDifficulty).toBe('expert');
  });

  it('non-teen (age 13) does NOT skip ahead', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1 });
    const rec = strategy.determine('easy', history, 13);
    expect(rec.recommendation).toBe('level-up');
    expect(rec.targetDifficulty).toBe('medium'); // skip=1, not 2
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. STRUGGLING DETECTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('determine — struggling detection', () => {
  it('avgAttempts > 4 AND efficiency < 0.5 → level-down', () => {
    const history = makeHistory(5, { efficiency: 0.3, attempts: 5, difficulty: 'medium' });
    const rec = strategy.determine('medium', history, 9);
    expect(rec.recommendation).toBe('level-down');
    expect(rec.targetDifficulty).toBe('easy');
  });

  it('struggling at hard → drops to medium', () => {
    const history = makeHistory(5, { efficiency: 0.3, attempts: 5, difficulty: 'hard' });
    const rec = strategy.determine('hard', history, 9);
    expect(rec.recommendation).toBe('level-down');
    expect(rec.targetDifficulty).toBe('medium');
  });

  it('struggling at easy → add-scaffolding (cannot go lower)', () => {
    const history = makeHistory(5, { efficiency: 0.3, attempts: 5, difficulty: 'easy' });
    const rec = strategy.determine('easy', history, 9);
    expect(rec.recommendation).toBe('add-scaffolding');
    expect(rec.targetDifficulty).toBe('easy');
    expect(rec.scaffolding).toBeTruthy();
    expect(rec.scaffolding!.length).toBeGreaterThan(0);
  });

  it('scaffolding includes meaningful support strategies', () => {
    const history = makeHistory(5, { efficiency: 0.3, attempts: 5, difficulty: 'easy' });
    const rec = strategy.determine('easy', history, 9);
    const scaffolding = rec.scaffolding ?? [];
    expect(scaffolding.some(s => s.includes('hint'))).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. LEARNING ZONE (between mastery and struggling)
// ═══════════════════════════════════════════════════════════════════════════════

describe('determine — learning zone', () => {
  it('moderate performance → continue in learning zone', () => {
    const history = makeHistory(5, { efficiency: 0.7, attempts: 2.5, difficulty: 'medium' });
    const rec = strategy.determine('medium', history, 9);
    expect(rec.recommendation).toBe('continue');
    expect(rec.confidence).toBe(0.9);
    expect(rec.reason).toContain('optimal learning zone');
  });

  it('just below mastery (efficiency 0.89) → continues, not promoted', () => {
    const history = makeHistory(5, { efficiency: 0.89, attempts: 1.6 });
    const rec = strategy.determine('easy', history, 9);
    expect(rec.recommendation).toBe('continue');
  });

  it('just above struggling (efficiency 0.51, attempts 3.9) → continues', () => {
    const history = makeHistory(5, { efficiency: 0.51, attempts: 3.9 });
    const rec = strategy.determine('easy', history, 9);
    expect(rec.recommendation).toBe('continue');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. AVAILABLE DIFFICULTIES PER AGE
// ═══════════════════════════════════════════════════════════════════════════════

describe('getAvailable — age-gated difficulty levels', () => {
  it('young (≤7): starts with [easy] only', () => {
    const avail = strategy.getAvailable(6, []);
    expect(avail).toEqual(['easy']);
  });

  it('young (≤7): unlocks medium after mastering easy', () => {
    const history = makeHistory(6, { efficiency: 0.9, difficulty: 'easy' });
    const avail = strategy.getAvailable(6, history);
    expect(avail).toContain('medium');
  });

  it('middle (≤10): starts with [easy, medium]', () => {
    const avail = strategy.getAvailable(9, []);
    expect(avail).toEqual(['easy', 'medium']);
  });

  it('middle (≤10): unlocks hard after mastering medium', () => {
    const history = makeHistory(6, { efficiency: 0.85, difficulty: 'medium' });
    const avail = strategy.getAvailable(9, history);
    expect(avail).toContain('hard');
  });

  it('preteen (≤13): starts with [medium, hard]', () => {
    const avail = strategy.getAvailable(12, []);
    expect(avail).toEqual(['medium', 'hard']);
  });

  it('preteen (≤13): easy appears after 3+ recent failures', () => {
    const history = makeHistory(5, { efficiency: 0.3 });
    const avail = strategy.getAvailable(12, history);
    expect(avail).toContain('easy');
  });

  it('teen: starts with [hard, expert]', () => {
    const avail = strategy.getAvailable(15, []);
    expect(avail).toEqual(['hard', 'expert']);
  });

  it('teen: lower levels appear after 3+ recent failures', () => {
    const history = makeHistory(5, { efficiency: 0.3 });
    const avail = strategy.getAvailable(15, history);
    expect(avail).toContain('easy');
    expect(avail).toContain('medium');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. THRESHOLD BOUNDARY TESTS
// ═══════════════════════════════════════════════════════════════════════════════

describe('threshold boundary precision', () => {
  it('exactly avgAttempts=1.5 → NOT mastery (threshold is < 1.5)', () => {
    const history = makeHistory(5, { efficiency: 0.95, attempts: 1.5 });
    const rec = strategy.determine('easy', history, 9);
    // 1.5 is NOT < 1.5, so mastery check fails
    expect(rec.recommendation).not.toBe('level-up');
  });

  it('exactly avgAttempts=4 → NOT struggling (threshold is > 4)', () => {
    const history = makeHistory(5, { efficiency: 0.3, attempts: 4 });
    const rec = strategy.determine('medium', history, 9);
    // 4 is NOT > 4, so struggling check fails
    expect(rec.recommendation).not.toBe('level-down');
  });

  it('exactly efficiency=0.9 → NOT mastery (threshold is > 0.9)', () => {
    const history = makeHistory(5, { efficiency: 0.9, attempts: 1 });
    const rec = strategy.determine('easy', history, 9);
    // 0.9 is NOT > 0.9, so mastery check fails
    expect(rec.recommendation).not.toBe('level-up');
  });

  it('exactly efficiency=0.5 → NOT struggling (threshold is < 0.5)', () => {
    const history = makeHistory(5, { efficiency: 0.5, attempts: 5 });
    const rec = strategy.determine('medium', history, 9);
    // 0.5 is NOT < 0.5, so struggling check fails
    expect(rec.recommendation).not.toBe('level-down');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. ONLY RECENT WINDOW MATTERS
// ═══════════════════════════════════════════════════════════════════════════════

describe('recent window behavior', () => {
  it('only last 5 answers matter — old bad history ignored', () => {
    const oldBad = makeHistory(20, { efficiency: 0.2, attempts: 5 });
    const recentGood = makeHistory(5, { efficiency: 0.95, attempts: 1 });
    const combined = [...oldBad, ...recentGood];

    const rec = strategy.determine('easy', combined, 9);
    expect(rec.recommendation).toBe('level-up');
  });

  it('only last 5 answers matter — old good history ignored', () => {
    const oldGood = makeHistory(20, { efficiency: 0.95, attempts: 1 });
    const recentBad = makeHistory(5, { efficiency: 0.2, attempts: 5, difficulty: 'medium' });
    const combined = [...oldGood, ...recentBad];

    const rec = strategy.determine('medium', combined, 9);
    expect(rec.recommendation).toBe('level-down');
  });
});

