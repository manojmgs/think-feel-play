/**
 * EQ Question Upload — End-to-End Integration Tests
 *
 * These tests validate the full upload pipeline from payload creation
 * through validation and smart approval engine for all three personas.
 *
 * Tests cover:
 *  - Admin create → auto-approve (smart engine pass)
 *  - Teacher create → auto-approve if valid
 *  - Parent create → age-locked
 *  - Smart engine rejects invalid payloads → pending
 *  - isCorrect prohibition across all personas
 *  - Bloom gating per age band
 *  - Reflection requirement for 8+
 *  - Locale completeness
 *  - No difficulty field in system
 *  - Child progress isolation (no progress writes)
 *
 * @file packages/shared/src/schemas/__tests__/eqUploadE2E.integration.test.ts
 */

import { describe, it, expect } from 'vitest';
import { validateEQUpload } from '../eqUploadSchema';
import { runSmartApproval, EQ_VALIDATION_CONFIG } from '../smartApprovalEngine';
import type { AutoReviewResult } from '../smartApprovalEngine';

const LS = { en: 'English text here', hi: 'हिंदी पाठ यहाँ', es: 'Texto en español aquí' };

const VALID_CHOICE = {
  id: 'a',
  action: LS,
  consequence: { immediate: LS, characterReaction: 'calm' as const, situationChange: 'improves' as const },
  thinkingPattern: 'Self-regulation + Communication',
  helpfulness: 5 as const,
  qualityRank: 3 as const,
};

const SECOND_CHOICE = {
  ...VALID_CHOICE,
  id: 'b',
  helpfulness: 2 as const,
  qualityRank: 1 as const,
  thinkingPattern: 'Reactive response',
};

function makePayload(overrides: Record<string, unknown> = {}, qdOverrides: Record<string, unknown> = {}) {
  return {
    ageBand: '6-7',
    subSkill: 'EQ_EMPATHY',
    bloomLevel: 'APPLY',
    difficulty: 'medium',
    competencyId: 'EQ_EMPATHY.EMOTION_RECOGNITION',
    saveAsDraft: false,
    questionData: {
      id: `eq-e2e-${Date.now()}`,
      scenario: { setup: LS, character: 'Maya', emotion: 'sad' },
      challenge: LS,
      choices: [VALID_CHOICE, SECOND_CHOICE],
      skill: 'empathy',
      ageGroup: '6-7',
      mainSkill: 'EQ',
      subSkill: 'EQ_EMPATHY',
      source: 'teacher',
      ...qdOverrides,
    },
    ...overrides,
  };
}

// ─── ADMIN PERSONA ──────────────────────��───────────────────────────────────────

describe('E2E: Admin Persona — Create and Publish', () => {
  it('admin valid payload passes both Zod schema and smart engine → auto-approved', () => {
    const payload = makePayload();

    // Step 1: Zod validation
    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(true);

    // Step 2: Smart Approval Engine
    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(true);
    expect(review.failures).toHaveLength(0);
  });

  it('admin can save as draft (still validates but saveAsDraft=true)', () => {
    const payload = makePayload({ saveAsDraft: true });
    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(true);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(true);
    // Even though engine approves, saveAsDraft=true means API would store as draft
  });

  it('admin creates question for age 8-10 with reflection → approved', () => {
    const payload = makePayload(
      { ageBand: '8-10', bloomLevel: 'ANALYZE' },
      {
        ageGroup: '8-10',
        reflection: { prompt: LS, insightToReveal: LS },
      },
    );
    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(true);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(true);
  });

  it('admin creates for age 14-17 at CREATE bloom → approved', () => {
    const payload = makePayload(
      { ageBand: '14-18', bloomLevel: 'CREATE' },
      {
        ageGroup: '14-18',
        reflection: { prompt: LS, insightToReveal: LS },
      },
    );
    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(true);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(true);
  });
});

// ─── TEACHER PERSONA ────────────────────────────────────────────────────────────

describe('E2E: Teacher Persona — Submit for Review', () => {
  it('teacher valid payload → smart engine auto-approves', () => {
    const payload = makePayload({}, { source: 'teacher' });
    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(true);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(true);
  });

  it('teacher with missing Hindi → smart engine rejects → pending', () => {
    const payload = makePayload({}, {
      source: 'teacher',
      scenario: { setup: { en: 'Some text', es: 'Algo' }, character: 'Sam', emotion: 'worried' },
    });

    // Zod should reject
    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(false);

    // Smart engine should also reject
    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(false);
    expect(review.failures.some(f => f.includes('scenario.setup'))).toBe(true);
  });

  it('teacher with banned word "wrong" → rejected by smart engine', () => {
    const payload = makePayload({}, {
      source: 'teacher',
      challenge: { en: 'This is the wrong answer!', hi: 'यह गलत है', es: 'Esto es incorrecto' },
    });

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(false);
    expect(review.failures.some(f => /wrong/i.test(f))).toBe(true);
  });

  it('teacher cannot submit isCorrect in payload', () => {
    const badPayload = {
      ...makePayload({}, { source: 'teacher' }),
      questionData: {
        ...makePayload().questionData,
        choices: [
          { ...VALID_CHOICE, isCorrect: true },
          SECOND_CHOICE,
        ],
      },
    };

    // Zod pre-scan catches it
    const zodResult = validateEQUpload(badPayload);
    expect(zodResult.success).toBe(false);

    // Smart engine also catches it
    const review = runSmartApproval(badPayload as Record<string, unknown>);
    expect(review.approved).toBe(false);
    expect(review.failures.some(f => f.includes('isCorrect'))).toBe(true);
  });
});

// ─── PARENT PERSONA ─────────────────────────────────────────────────────────────

describe('E2E: Parent Persona — Age-Locked Upload', () => {
  it('parent with age-locked 3-5 band → max 3 choices enforced', () => {
    const payload = makePayload(
      { ageBand: '3-5', bloomLevel: 'REMEMBER' },
      {
        ageGroup: '3-5',
        source: 'parent',
        choices: [VALID_CHOICE, SECOND_CHOICE, { ...VALID_CHOICE, id: 'c' }], // 3 = OK
      },
    );

    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(true);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(true);
  });

  it('parent with age-locked 3-5 rejects 4 choices', () => {
    const payload = makePayload(
      { ageBand: '3-5', bloomLevel: 'REMEMBER' },
      {
        ageGroup: '3-5',
        source: 'parent',
        choices: [
          VALID_CHOICE,
          SECOND_CHOICE,
          { ...VALID_CHOICE, id: 'c' },
          { ...VALID_CHOICE, id: 'd' }, // 4th = too many
        ],
      },
    );

    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(false);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(false);
    expect(review.failures.some(f => f.includes('Max 3'))).toBe(true);
  });

  it('parent cannot bypass bloom gating (ANALYZE not allowed for 3-5)', () => {
    const payload = makePayload(
      { ageBand: '3-5', bloomLevel: 'ANALYZE' },
      { ageGroup: '3-5', source: 'parent' },
    );

    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(false);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(false);
    expect(review.failures.some(f => f.includes('Bloom'))).toBe(true);
  });

  it('parent 8-10 age lock requires reflection', () => {
    const payload = makePayload(
      { ageBand: '8-10', bloomLevel: 'ANALYZE' },
      { ageGroup: '8-10', source: 'parent' }, // No reflection!
    );

    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(false);

    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(review.approved).toBe(false);
    expect(review.failures.some(f => f.includes('Reflection'))).toBe(true);
  });
});

// ─── CROSS-PERSONA: DIFFICULTY AT ROOT (not in questionData) ────────────────────

describe('E2E: difficulty is a root-level field (not in questionData)', () => {
  it('payload has difficulty at root level only, NOT inside questionData', () => {
    const payload = makePayload();
    // difficulty IS at root (new contract after P2 lift)
    expect(payload).toHaveProperty('difficulty');
    // questionData must NOT carry a duplicate difficulty key
    expect(payload.questionData).not.toHaveProperty('difficulty');

    const zodResult = validateEQUpload(payload);
    expect(zodResult.success).toBe(true);
    if (zodResult.success) {
      expect(zodResult.data.difficulty).toBe('medium');
    }
  });

  it('smart engine does not check for difficulty', () => {
    const payload = makePayload();
    const review = runSmartApproval(payload as Record<string, unknown>);
    // No check named "difficulty" should exist in smart engine
    const difficultyChecks = review.checks.filter(c => c.check.includes('difficulty'));
    expect(difficultyChecks).toHaveLength(0);
  });
});

// ─── CROSS-PERSONA: BLOOM GATING MATRIX ─────────────────────────────────────────

describe('E2E: Bloom gating across all age bands', () => {
  const BLOOM_MATRIX: Array<{ age: string; allowed: string[]; forbidden: string[] }> = [
    { age: '3-5', allowed: ['REMEMBER', 'UNDERSTAND'], forbidden: ['APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'] },
    { age: '6-7', allowed: ['REMEMBER', 'UNDERSTAND', 'APPLY'], forbidden: ['ANALYZE', 'EVALUATE', 'CREATE'] },
    { age: '8-10', allowed: ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'], forbidden: ['EVALUATE', 'CREATE'] },
    { age: '11-13', allowed: ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'], forbidden: ['CREATE'] },
    { age: '14-18', allowed: ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'], forbidden: [] },
  ];

  for (const { age, allowed, forbidden } of BLOOM_MATRIX) {
    for (const bloom of allowed) {
      it(`allows ${bloom} for age ${age}`, () => {
        const needsReflection = ['8-10', '11-13', '14-18'].includes(age);
        const payload = makePayload(
          { ageBand: age, bloomLevel: bloom },
          {
            ageGroup: age,
            ...(needsReflection ? { reflection: { prompt: LS, insightToReveal: LS } } : {}),
          },
        );
        const review = runSmartApproval(payload as Record<string, unknown>);
        const bloomCheck = review.checks.find(c => c.check === 'bloom:ageGate');
        expect(bloomCheck?.passed).toBe(true);
      });
    }

    for (const bloom of forbidden) {
      it(`rejects ${bloom} for age ${age}`, () => {
        const payload = makePayload(
          { ageBand: age, bloomLevel: bloom },
          { ageGroup: age },
        );
        const review = runSmartApproval(payload as Record<string, unknown>);
        const bloomCheck = review.checks.find(c => c.check === 'bloom:ageGate');
        expect(bloomCheck?.passed).toBe(false);
      });
    }
  }
});

// ─── SMART ENGINE: REVIEW RESULT STRUCTURE ──────────────────────────────────────

describe('E2E: Smart Approval Engine review result contract', () => {
  it('returns proper ReviewResult structure', () => {
    const payload = makePayload();
    const review: AutoReviewResult = runSmartApproval(payload as Record<string, unknown>);

    expect(review).toHaveProperty('approved');
    expect(review).toHaveProperty('checks');
    expect(review).toHaveProperty('failures');
    expect(review).toHaveProperty('reviewedAt');
    expect(typeof review.approved).toBe('boolean');
    expect(Array.isArray(review.checks)).toBe(true);
    expect(Array.isArray(review.failures)).toBe(true);

    // Each check has required fields
    for (const check of review.checks) {
      expect(check).toHaveProperty('check');
      expect(check).toHaveProperty('passed');
      expect(check).toHaveProperty('severity');
      expect(['block', 'warn']).toContain(check.severity);
    }
  });

  it('stores reviewedAt as ISO timestamp', () => {
    const payload = makePayload();
    const review = runSmartApproval(payload as Record<string, unknown>);
    expect(() => new Date(review.reviewedAt)).not.toThrow();
    expect(review.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});

// ─── CHILD PROGRESS ISOLATION ───────────────────────────────────────────────────

describe('E2E: Child progress data isolation contract', () => {
  it('smart engine result has no progress-related fields', () => {
    const payload = makePayload();
    const review = runSmartApproval(payload as Record<string, unknown>);
    const reviewJSON = JSON.stringify(review);

    // Must never reference child progress tables
    expect(reviewJSON).not.toContain('question_history');
    expect(reviewJSON).not.toContain('game_sessions');
    expect(reviewJSON).not.toContain('band_progress');
    expect(reviewJSON).not.toContain('sub_skill_coverage');
  });

  it('validated payload has no progress side-effect fields', () => {
    const payload = makePayload();
    const result = validateEQUpload(payload);
    if (result.success) {
      const payloadJSON = JSON.stringify(result.data);
      expect(payloadJSON).not.toContain('question_history');
      expect(payloadJSON).not.toContain('game_sessions');
      expect(payloadJSON).not.toContain('band_progress');
    }
  });
});

// ─── BANNED PATTERNS ────────────────────────────────────────────────────────────

describe('E2E: Root-level difficulty field validation', () => {
  it('accepts valid difficulty values (easy | medium | hard)', () => {
    for (const d of ['easy', 'medium', 'hard'] as const) {
      const result = validateEQUpload(makePayload({ difficulty: d }));
      expect(result.success).toBe(true);
    }
  });

  it('defaults to medium when difficulty is omitted', () => {
    const { difficulty: _omit, ...payloadWithoutDiff } = makePayload() as Record<string, unknown>;
    const result = validateEQUpload(payloadWithoutDiff);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.difficulty).toBe('medium');
    }
  });

  it('rejects invalid difficulty value', () => {
    const result = validateEQUpload(makePayload({ difficulty: 'extreme' }));
    expect(result.success).toBe(false);
  });
});

describe('E2E: Banned child-facing text patterns', () => {
  const BANNED_WORDS = ['wrong', 'incorrect', 'game over', 'bad choice'];

  for (const word of BANNED_WORDS) {
    it(`rejects "${word}" in child-facing text`, () => {
      const payload = makePayload({}, {
        challenge: { en: `This is a ${word} situation`, hi: 'हिंदी', es: 'Español' },
      });
      const review = runSmartApproval(payload as Record<string, unknown>);
      expect(review.approved).toBe(false);
    });
  }
});

// ─── REUSABILITY: MODULE CONFIG ─────────────────────────────────────────────────

describe('E2E: Module reusability — custom config', () => {
  it('EQ_VALIDATION_CONFIG has all required fields', () => {
    expect(EQ_VALIDATION_CONFIG.moduleName).toBe('Think-Feel (EQ)');
    expect(EQ_VALIDATION_CONFIG.maxChoicesByAge).toBeDefined();
    expect(EQ_VALIDATION_CONFIG.reflectionRequiredBands).toContain('8-10');
    expect(EQ_VALIDATION_CONFIG.allowedSubSkills.length).toBeGreaterThanOrEqual(10);
    expect(EQ_VALIDATION_CONFIG.bannedPatterns.length).toBeGreaterThanOrEqual(4);
  });

  it('custom LOGIC config rejects EQ subSkill', () => {
    const LOGIC_CONFIG = {
      ...EQ_VALIDATION_CONFIG,
      moduleName: 'Logic Detectives',
      allowedSubSkills: ['LOGIC_SORTING', 'LOGIC_PATTERN'] as readonly string[],
    };
    const payload = makePayload(); // has EQ_EMPATHY
    const review = runSmartApproval(payload as Record<string, unknown>, LOGIC_CONFIG);
    expect(review.approved).toBe(false);
    expect(review.failures.some(f => f.includes('taxonomy'))).toBe(true);
  });
});

