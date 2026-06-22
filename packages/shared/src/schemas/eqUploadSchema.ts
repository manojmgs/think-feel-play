/**
 * EQ Upload Schema — Zod validation for ConsequenceQuestion uploads.
 *
 * BINDING: MODULE_BIBLE §3.2, TEST_BIBLE §6, BLOOM_TAXONOMY_LAYER.md §4
 *
 * Rules enforced:
 *  - qualityRank 0–3 (replaces isCorrect)
 *  - helpfulness 1–5 on every choice
 *  - LocalizedString: en + hi + es required
 *  - bloomLevel gated by ageBand (BLOOM_GATING_BY_AGE)
 *  - competencyId starts with subSkill prefix
 *  - reflection is REQUIRED for ageBand ≥ '8-10'
 *  - choices count within age-appropriate max
 *  - No isCorrect key anywhere in payload
 *
 * @module @pequemente/shared/schemas/eqUploadSchema
 */

import { z } from 'zod';
import { BLOOM_GATING_BY_AGE, isBloomAllowedForAge } from '../types/bloom';
import { AGE_BAND_ORDER as AGE_BANDS, type AgeBand } from '@pequemente/config/ageBands';
export type { AgeBand } from '@pequemente/config/ageBands';

const AGE_BAND_VALUES = AGE_BANDS as [AgeBand, ...AgeBand[]];

// ─── Age bands (canonical source) ─────────────────────────────────────────────
// AGE_BANDS imported from @pequemente/config/ageBands

/** Per MODULE_BIBLE §4.1: max choices per age band */
export const MAX_CHOICES_BY_AGE: Record<AgeBand, number> = {
  '3-5':   3,
  '5-7':   4,
  '8-10':  4,
  '11-13': 5,
  '14-17': 5,
};

/** Age bands that REQUIRE a reflection block */
export const REFLECTION_REQUIRED_BANDS: readonly AgeBand[] = ['8-10', '11-13', '14-17'];

// ─── LocalizedString ──────────────────────────────────────────────────────────

const LocalizedStringSchema = z.object({
  en: z.string().min(1, 'English text is required'),
  hi: z.string().min(1, 'Hindi text is required (hi)'),
  es: z.string().min(1, 'Spanish text is required (es)'),
  fr: z.string().optional(),
  ar: z.string().optional(),
  de: z.string().optional(),
}).refine(
  (v) => !!v.en?.trim() && !!v.hi?.trim() && !!v.es?.trim(),
  { message: 'LocalizedString must have non-empty en, hi, and es' },
);

// ─── Emotion & Situation ──────────────────────────────────────────────────────

const EMOTION_TYPES = [
  'happy', 'sad', 'angry', 'surprised', 'calm', 'frustrated', 'relieved',
  'worried', 'proud', 'confused', 'conflicted', 'nervous', 'guilty',
  'anxious', 'determined', 'regretful', 'hurt', 'overwhelmed',
] as const;

const SITUATION_CHANGES = ['improves', 'stays-same', 'worsens'] as const;


const BLOOM_LEVELS_CONST = ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'] as const;

// ─── EQ Sub-skills (from data/index.ts taxonomy) ─────────────────────────────

export const EQ_SUB_SKILLS = [
  'EQ_EMOTION_AWARENESS',
  'EQ_SELF_AWARENESS',
  'EQ_EMOTION_UNDERSTANDING',
  'EQ_SELF_REGULATION',
  'EQ_EMPATHY',
  'EQ_SOCIAL_SKILLS',
  'EQ_CONFLICT_RESOLUTION',
  'EQ_RELATIONSHIPS',
  'EQ_ETHICS',
  'EQ_RESILIENCE',
] as const;
export type EQSubSkill = typeof EQ_SUB_SKILLS[number];

// ─── qualityRank — replaces isCorrect ─────────────────────────────────────────

/**
 * qualityRank: 0–3 pedagogical quality of a choice.
 *   0 = avoidance / unhelpful
 *   1 = reactive but understandable
 *   2 = somewhat constructive
 *   3 = very constructive / modelled behaviour
 */
export const QualityRankSchema = z.union([
  z.literal(0), z.literal(1), z.literal(2), z.literal(3),
]);
export type QualityRank = z.infer<typeof QualityRankSchema>;

// ─── Choice ───────────────────────────────────────────────────────────────────

const ConsequenceChoiceSchema = z.object({
  id: z.string().min(1),
  action: LocalizedStringSchema,
  consequence: z.object({
    immediate: LocalizedStringSchema,
    characterReaction: z.enum(EMOTION_TYPES),
    situationChange: z.enum(SITUATION_CHANGES),
    longTermHint: LocalizedStringSchema.optional(),
  }),
  thinkingPattern: z.string().min(1, 'thinkingPattern is required (internal coaching note)'),
  helpfulness: z.union([
    z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5),
  ]),
  qualityRank: QualityRankSchema,
  emoji: z.string().optional(),
});

// ─── Scenario ────────────────────────────────────────────────────────────────

const ScenarioSchema = z.object({
  setup: LocalizedStringSchema,
  character: z.string().min(1),
  emotion: z.enum(EMOTION_TYPES),
  visualAsset: z.string().optional(),
  otherCharacters: z.array(z.string()).optional(),
});

// ─── Reflection ───────────────────────────────────────────────────────────────

const ReflectionSchema = z.object({
  prompt: LocalizedStringSchema,
  insightToReveal: LocalizedStringSchema,
});

// ─── Difficulty ───────────────────────────────────────────────────────────────

export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard', 'expert'] as const;
export type DifficultyLevel = typeof DIFFICULTY_LEVELS[number];

// ─── Full EQ Question Payload ─────────────────────────────────────────────────

export const EQUploadPayloadSchema = z.object({
  /** Mapped from ConsequenceQuestion.ageGroup */
  ageBand: z.enum(AGE_BAND_VALUES),
  subSkill: z.enum(EQ_SUB_SKILLS),
  bloomLevel: z.enum(BLOOM_LEVELS_CONST),
  /**
   * Pedagogical difficulty of the question.
   * Lifted to root for API validation consistency (previously implicit on `questionData`).
   */
  difficulty: z.enum(DIFFICULTY_LEVELS).optional().default('medium'),
  /** Must start with subSkill + '.' e.g. EQ_EMPATHY.EMOTION_RECOGNITION */
  competencyId: z.string().min(1),
  questionData: z.object({
    id: z.string().min(1),
    scenario: ScenarioSchema,
    challenge: LocalizedStringSchema,
    choices: z.array(ConsequenceChoiceSchema).min(2),
    reflection: ReflectionSchema.optional(),
    skill: z.string(),
    ageGroup: z.enum(AGE_BAND_VALUES),
    tags: z.array(z.string()).optional(),
    mainSkill: z.enum(['EQ', 'LOGIC']).optional(),
    subSkill: z.string().optional(),
    source: z.enum(['system', 'teacher', 'parent']).default('teacher'),
    creatorId: z.string().optional(),
  }),
  /** Saved-as-draft or submitted for approval */
  saveAsDraft: z.boolean().default(false),
})

// ── Cross-field validations ────────────────────────────────────────────────────
.superRefine((data, ctx) => {
  // 1. Bloom level must be allowed for age band
  if (!isBloomAllowedForAge(data.bloomLevel as any, data.ageBand as any)) {
    const allowed = BLOOM_GATING_BY_AGE[data.ageBand as keyof typeof BLOOM_GATING_BY_AGE].join(', ');
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['bloomLevel'],
      message: `Bloom level "${data.bloomLevel}" is not allowed for age band "${data.ageBand}". Allowed: ${allowed}`,
    });
  }

  // 2. competencyId must start with subSkill prefix
  if (!data.competencyId.startsWith(data.subSkill + '.')) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['competencyId'],
      message: `competencyId must start with "${data.subSkill}." (e.g. "${data.subSkill}.EMOTION_RECOGNITION")`,
    });
  }

  // 3. Max choices for age band
  const maxChoices = MAX_CHOICES_BY_AGE[data.ageBand];
  if (data.questionData.choices.length > maxChoices) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['questionData', 'choices'],
      message: `Age band "${data.ageBand}" allows max ${maxChoices} choices. Got ${data.questionData.choices.length}.`,
    });
  }

  // 4. Reflection required for ages 8+
  if (
    REFLECTION_REQUIRED_BANDS.includes(data.ageBand as AgeBand) &&
    !data.questionData.reflection
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['questionData', 'reflection'],
      message: `Reflection block is REQUIRED for age band "${data.ageBand}" (ages 8+). (PEDAGOGY_REFERENCE §5)`,
    });
  }

  // 5. ageBand and questionData.ageGroup must match
  if (data.ageBand !== data.questionData.ageGroup) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['questionData', 'ageGroup'],
      message: `questionData.ageGroup "${data.questionData.ageGroup}" must match ageBand "${data.ageBand}"`,
    });
  }

  // 6. Scan raw JSON for isCorrect — must happen on the structured data before Zod strips extras
  //    We embed this check here as a final guard on the full payload string.
  if (JSON.stringify(data).includes('"isCorrect"')) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['questionData', 'choices'],
      message: 'isCorrect is FORBIDDEN. Use qualityRank (0-3) instead. (MODULE_BIBLE §7)',
    });
  }
});

export type EQUploadPayload = z.infer<typeof EQUploadPayloadSchema>;

/**
 * Validate an EQ question upload payload.
 * Returns success/error with typed payload.
 *
 * Scans for `isCorrect` in raw JSON BEFORE Zod strips extra fields.
 */
export function validateEQUpload(raw: unknown): { success: true; data: EQUploadPayload } | { success: false; errors: z.ZodError } {
  // Pre-scan for isCorrect before Zod strips extra fields
  if (JSON.stringify(raw).includes('"isCorrect"')) {
    const error = new z.ZodError([{
      code: z.ZodIssueCode.custom,
      path: ['questionData', 'choices'],
      message: 'isCorrect is FORBIDDEN. Use qualityRank (0-3) instead. (MODULE_BIBLE §7)',
    }]);
    return { success: false, errors: error };
  }

  const result = EQUploadPayloadSchema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };
  return { success: false, errors: result.error };
}

