import { describe, it, expect } from 'vitest';
import { ZPDStrategy } from '../ZPDStrategy';
import type { HistoryEntry } from '../types';
import { DEFAULT_ZPD_CONFIG } from '../types';

function makeHistory(correct: boolean[], difficulty: 'easy' | 'medium' | 'hard' | 'expert' = 'easy'): HistoryEntry[] {
  return correct.map((c, i) => ({
    subSkillId: 's1',
    correct: c,
    difficulty,
    responseTimeMs: 3000,
    timestamp: Date.now() - (correct.length - i) * 1000,
  }));
}

describe('ZPDStrategy.assess()', () => {
  const zpd = new ZPDStrategy();

  it('returns current difficulty with zone=zpd when insufficient data', () => {
    const history = makeHistory([true, true]); // only 2, need 5
    const result = zpd.assess(history, 'medium');
    expect(result.zone).toBe('zpd');
    expect(result.suggestedDifficulty).toBe('medium');
    expect(result.reason).toContain('Insufficient data');
  });

  it('returns comfort zone and increases difficulty when accuracy > 85%', () => {
    // target=0.70, tolerance=0.15 → upper = 0.85
    // 6/6 = 100% → comfort
    const history = makeHistory([true, true, true, true, true, true], 'easy');
    const result = zpd.assess(history, 'easy');
    expect(result.zone).toBe('comfort');
    expect(result.suggestedDifficulty).toBe('medium');
  });

  it('returns frustration zone and decreases difficulty when accuracy < 55%', () => {
    // target=0.70, tolerance=0.15 → lower = 0.55
    // 1/5 = 20% → frustration
    const history = makeHistory([true, false, false, false, false], 'medium');
    const result = zpd.assess(history, 'medium');
    expect(result.zone).toBe('frustration');
    expect(result.suggestedDifficulty).toBe('easy');
  });

  it('returns zpd zone and maintains difficulty when accuracy is in sweet spot', () => {
    // 4/6 = 66.7% → between 55% and 85% → zpd
    const history = makeHistory([true, true, true, true, false, false], 'medium');
    const result = zpd.assess(history, 'medium');
    expect(result.zone).toBe('zpd');
    expect(result.suggestedDifficulty).toBe('medium');
  });

  it('clamps difficulty at expert (cannot go higher)', () => {
    const history = makeHistory([true, true, true, true, true], 'expert');
    const result = zpd.assess(history, 'expert');
    expect(result.zone).toBe('comfort');
    expect(result.suggestedDifficulty).toBe('expert'); // clamped
  });

  it('clamps difficulty at easy (cannot go lower)', () => {
    const history = makeHistory([false, false, false, false, false], 'easy');
    const result = zpd.assess(history, 'easy');
    expect(result.zone).toBe('frustration');
    expect(result.suggestedDifficulty).toBe('easy'); // clamped
  });
});

