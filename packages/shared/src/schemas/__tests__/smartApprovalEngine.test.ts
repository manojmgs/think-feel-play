/**
 * Smart Approval Engine — Unit Tests
 *
 * Verifies the module-agnostic auto-review engine that gates
 * EQ questions into approved (active) vs pending (draft).
 */
import { describe, it, expect } from 'vitest';
import { runSmartApproval, EQ_VALIDATION_CONFIG } from '../smartApprovalEngine';

const LS = { en: 'English text', hi: 'हिंदी', es: 'Texto español' };

const VALID_PAYLOAD = {
  ageBand: '5-7',
  subSkill: 'EQ_EMPATHY',
  bloomLevel: 'APPLY',
  competencyId: 'EQ_EMPATHY.CORE',
  questionData: {
    id: 'test-q-001',
    scenario: { setup: LS, character: 'Maya', emotion: 'sad' },
    challenge: LS,
    choices: [
      { id: 'a', action: LS, consequence: { immediate: LS, characterReaction: 'calm', situationChange: 'improves' }, thinkingPattern: 'Self-reg', helpfulness: 5, qualityRank: 3 },
      { id: 'b', action: LS, consequence: { immediate: LS, characterReaction: 'sad', situationChange: 'worsens' }, thinkingPattern: 'Reactive', helpfulness: 2, qualityRank: 1 },
    ],
    skill: 'empathy',
    ageGroup: '5-7',
    mainSkill: 'EQ',
    subSkill: 'EQ_EMPATHY',
    source: 'teacher',
  },
};

describe('Smart Approval Engine', () => {
  it('auto-approves a fully valid payload', () => {
    const result = runSmartApproval(VALID_PAYLOAD);
    expect(result.approved).toBe(true);
    expect(result.failures).toHaveLength(0);
  });

  it('rejects payload with isCorrect', () => {
    const bad = {
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        choices: [
          { ...VALID_PAYLOAD.questionData.choices[0], isCorrect: true },
          VALID_PAYLOAD.questionData.choices[1],
        ],
      },
    };
    const result = runSmartApproval(bad);
    expect(result.approved).toBe(false);
    expect(result.failures.some(f => f.includes('isCorrect'))).toBe(true);
  });

  it('rejects invalid Bloom for age', () => {
    const result = runSmartApproval({ ...VALID_PAYLOAD, ageBand: '3-5', bloomLevel: 'ANALYZE' });
    expect(result.approved).toBe(false);
    expect(result.failures.some(f => f.includes('Bloom'))).toBe(true);
  });

  it('rejects missing locale on scenario', () => {
    const bad = {
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        scenario: { setup: { en: 'only english' }, character: 'Maya', emotion: 'sad' },
      },
    };
    const result = runSmartApproval(bad);
    expect(result.approved).toBe(false);
    expect(result.failures.some(f => f.includes('scenario.setup'))).toBe(true);
  });

  it('rejects too many choices for age 3-5', () => {
    const extra = { id: 'c', action: LS, consequence: { immediate: LS, characterReaction: 'calm', situationChange: 'improves' }, thinkingPattern: 'X', helpfulness: 3, qualityRank: 2 };
    const bad = {
      ...VALID_PAYLOAD,
      ageBand: '3-5',
      bloomLevel: 'REMEMBER',
      questionData: {
        ...VALID_PAYLOAD.questionData,
        choices: [...VALID_PAYLOAD.questionData.choices, extra, { ...extra, id: 'd' }], // 4 choices
      },
    };
    const result = runSmartApproval(bad);
    expect(result.approved).toBe(false);
    expect(result.failures.some(f => f.includes('Max 3'))).toBe(true);
  });

  it('rejects missing reflection for age 8-10', () => {
    const bad = {
      ...VALID_PAYLOAD,
      ageBand: '8-10',
      bloomLevel: 'ANALYZE',
      questionData: { ...VALID_PAYLOAD.questionData },
    };
    // No reflection in questionData
    const result = runSmartApproval(bad);
    expect(result.approved).toBe(false);
    expect(result.failures.some(f => f.includes('Reflection'))).toBe(true);
  });

  it('accepts reflection for age 8-10 when present', () => {
    const good = {
      ...VALID_PAYLOAD,
      ageBand: '8-10',
      bloomLevel: 'ANALYZE',
      questionData: {
        ...VALID_PAYLOAD.questionData,
        reflection: { prompt: LS, insightToReveal: LS },
      },
    };
    const result = runSmartApproval(good);
    expect(result.approved).toBe(true);
  });

  it('rejects banned word "wrong" in child-facing text', () => {
    const bad = {
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        challenge: { en: 'This is the wrong choice!', hi: 'गलत', es: 'Incorrecto' },
      },
    };
    const result = runSmartApproval(bad);
    expect(result.approved).toBe(false);
    expect(result.failures.some(f => f.includes('wrong'))).toBe(true);
  });

  it('rejects qualityRank out of range', () => {
    const bad = {
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        choices: [
          { ...VALID_PAYLOAD.questionData.choices[0], qualityRank: 7 },
          VALID_PAYLOAD.questionData.choices[1],
        ],
      },
    };
    const result = runSmartApproval(bad);
    expect(result.approved).toBe(false);
  });

  it('rejects unknown subSkill', () => {
    const result = runSmartApproval({ ...VALID_PAYLOAD, subSkill: 'LOGIC_SORTING' });
    expect(result.approved).toBe(false);
    expect(result.failures.some(f => f.includes('taxonomy'))).toBe(true);
  });
});

