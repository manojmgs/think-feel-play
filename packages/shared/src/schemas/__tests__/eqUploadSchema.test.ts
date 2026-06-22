/**
 * EQ Upload Schema Validation Tests
 *
 * TEST_BIBLE compliance:
 *  - P0: schema guards (isCorrect forbidden, bloomLevel gate, localization)
 *  - P0: reflection required for ages 8+
 *  - P1: max choices per age band
 *  - P2: competencyId prefix rule
 *
 * @file eqUploadSchema.test.ts
 */

import { describe, it, expect } from 'vitest';
import { validateEQUpload } from '../eqUploadSchema';
import type { z } from 'zod';

/** Narrow type helper for tests */
type FailResult = { success: false; errors: z.ZodError };
function asFailure(r: ReturnType<typeof validateEQUpload>): FailResult {
  if (r.success) throw new Error('Expected validation failure but got success');
  return r as FailResult;
}

const VALID_LOCALIZED = { en: 'English text', hi: 'हिंदी पाठ', es: 'Texto en español' };

const VALID_CHOICE_BASE = {
  id: 'a',
  action: VALID_LOCALIZED,
  consequence: {
    immediate: VALID_LOCALIZED,
    characterReaction: 'calm' as const,
    situationChange: 'improves' as const,
  },
  thinkingPattern: 'Self-regulation',
  helpfulness: 5 as const,
  qualityRank: 3 as const,
};

const VALID_PAYLOAD = {
  ageBand: '5-7' as const,
  subSkill: 'EQ_EMPATHY' as const,
  bloomLevel: 'APPLY' as const,
  competencyId: 'EQ_EMPATHY.EMOTION_RECOGNITION',
  difficulty: 'easy' as const,
  saveAsDraft: false,
  questionData: {
    id: 'eq-test-001',
    scenario: { setup: VALID_LOCALIZED, character: 'Maya', emotion: 'sad' as const },
    challenge: VALID_LOCALIZED,
    choices: [
      VALID_CHOICE_BASE,
      { ...VALID_CHOICE_BASE, id: 'b', helpfulness: 2 as const, qualityRank: 1 as const },
    ],
    skill: 'empathy',
    ageGroup: '5-7' as const,
    difficulty: 'easy' as const,
    mainSkill: 'EQ' as const,
    subSkill: 'EQ_EMPATHY',
    source: 'teacher' as const,
  },
};

// ─── P0: Happy path ────────────────────────────────────────────────────────────

describe('EQUploadSchema — happy path', () => {
  it('accepts a valid payload', () => {
    const result = validateEQUpload(VALID_PAYLOAD);
    expect(result.success).toBe(true);
  });
});

// ─── P0: isCorrect FORBIDDEN ───────────────────────────────────────────────────

describe('P0: isCorrect is forbidden', () => {
  it('rejects payload that contains isCorrect anywhere', () => {
    const badPayload = {
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        choices: [
          { ...VALID_CHOICE_BASE, isCorrect: true }, // FORBIDDEN
          VALID_CHOICE_BASE,
        ],
      },
    };
    const result = validateEQUpload(badPayload);
    expect(result.success).toBe(false);
    const messages = asFailure(result).errors.errors.map(e => e.message).join(' ');
    expect(messages).toMatch(/isCorrect.*FORBIDDEN/);
  });
});

// ─── P0: Bloom level age gating ───────────────────────────────────────────────

describe('P0: Bloom level age gating', () => {
  it('rejects ANALYZE for age band 3-5', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      ageBand: '3-5',
      bloomLevel: 'ANALYZE',
      questionData: { ...VALID_PAYLOAD.questionData, ageGroup: '3-5' },
    });
    expect(result.success).toBe(false);
    const messages = asFailure(result).errors.errors.map(e => e.message).join(' ');
    expect(messages).toMatch(/not allowed for age band/);
  });

  it('allows CREATE for age band 14-17', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      ageBand: '14-17',
      bloomLevel: 'CREATE',
      questionData: {
        ...VALID_PAYLOAD.questionData,
        ageGroup: '14-17',
        reflection: { prompt: VALID_LOCALIZED, insightToReveal: VALID_LOCALIZED },
      },
    });
    expect(result.success).toBe(true);
  });

  it('allows CREATE for age band 14-17 (duplicate removed)', () => {
    // This test is kept as a no-op placeholder
    expect(true).toBe(true);
  });
});

// ─── P0: LocalizedString completeness ─────────────────────────────────────────

describe('P0: LocalizedString — all three locales required', () => {
  it('rejects missing Hindi on scenario setup', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        scenario: {
          setup: { en: 'English only', es: 'Solo español' }, // missing hi
          character: 'Maya',
          emotion: 'sad',
        },
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty Spanish on challenge', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        challenge: { en: 'English', hi: 'हिंदी', es: '' }, // es is empty
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing hi on choice action', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        choices: [
          { ...VALID_CHOICE_BASE, action: { en: 'English', es: 'Español' } }, // missing hi
          VALID_CHOICE_BASE,
        ],
      },
    });
    expect(result.success).toBe(false);
  });
});

// ─── P0: Reflection required for ages 8+ ──────────────────────────────────────

describe('P0: Reflection required for ages 8+', () => {
  it('rejects missing reflection for age band 8-10', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      ageBand: '8-10',
      bloomLevel: 'ANALYZE',
      questionData: {
        ...VALID_PAYLOAD.questionData,
        ageGroup: '8-10',
        // reflection is missing
      },
    });
    expect(result.success).toBe(false);
    const messages = asFailure(result).errors.errors.map(e => e.message).join(' ');
    expect(messages).toMatch(/Reflection.*REQUIRED/);
  });

  it('accepts missing reflection for age band 5-7', () => {
    const result = validateEQUpload(VALID_PAYLOAD); // no reflection, ageBand=5-7 → OK
    expect(result.success).toBe(true);
  });

  it('accepts valid reflection for age band 11-13', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      ageBand: '11-13',
      bloomLevel: 'EVALUATE',
      questionData: {
        ...VALID_PAYLOAD.questionData,
        ageGroup: '11-13',
        reflection: {
          prompt: VALID_LOCALIZED,
          insightToReveal: VALID_LOCALIZED,
        },
      },
    });
    expect(result.success).toBe(true);
  });
});

// ─── P1: Max choices per age band ─────────────────────────────────────────────

describe('P1: Max choices per age band', () => {
  it('rejects 4 choices for age band 3-5 (max 3)', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      ageBand: '3-5',
      bloomLevel: 'REMEMBER',
      questionData: {
        ...VALID_PAYLOAD.questionData,
        ageGroup: '3-5',
        choices: [
          VALID_CHOICE_BASE,
          { ...VALID_CHOICE_BASE, id: 'b' },
          { ...VALID_CHOICE_BASE, id: 'c' },
          { ...VALID_CHOICE_BASE, id: 'd' }, // 4th choice — too many
        ],
      },
    });
    expect(result.success).toBe(false);
    const messages = asFailure(result).errors.errors.map(e => e.message).join(' ');
    expect(messages).toMatch(/max 3 choices/);
  });

  it('allows 3 choices for age band 3-5', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      ageBand: '3-5',
      bloomLevel: 'REMEMBER',
      questionData: {
        ...VALID_PAYLOAD.questionData,
        ageGroup: '3-5',
        choices: [
          VALID_CHOICE_BASE,
          { ...VALID_CHOICE_BASE, id: 'b' },
          { ...VALID_CHOICE_BASE, id: 'c' },
        ],
      },
    });
    expect(result.success).toBe(true);
  });
});

// ─── P2: competencyId prefix ──────────────────────────────────────────────────

describe('P2: competencyId prefix must match subSkill', () => {
  it('rejects competencyId that does not start with subSkill', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      competencyId: 'EQ_RESILIENCE.BOUNCE_BACK', // subSkill is EQ_EMPATHY
    });
    expect(result.success).toBe(false);
    const messages = asFailure(result).errors.errors.map(e => e.message).join(' ');
    expect(messages).toMatch(/competencyId must start with/);
  });
});

// ─── P1: qualityRank 0-3 validation ──────────────────────────────────────────

describe('P1: qualityRank must be 0-3', () => {
  it('rejects qualityRank of 4', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        choices: [
          { ...VALID_CHOICE_BASE, qualityRank: 4 as any }, // invalid
          VALID_CHOICE_BASE,
        ],
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects qualityRank of -1', () => {
    const result = validateEQUpload({
      ...VALID_PAYLOAD,
      questionData: {
        ...VALID_PAYLOAD.questionData,
        choices: [
          { ...VALID_CHOICE_BASE, qualityRank: -1 as any },
          VALID_CHOICE_BASE,
        ],
      },
    });
    expect(result.success).toBe(false);
  });
});









