import { describe, it, expect } from 'vitest';
import { validateQuestion, validateQuestionBatch } from '../questionValidator';

function validQuestion() {
  return {
    id: 'q-1',
    version: 1,
    source: 'static',
    pillar: 'EQ',
    subSkillId: 'eq-empathy-01',
    ageBand: '5-7',
    difficulty: 'easy',
    questionType: 'consequence',
    scenario: { title: 'Title', description: 'Description' },
    choices: [
      { id: 'c1', action: 'Do A', consequence: { immediate: 'Result' }, qualityRank: 0 },
      { id: 'c2', action: 'Do B', qualityRank: 1 },
    ],
    tags: ['test'],
    createdBy: 'admin',
    createdAt: Date.now(),
  };
}

describe('validateQuestion', () => {
  it('passes valid question', () => {
    const result = validateQuestion(validQuestion());
    expect(result.success).toBe(true);
  });

  it('fails with missing id', () => {
    const q = { ...validQuestion(), id: '' };
    const result = validateQuestion(q);
    expect(result.success).toBe(false);
  });

  it('fails with empty choices', () => {
    const q = { ...validQuestion(), choices: [] };
    const result = validateQuestion(q);
    expect(result.success).toBe(false);
  });

  it('fails with invalid ageBand', () => {
    const q = { ...validQuestion(), ageBand: '0-2' };
    const result = validateQuestion(q);
    expect(result.success).toBe(false);
  });

  it('fails with negative qualityRank', () => {
    const q = {
      ...validQuestion(),
      choices: [
        { id: 'c1', action: 'A', qualityRank: -1 },
        { id: 'c2', action: 'B', qualityRank: 0 },
      ],
    };
    const result = validateQuestion(q);
    expect(result.success).toBe(false);
  });
});

describe('validateQuestionBatch', () => {
  it('returns per-index results', () => {
    const batch = [validQuestion(), { ...validQuestion(), id: '' }, validQuestion()];
    const results = validateQuestionBatch(batch);
    expect(results).toHaveLength(3);
    expect(results[0].result.success).toBe(true);
    expect(results[1].result.success).toBe(false);
    expect(results[2].result.success).toBe(true);
    expect(results[1].index).toBe(1);
  });
});

