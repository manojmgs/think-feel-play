import { describe, it, expect } from 'vitest';
import ConsequenceQuestionsAPI from '@/api/consequenceQuestions';

describe('ConsequenceQuestionsAPI', () => {
  it('returns consequence questions (english)', () => {
    const qs = ConsequenceQuestionsAPI.list({ count: 3 });
    expect(Array.isArray(qs)).toBe(true);
    expect(qs.length).toBeGreaterThan(0);
    expect(qs[0]).toHaveProperty('id');
    expect(qs[0]).toHaveProperty('scenario');
    expect(qs[0]).toHaveProperty('challenge');
    expect(qs[0]).toHaveProperty('choices');
  });

  it('returns localized questions without throwing', () => {
    const qs = ConsequenceQuestionsAPI.listLocalized('es', { count: 2 });
    expect(qs.length).toBeGreaterThan(0);
  });

  it('supports getById()', () => {
    const first = ConsequenceQuestionsAPI.list({ count: 1 })[0];
    const fetched = ConsequenceQuestionsAPI.getById(first.id);
    expect(fetched?.id).toBe(first.id);
  });
});
