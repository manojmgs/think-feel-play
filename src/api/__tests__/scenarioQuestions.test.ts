import { describe, it, expect } from 'vitest';
import ScenarioQuestionsAPI from '@/api/scenarioQuestions';
import { applyDomainMultiplier } from '@/data/domains';

describe('ScenarioQuestionsAPI', () => {
  it('returns scenario questions', () => {
    const qs = ScenarioQuestionsAPI.list({ count: 2 });
    expect(Array.isArray(qs)).toBe(true);
    expect(qs.length).toBe(2);
    expect(qs[0]).toHaveProperty('id');
    expect(qs[0]).toHaveProperty('ageBand');
    expect(qs[0]).toHaveProperty('scenario');
    expect(qs[0]).toHaveProperty('challenge');
    expect(qs[0]).toHaveProperty('choices');
  });

  it('filters by ageBand', () => {
    const qs = ScenarioQuestionsAPI.list({ ageBand: '12-15' });
    expect(qs.length).toBeGreaterThan(0);
    expect(qs.every((q) => q.ageBand === '12-15')).toBe(true);
  });

  it('applies floor rounding for multipliers', () => {
    expect(applyDomainMultiplier(1, 1.2)).toBe(1);
    expect(applyDomainMultiplier(1, 1.9)).toBe(1);
    expect(applyDomainMultiplier(2, 1.2)).toBe(2);
  });
});
