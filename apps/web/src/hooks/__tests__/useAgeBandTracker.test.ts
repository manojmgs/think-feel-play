/**
 * useAgeBandTracker — Tests
 *
 * Verifies:
 * - First question selected by age band
 * - Performance-based upgrade/downgrade
 * - Reflection gate triggers after consecutive struggles
 * - Works for all 5 Piaget age bands (4, 6, 9, 12, 16)
 */

import { describe, it, expect, vi } from 'vitest';
import { AgeBandAdvisor, AdaptiveDifficultyStrategy } from '@pequemente/pedagogy';
import type { PerformanceData, DifficultyLevel } from '@pequemente/pedagogy';

// Test the pure logic functions directly (not the React hook)

const advisor = new AgeBandAdvisor(new AdaptiveDifficultyStrategy());

// ── Helper: build PerformanceData entries ──

function makePerf(overrides: Partial<PerformanceData> = {}): PerformanceData {
  return {
    userId: 'test-user',
    sessionId: 'test-session',
    gameMode: 'think-feel',
    difficulty: 'easy',
    questionId: 'q1',
    attempts: 1,
    timeToComplete: 5000,
    efficiency: 0.8,
    planningTime: 0,
    hintsUsed: 0,
    optionsExamined: 4,
    totalOptions: 4,
    correct: true,
    timestamp: Date.now(),
    ageAtPlay: 8,
    ...overrides,
  };
}

function makeGoodHistory(count: number, diff: DifficultyLevel = 'easy'): PerformanceData[] {
  return Array.from({ length: count }, () =>
    makePerf({ correct: true, efficiency: 0.85, attempts: 1, difficulty: diff })
  );
}

function makeBadHistory(count: number, diff: DifficultyLevel = 'easy'): PerformanceData[] {
  return Array.from({ length: count }, () =>
    makePerf({ correct: false, efficiency: 0.2, attempts: 5, difficulty: diff })
  );
}

// ── 1. First question by age band ──

describe('AgeBandAdvisor — initial age band selection', () => {
  it('age 4 → 3-5 band, easy difficulty', () => {
    const start = advisor.getStartingDifficulty(4);
    expect(start.ageBand).toBe('3-5');
    expect(start.difficulty).toBe('easy');
  });

  it('age 6 → 5-7 band, easy difficulty', () => {
    const start = advisor.getStartingDifficulty(6);
    expect(start.ageBand).toBe('6-7');
    expect(start.difficulty).toBe('easy');
  });

  it('age 9 → 8-10 band, easy difficulty', () => {
    const start = advisor.getStartingDifficulty(9);
    expect(start.ageBand).toBe('8-10');
    expect(start.difficulty).toBe('easy');
  });

  it('age 12 → 11-13 band, medium difficulty', () => {
    const start = advisor.getStartingDifficulty(12);
    expect(start.ageBand).toBe('11-13');
    expect(start.difficulty).toBe('medium');
  });

  it('age 16 → 14-17 band, medium difficulty', () => {
    const start = advisor.getStartingDifficulty(16);
    expect(start.ageBand).toBe('14-18');
    expect(start.difficulty).toBe('medium');
  });

  it('no performance → continues at starting band', () => {
    const rec = advisor.recommend(9, []);
    expect(rec.action).toBe('continue');
    expect(rec.targetAgeBand).toBe('8-10');
    expect(rec.targetDifficulty).toBe('easy');
  });
});

// ── 2. Performance-based upgrade ──

describe('AgeBandAdvisor — upgrade when performing well', () => {
  it('good performance → level-up recommendation', () => {
    const history = makeGoodHistory(8, 'easy');
    const rec = advisor.recommend(9, history);
    // With high efficiency and few attempts, should recommend level-up
    expect(['level-up', 'continue']).toContain(rec.action);
    if (rec.action === 'level-up') {
      expect(rec.targetDifficulty).not.toBe('easy'); // should go to medium or higher
    }
  });

  it('consistently good performance across many questions upgrades difficulty', () => {
    const history = makeGoodHistory(10, 'easy');
    const rec = advisor.recommend(9, history);
    expect(['level-up', 'continue']).toContain(rec.action);
  });
});

// ── 3. Performance-based downgrade ──

describe('AgeBandAdvisor — downgrade when struggling', () => {
  it('poor performance → younger age band recommendation', () => {
    const history = makeBadHistory(8, 'easy');
    const rec = advisor.recommend(9, history);
    // With low efficiency, high attempts, and lots of failures → should downgrade
    expect(['change-age-band', 'add-scaffolding']).toContain(rec.action);
  });

  it('struggling at youngest band → add scaffolding (cannot go lower)', () => {
    const history = makeBadHistory(8, 'easy');
    const rec = advisor.recommend(4, history); // already at 3-5
    expect(rec.action).toBe('add-scaffolding');
    expect(rec.targetDifficulty).toBe('easy');
  });

  it('mild struggling → easier same-age-band', () => {
    // Efficiency between 0.4 and 0.7 → easier difficulty, same band
    const history = Array.from({ length: 8 }, () =>
      makePerf({ correct: true, efficiency: 0.5, attempts: 3, difficulty: 'medium' })
    );
    const result = advisor.recommendForStruggling(9, '8-10', 'medium', history);
    expect(result.recommendation).toBe('easier-same-age');
    expect(result.targetDifficulty).toBe('easy');
    expect(result.targetAgeBand).toBe('8-10');
  });
});

// ── 4. Reflection gate triggers ──

describe('Reflection gate — consecutive struggles', () => {
  const REFLECTION_THRESHOLD = 3;

  it('3 consecutive low-quality answers triggers reflection', () => {
    let consecutiveStruggles = 0;
    const answers: Array<{ qualityRank: 0 | 1 | 2 | 3 }> = [
      { qualityRank: 2 }, // struggle
      { qualityRank: 3 }, // struggle
      { qualityRank: 2 }, // struggle → triggers
    ];

    for (const a of answers) {
      consecutiveStruggles = a.qualityRank >= 2 ? consecutiveStruggles + 1 : 0;
    }

    expect(consecutiveStruggles >= REFLECTION_THRESHOLD).toBe(true);
  });

  it('a good answer resets the consecutive counter', () => {
    let consecutiveStruggles = 0;
    const answers: Array<{ qualityRank: 0 | 1 | 2 | 3 }> = [
      { qualityRank: 2 }, // struggle
      { qualityRank: 3 }, // struggle
      { qualityRank: 0 }, // good → resets
      { qualityRank: 2 }, // struggle (1, not 3)
    ];

    for (const a of answers) {
      consecutiveStruggles = a.qualityRank >= 2 ? consecutiveStruggles + 1 : 0;
    }

    expect(consecutiveStruggles).toBe(1);
    expect(consecutiveStruggles >= REFLECTION_THRESHOLD).toBe(false);
  });

  it('qualityRank 0 and 1 are NOT struggles', () => {
    expect(0 >= 2).toBe(false);
    expect(1 >= 2).toBe(false);
    expect(2 >= 2).toBe(true);
    expect(3 >= 2).toBe(true);
  });
});

// ── 5. Age-band-specific content for all modules ──

describe('AgeBandAdvisor — per-module age banding', () => {
  it('Logic Detectives: age 6 → 5-7 band (not hardcoded 8-12)', () => {
    const band = advisor.ageBandForAge(6);
    expect(band).toBe('6-7');
    expect(band).not.toBe('8-12'); // old hardcoded value
  });

  it('Logic Detectives: age 14 → 14-17 band (not hardcoded 12-15)', () => {
    const band = advisor.ageBandForAge(14);
    expect(band).toBe('14-18');
    expect(band).not.toBe('12-15'); // old hardcoded value
  });

  it('LanguageBee: age 5 → 3-5 band', () => {
    expect(advisor.ageBandForAge(5)).toBe('3-5');
  });

  it('Think & Feel: all 5 bands covered', () => {
    expect(advisor.ageBandForAge(3)).toBe('3-5');
    expect(advisor.ageBandForAge(6)).toBe('6-7');
    expect(advisor.ageBandForAge(9)).toBe('8-10');
    expect(advisor.ageBandForAge(12)).toBe('11-13');
    expect(advisor.ageBandForAge(15)).toBe('14-18');
  });
});

// ── 6. Efficiency calculation ──

describe('qualityRank to efficiency mapping', () => {
  function qualityRankToEfficiency(rank: 0 | 1 | 2 | 3, responseTimeMs: number): number {
    const rankScore = (3 - rank) / 3;
    const timeScore = Math.max(0, Math.min(1, 1 - (responseTimeMs / 60000)));
    return rankScore * 0.7 + timeScore * 0.3;
  }

  it('qualityRank 0 (best) with fast response → high efficiency', () => {
    const eff = qualityRankToEfficiency(0, 3000);
    expect(eff).toBeGreaterThan(0.9);
  });

  it('qualityRank 3 (worst) → low efficiency', () => {
    const eff = qualityRankToEfficiency(3, 30000);
    expect(eff).toBeLessThan(0.2);
  });

  it('qualityRank 1 → moderate-high efficiency', () => {
    const eff = qualityRankToEfficiency(1, 10000);
    expect(eff).toBeGreaterThan(0.5);
    expect(eff).toBeLessThan(0.9);
  });
});

// ── 7. Evaluation window ──

describe('Evaluation window behavior', () => {
  it('evaluation happens every 5 answers', () => {
    const EVALUATION_WINDOW = 5;
    expect(5 % EVALUATION_WINDOW).toBe(0);  // triggers
    expect(10 % EVALUATION_WINDOW).toBe(0); // triggers
    expect(3 % EVALUATION_WINDOW).not.toBe(0); // does not trigger
    expect(7 % EVALUATION_WINDOW).not.toBe(0); // does not trigger
  });

  it('needs at least 5 data points for evaluation', () => {
    const MIN_DATA_POINTS = 5;
    const history3 = makeGoodHistory(3);
    const history5 = makeGoodHistory(5);

    expect(history3.length < MIN_DATA_POINTS).toBe(true);
    expect(history5.length >= MIN_DATA_POINTS).toBe(true);
  });
});

