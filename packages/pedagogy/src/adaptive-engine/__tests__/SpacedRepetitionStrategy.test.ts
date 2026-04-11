import { describe, it, expect } from 'vitest';
import { SpacedRepetitionStrategy } from '../SpacedRepetitionStrategy';
import { DEFAULT_SPACING_CONFIG } from '../types';
import type { SkillMastery } from '../types';

function makeMastery(overrides: Partial<SkillMastery> = {}): SkillMastery {
  return {
    skillId: 'eq', subSkillId: 's1', mastery: 'mastered',
    accuracy: 0.9, totalAttempts: 10, consecutiveCorrect: 5,
    lastPracticedAt: Date.now() - 3600_000, lastDifficulty: 'easy',
    ...overrides,
  };
}

describe('SpacedRepetitionStrategy', () => {
  const strategy = new SpacedRepetitionStrategy();

  it('calculateInterval grows exponentially with consecutiveCorrect', () => {
    const base = DEFAULT_SPACING_CONFIG.minIntervalMs; // 60,000
    const multiplier = DEFAULT_SPACING_CONFIG.multiplier; // 2.0

    const interval0 = strategy.calculateInterval(makeMastery({ consecutiveCorrect: 0 }));
    const interval3 = strategy.calculateInterval(makeMastery({ consecutiveCorrect: 3 }));

    expect(interval0).toBe(base * Math.pow(multiplier, 0)); // 60s
    expect(interval3).toBe(base * Math.pow(multiplier, 3)); // 480s
    expect(interval3).toBeGreaterThan(interval0);
  });

  it('caps interval at maxIntervalMs', () => {
    const interval = strategy.calculateInterval(makeMastery({ consecutiveCorrect: 30 }));
    expect(interval).toBe(DEFAULT_SPACING_CONFIG.maxIntervalMs);
  });

  it('calculateLapseInterval reduces by lapseResetFactor but not below min', () => {
    const currentInterval = 240_000; // 4 minutes
    const lapse = strategy.calculateLapseInterval(currentInterval);
    expect(lapse).toBe(currentInterval * DEFAULT_SPACING_CONFIG.lapseResetFactor); // 120s

    // Below min
    const tinyInterval = 50_000;
    const lapseTiny = strategy.calculateLapseInterval(tinyInterval);
    expect(lapseTiny).toBe(DEFAULT_SPACING_CONFIG.minIntervalMs);
  });

  it('getDueForReview returns only overdue skills sorted by overdueness desc', () => {
    const now = Date.now();
    const skills: SkillMastery[] = [
      makeMastery({ subSkillId: 'very-overdue', consecutiveCorrect: 0, lastPracticedAt: now - 300_000 }),
      makeMastery({ subSkillId: 'slightly-overdue', consecutiveCorrect: 0, lastPracticedAt: now - 90_000 }),
      makeMastery({ subSkillId: 'not-due', consecutiveCorrect: 0, lastPracticedAt: now - 10_000 }),
    ];
    // consecutiveCorrect=0 → interval = 60s
    // very-overdue: 300s ago, overdueness = 300/60 = 5 → due
    // slightly-overdue: 90s ago, overdueness = 90/60 = 1.5 → due
    // not-due: 10s ago, overdueness = 10/60 = 0.167 → NOT due

    const due = strategy.getDueForReview(skills, now);
    expect(due).toHaveLength(2);
    expect(due[0].subSkillId).toBe('very-overdue');
    expect(due[1].subSkillId).toBe('slightly-overdue');
    expect(due[0].overdueness).toBeGreaterThan(due[1].overdueness);
  });

  it('getDueForReview returns empty for no skills', () => {
    const due = strategy.getDueForReview([], Date.now());
    expect(due).toHaveLength(0);
  });
});

