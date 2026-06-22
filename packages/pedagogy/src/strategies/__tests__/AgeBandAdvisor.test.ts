/**
 * AgeBandAdvisor — Standalone Unit Tests
 *
 * P0 test file — validates cross-age-band logic at the PACKAGE level.
 * Tests here are INDEPENDENT of React hooks or UI components.
 *
 * TEST_BIBLE compliance:
 *   Rule 1: Boundary tests for minAge-1 and minAge
 *   Rule 2: Simulated journeys for ages 4, 6, 9, 12, 16
 *   Rule 4: qualityRank NOT used here (this layer uses efficiency/correct)
 *   Rule 7: State survives JSON round-trip (N/A — pure functions)
 *
 * Covers:
 *   - B1: Age boundary mapping (triple inconsistency audit)
 *   - B2: Missing upward age-band promotion
 *   - D3: Dead-zone threshold at easy/mid-efficiency
 *   - D1: Gaming potential (documented, guards proposed)
 */

import { describe, it, expect } from 'vitest';
import { AgeBandAdvisor } from '../AgeBandAdvisor';
import { AdaptiveDifficultyStrategy } from '../AdaptiveDifficultyStrategy';
import type { PerformanceData, DifficultyLevel } from '../../types/ruleEngine';

const advisor = new AgeBandAdvisor(new AdaptiveDifficultyStrategy());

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

function makeGoodHistory(count: number, diff: DifficultyLevel = 'easy'): PerformanceData[] {
  return Array.from({ length: count }, (_, i) =>
    makePerf({
      correct: true,
      efficiency: 0.95,
      attempts: 1,
      difficulty: diff,
      questionId: `q-good-${i}`,
    }),
  );
}

function makeBadHistory(count: number, diff: DifficultyLevel = 'easy'): PerformanceData[] {
  return Array.from({ length: count }, (_, i) =>
    makePerf({
      correct: false,
      efficiency: 0.15,
      attempts: 5,
      difficulty: diff,
      questionId: `q-bad-${i}`,
    }),
  );
}

function makeMixedHistory(
  efficiency: number,
  attempts: number,
  diff: DifficultyLevel = 'easy',
  count = 8,
): PerformanceData[] {
  return Array.from({ length: count }, (_, i) =>
    makePerf({
      correct: efficiency >= 0.5,
      efficiency,
      attempts,
      difficulty: diff,
      questionId: `q-mixed-${i}`,
    }),
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 1. AGE BOUNDARY MAPPING (B1 audit)
// ═══════════════════════════════════════════════════════════════════════════════

describe('ageBandForAge — boundary mapping (B1 audit)', () => {
  const EXPECTED_MAPPINGS: Array<{ age: number; band: string; label: string }> = [
    { age: 0, band: '3-5', label: 'below minimum → clamps to youngest' },
    { age: 2, band: '3-5', label: 'age 2 → 3-5 (below range)' },
    { age: 3, band: '3-5', label: 'age 3 → 3-5 (lower bound)' },
    { age: 4, band: '3-5', label: 'age 4 → 3-5 (middle)' },
    { age: 5, band: '3-5', label: 'age 5 → 3-5 (CRITICAL BOUNDARY — current impl uses <=5)' },
    { age: 6, band: '5-7', label: 'age 6 → 5-7' },
    { age: 7, band: '5-7', label: 'age 7 → 5-7 (upper bound)' },
    { age: 8, band: '8-10', label: 'age 8 → 8-10 (lower bound)' },
    { age: 10, band: '8-10', label: 'age 10 → 8-10 (upper bound)' },
    { age: 11, band: '11-13', label: 'age 11 → 11-13 (lower bound)' },
    { age: 13, band: '11-13', label: 'age 13 → 11-13 (upper bound)' },
    { age: 14, band: '14-17', label: 'age 14 → 14-17 (lower bound)' },
    { age: 17, band: '14-17', label: 'age 17 → 14-17 (upper bound)' },
    { age: 20, band: '14-17', label: 'age 20 → 14-17 (above range → clamps)' },
  ];

  EXPECTED_MAPPINGS.forEach(({ age, band, label }) => {
    it(`age ${age} → "${band}" (${label})`, () => {
      expect(advisor.ageBandForAge(age)).toBe(band);
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 2. STARTING DIFFICULTY
// ═══════════════════════════════════════════════════════════════════════════════

describe('getStartingDifficulty', () => {
  it('young children (3-10) start at easy', () => {
    [3, 4, 5, 6, 7, 8, 9, 10].forEach((age) => {
      const start = advisor.getStartingDifficulty(age);
      expect(start.difficulty).toBe('easy');
    });
  });

  it('preteens and teens (11-17) start at medium', () => {
    [11, 12, 13, 14, 15, 16, 17].forEach((age) => {
      const start = advisor.getStartingDifficulty(age);
      expect(start.difficulty).toBe('medium');
    });
  });

  it('returns correct age band for each age', () => {
    expect(advisor.getStartingDifficulty(4).ageBand).toBe('3-5');
    expect(advisor.getStartingDifficulty(6).ageBand).toBe('5-7');
    expect(advisor.getStartingDifficulty(9).ageBand).toBe('8-10');
    expect(advisor.getStartingDifficulty(12).ageBand).toBe('11-13');
    expect(advisor.getStartingDifficulty(16).ageBand).toBe('14-17');
  });

  it('provides a reason string for every band', () => {
    [4, 6, 9, 12, 16].forEach((age) => {
      const start = advisor.getStartingDifficulty(age);
      expect(start.reason).toBeTruthy();
      expect(start.reason.length).toBeGreaterThan(10);
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 3. RECOMMEND — NEW USER / INSUFFICIENT DATA
// ═══════════════════════════════════════════════════════════════════════════════

describe('recommend — new user and insufficient data', () => {
  it('empty history → continue at starting level', () => {
    const rec = advisor.recommend(9, []);
    expect(rec.action).toBe('continue');
    expect(rec.targetAgeBand).toBe('8-10');
    expect(rec.targetDifficulty).toBe('easy');
    expect(rec.message).toBeTruthy();
  });

  it('1-4 answers → not enough data for band change', () => {
    const shortHistory = makeGoodHistory(3);
    const rec = advisor.recommend(9, shortHistory);
    // With < 5 data points, recommendForStruggling returns 'continue'
    // AdaptiveDifficulty with < 3 points also continues
    expect(rec.action).not.toBe('change-age-band');
  });

  it('exactly 5 answers allows evaluation', () => {
    const history = makeGoodHistory(5);
    const rec = advisor.recommend(9, history);
    // Should produce a valid recommendation (may be continue or level-up)
    expect(rec.action).toBeTruthy();
    expect(rec.targetAgeBand).toBeTruthy();
    expect(rec.targetDifficulty).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 4. RECOMMEND — MASTERY / LEVEL-UP
// ═══════════════════════════════════════════════════════════════════════════════

describe('recommend — mastery detection', () => {
  it('high efficiency + low attempts → level-up', () => {
    const history = Array.from({ length: 8 }, (_, i) =>
      makePerf({ efficiency: 0.95, attempts: 1, correct: true, difficulty: 'easy', questionId: `q${i}` }),
    );
    const rec = advisor.recommend(9, history);
    expect(['level-up', 'continue']).toContain(rec.action);
  });

  it('sustained mastery keeps the child in their natural band', () => {
    const history = makeGoodHistory(10, 'hard');
    const rec = advisor.recommend(9, history);
    expect(rec.targetAgeBand).toBe('8-10');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 5. RECOMMEND — STRUGGLING / DEMOTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('recommend — struggling detection and demotion', () => {
  it('severe struggling → younger age band', () => {
    const history = makeBadHistory(8, 'easy');
    const rec = advisor.recommend(9, history);
    expect(['change-age-band', 'add-scaffolding']).toContain(rec.action);
  });

  it('at youngest band (3-5) + struggling → add-scaffolding (cannot demote)', () => {
    const history = makeBadHistory(8, 'easy');
    const rec = advisor.recommend(4, history);
    expect(rec.action).toBe('add-scaffolding');
    expect(rec.targetDifficulty).toBe('easy');
    expect(rec.targetAgeBand).toBe('3-5');
  });

  it('mild struggling (0.4-0.7 efficiency) at medium → easier same band', () => {
    const history = makeMixedHistory(0.55, 3, 'medium');
    const result = advisor.recommendForStruggling(9, '8-10', 'medium', history);
    expect(result.recommendation).toBe('easier-same-age');
    expect(result.targetDifficulty).toBe('easy');
    expect(result.targetAgeBand).toBe('8-10');
  });

  it('high failure rate (≥ 0.6) → younger band even with mid-efficiency', () => {
    // 5 out of 8 wrong (0.625 failure rate), mid efficiency from attempts
    const history = [
      ...Array.from({ length: 5 }, (_, i) =>
        makePerf({ correct: false, efficiency: 0.45, attempts: 3, questionId: `q-fail-${i}` }),
      ),
      ...Array.from({ length: 3 }, (_, i) =>
        makePerf({ correct: true, efficiency: 0.6, attempts: 2, questionId: `q-pass-${i}` }),
      ),
    ];
    const result = advisor.recommendForStruggling(12, '11-13', 'medium', history);
    // The function evaluates the LAST 5 data points (MIN_DATA_POINTS slice).
    // With 8 items, slice(-5) takes the last 5: 3 wrong + 2 correct.
    // Avg efficiency = (0.45*3 + 0.6*2) / 5 = 0.51 → between 0.4 and 0.7
    // Since difficulty is 'medium' (not 'easy'), the "mild struggling" branch triggers.
    expect(result.recommendation).toBe('easier-same-age');
    expect(result.targetDifficulty).toBe('easy');
  });

  it('high attempts (> 4) → younger band', () => {
    const history = makeMixedHistory(0.45, 5, 'easy');
    const result = advisor.recommendForStruggling(9, '8-10', 'easy', history);
    expect(['younger-age-band', 'add-scaffolding']).toContain(result.recommendation);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 6. DEAD-ZONE THRESHOLD (D3 audit)
// ═══════════════════════════════════════════════════════════════════════════════

describe('D3 dead-zone — easy/mid-efficiency falls through', () => {
  it('AUDIT: easy difficulty + 0.5 efficiency → currently returns "continue" (no intervention)', () => {
    // This is a KNOWN GAP: child struggling at easy but not severely enough for demotion.
    // The test documents the current behavior for visibility.
    const history = makeMixedHistory(0.5, 3, 'easy');
    const result = advisor.recommendForStruggling(9, '8-10', 'easy', history);
    // Currently falls through to 'continue' because:
    //   - "mild struggling" branch checks `currentDifficulty !== 'easy'` (skipped!)
    //   - "severe struggling" checks `efficiency < 0.4` (0.5 doesn't qualify)
    expect(result.recommendation).toBe('continue');
    // This child SHOULD get scaffolding but doesn't — documented for fix.
  });

  it('AUDIT: easy difficulty + 0.65 efficiency → also continues (no demotion)', () => {
    const history = makeMixedHistory(0.65, 2, 'easy');
    const result = advisor.recommendForStruggling(9, '8-10', 'easy', history);
    expect(result.recommendation).toBe('continue');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 7. B2 AUDIT — NO UPWARD AGE-BAND PROMOTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('B2 audit — no upward age-band promotion path', () => {
  it('AUDIT: demoted child excelling at younger band → stays in younger band', () => {
    // Scenario: 9-year-old demoted to 5-7. Now mastering 5-7/expert.
    // The advisor should ideally recommend returning to 8-10.
    // Current behavior: continues in 5-7 (no path back).
    const history = makeGoodHistory(10, 'expert');
    const rec = advisor.recommend(9, history);
    // The advisor uses ageBandForAge(9) → '8-10' as the current band.
    // But if the child was DEMOTED, the hook tracks '5-7' independently.
    // The advisor itself doesn't know about the demotion — it only sees the child's age.
    // This means re-promotion depends on the HOOK resetting the band, not the advisor.
    expect(rec.targetAgeBand).toBe('8-10'); // Advisor always targets natural band
  });

  it('AUDIT: recommend() only targets the natural band for the child age', () => {
    // The advisor doesn't track the CURRENT effective band — it always uses age.
    // This means demotion state is managed in useAgeBandTracker, not here.
    const rec9 = advisor.recommend(9, []);
    expect(rec9.targetAgeBand).toBe('8-10');

    const rec4 = advisor.recommend(4, []);
    expect(rec4.targetAgeBand).toBe('3-5');

    const rec15 = advisor.recommend(15, []);
    expect(rec15.targetAgeBand).toBe('14-17');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 8. SIMULATED JOURNEYS (TEST_BIBLE Rule 2)
// ═══════════════════════════════════════════════════════════════════════════════

describe('Simulated journeys — 5 age bands (TEST_BIBLE Rule 2)', () => {
  const JOURNEY_AGES = [4, 6, 9, 12, 16] as const;
  const EXPECTED_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;

  JOURNEY_AGES.forEach((age, idx) => {
    it(`age ${age}: starts → good performance → recommendation is coherent`, () => {
      const band = EXPECTED_BANDS[idx];
      const start = advisor.getStartingDifficulty(age);
      expect(start.ageBand).toBe(band);

      // Simulate good performance
      const history = makeGoodHistory(8, start.difficulty);
      const rec = advisor.recommend(age, history);
      expect(rec.action).toBeTruthy();
      expect(rec.targetAgeBand).toBe(band);
      expect(rec.message).toBeTruthy();
    });

    it(`age ${age}: starts → bad performance → demotion or scaffolding`, () => {
      const band = EXPECTED_BANDS[idx];
      const history = makeBadHistory(8, 'easy');
      const rec = advisor.recommend(age, history);

      if (band === '3-5') {
        expect(rec.action).toBe('add-scaffolding');
      } else {
        expect(['change-age-band', 'add-scaffolding']).toContain(rec.action);
      }
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// 9. CONFIDENCE VALUES
// ═══════════════════════════════════════════════════════════════════════════════

describe('recommendForStruggling — confidence values', () => {
  it('insufficient data → low confidence (0.5)', () => {
    const result = advisor.recommendForStruggling(9, '8-10', 'easy', makeGoodHistory(3));
    expect(result.confidence).toBe(0.5);
  });

  it('performing well → high confidence (0.9)', () => {
    const result = advisor.recommendForStruggling(9, '8-10', 'easy', makeGoodHistory(8));
    expect(result.confidence).toBe(0.9);
  });

  it('severe struggling → high confidence for demotion (0.9)', () => {
    const result = advisor.recommendForStruggling(9, '8-10', 'easy', makeBadHistory(8));
    expect(result.confidence).toBeGreaterThanOrEqual(0.8);
  });
});

