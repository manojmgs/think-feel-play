// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  deriveLivingProgress,
  type LivingProgressInput,
} from '../domain/livingProgress';

const base: LivingProgressInput = {
  wordsMastered: 0,
  currentLevel: 'A1',
  openMistakeCount: 0,
  lastActivityIso: null,
  nowIso: '2025-06-01T12:00:00.000Z',
};

describe('deriveLivingProgress — growth (AC1.5: living place, not score)', () => {
  it('maps mastered words to flowers grown and open mistakes to plants needing care', () => {
    const p = deriveLivingProgress({ ...base, wordsMastered: 12, openMistakeCount: 3 });
    expect(p.wordsGrown).toBe(12);
    expect(p.plantsNeedingCare).toBe(3);
  });

  it('reports an inviting empty state on a brand-new garden (no bare 0)', () => {
    const p = deriveLivingProgress(base);
    expect(p.hasAnyGrowth).toBe(false);
  });

  it('counts any open mistake as growth worth returning to', () => {
    const p = deriveLivingProgress({ ...base, openMistakeCount: 1 });
    expect(p.hasAnyGrowth).toBe(true);
  });
});

describe('deriveLivingProgress — gentle absence (AC1.4: no loss/streak)', () => {
  it('treats a first visit and a same-day return as fresh', () => {
    expect(deriveLivingProgress(base).absenceTone).toBe('fresh');
    expect(
      deriveLivingProgress({ ...base, lastActivityIso: '2025-06-01T08:00:00.000Z' })
        .absenceTone,
    ).toBe('fresh');
  });

  it('welcomes a short gap back warmly (returning)', () => {
    const p = deriveLivingProgress({
      ...base,
      lastActivityIso: '2025-05-28T12:00:00.000Z', // 4 days
    });
    expect(p.daysSinceLastVisit).toBe(4);
    expect(p.absenceTone).toBe('returning');
  });

  it('welcomes a long gap back without any loss framing (welcome-back)', () => {
    const p = deriveLivingProgress({
      ...base,
      lastActivityIso: '2025-05-01T12:00:00.000Z', // 31 days
    });
    expect(p.absenceTone).toBe('welcome-back');
    expect(p.daysSinceLastVisit).toBeGreaterThan(7);
  });

  it('never reports negative days', () => {
    const p = deriveLivingProgress({
      ...base,
      lastActivityIso: '2025-06-02T12:00:00.000Z', // after now (clock skew)
    });
    expect(p.daysSinceLastVisit).toBe(0);
    expect(p.absenceTone).toBe('fresh');
  });
});
