/**
 * Content Schema — JSON validation contracts for content generation.
 *
 * These schemas define what AI-generated or human-authored content
 * must look like to be accepted by the platform.
 *
 * Purpose:
 *   - ChatGPT/Claude can target these exact schemas
 *   - Runtime validates content before serving to children
 *   - Compliance tests verify coverage
 *   - Type safety from generation → runtime
 *
 * @module @pequemente/runtime/content/ContentSchema
 */

import type { AgeGroup } from '@/components/game/_platform/types/ageBands';
import type { BloomLevel } from '@pequemente/shared/types/bloom';

// ─── UNIVERSAL QUESTION SCHEMA ────────────────────────────────────────────────

/** Quality rank — the ONLY valid response classification. Never use isCorrect. */
export type QualityRank = 0 | 1 | 2 | 3;

/** Emotional proximity — progression within a session. */
export type EmotionalProximity = 'stranger' | 'acquaintance' | 'friend' | 'self';

/** A single choice in a question — shows CONSEQUENCES, not A/B/C/D. */
export interface ContentChoice {
  readonly id: string;
  /** What the choice shows (consequence-based, not label-based). */
  readonly text: string;
  /** Quality rank of this choice (0-3). */
  readonly qualityRank: QualityRank;
  /** Feedback shown when this choice is selected. */
  readonly feedback: string;
}

/** A complete question ready for the platform. */
export interface ContentQuestion {
  readonly id: string;
  /** Module this question belongs to. */
  readonly moduleId: string;
  /** Sub-skill this question trains. */
  readonly subSkillId: string;
  /** Specific competency within the sub-skill. */
  readonly competencyId: string;
  /** Bloom taxonomy level. */
  readonly bloomLevel: BloomLevel;
  /** Target age band. */
  readonly ageBand: AgeGroup;
  /** Difficulty within the bloom level (1-5). */
  readonly difficulty: 1 | 2 | 3 | 4 | 5;
  /** Emotional proximity for EQ questions. */
  readonly emotionalProximity: EmotionalProximity;

  /** The question prompt. */
  readonly prompt: string;
  /** Available choices (2-5, consequence-based). */
  readonly choices: readonly ContentChoice[];

  /** Whether TTS is required (auto-calculated from ageBand). */
  readonly ttsRequired: boolean;
  /** Optional media asset references. */
  readonly mediaAssets?: readonly string[];
  /** Clinical notes for human reviewers. */
  readonly clinicalNotes?: string;
  /** Tags for content filtering. */
  readonly tags?: readonly string[];
}

/** A set of questions (6 per set, per the content golden rule). */
export interface ContentQuestionSet {
  readonly id: string;
  readonly moduleId: string;
  readonly subSkillId: string;
  readonly competencyId: string;
  readonly bloomLevel: BloomLevel;
  readonly ageBand: AgeGroup;
  /** Exactly 6 questions per set. */
  readonly questions: readonly ContentQuestion[];
  /** Version for A/B testing. */
  readonly version: number;
  /** Human approval status. */
  readonly status: 'draft' | 'review' | 'approved' | 'rejected';
}

// ─── VALIDATION ───────────────────────────────────────────────────────────────

/** Validation error. */
export interface ContentValidationError {
  readonly field: string;
  readonly message: string;
  readonly severity: 'error' | 'warning';
}

/** Banned words/phrases that indicate shame language. */
const SHAME_LANGUAGE = new Set([
  'wrong', 'incorrect', 'bad', 'stupid', 'dumb', 'fail',
  'failed', 'loser', 'idiot', 'terrible', 'awful',
  'you should know', 'everyone knows', 'obviously',
  'that\'s wrong', 'not correct', 'bad answer',
  'try harder', 'do better', 'disappointing',
]);

/** Validate a single question against platform rules. */
export function validateQuestion(q: ContentQuestion): ContentValidationError[] {
  const errors: ContentValidationError[] = [];

  // Structural checks
  if (!q.id) errors.push({ field: 'id', message: 'Missing question ID', severity: 'error' });
  if (!q.moduleId) errors.push({ field: 'moduleId', message: 'Missing moduleId', severity: 'error' });
  if (!q.subSkillId) errors.push({ field: 'subSkillId', message: 'Missing subSkillId', severity: 'error' });
  if (!q.competencyId) errors.push({ field: 'competencyId', message: 'Missing competencyId', severity: 'error' });

  // Choices validation
  if (q.choices.length < 2 || q.choices.length > 5) {
    errors.push({ field: 'choices', message: 'Must have 2-5 choices', severity: 'error' });
  }

  // Must have at least one qualityRank 3 choice
  const hasRank3 = q.choices.some((c) => c.qualityRank === 3);
  if (!hasRank3) {
    errors.push({ field: 'choices', message: 'Must have at least one qualityRank 3 choice', severity: 'error' });
  }

  // Must have varied quality ranks (not all same)
  const uniqueRanks = new Set(q.choices.map((c) => c.qualityRank));
  if (uniqueRanks.size < 2) {
    errors.push({ field: 'choices', message: 'Choices must have varied quality ranks', severity: 'error' });
  }

  // Shame language check
  const allText = [q.prompt, ...q.choices.map((c) => c.text + ' ' + c.feedback)].join(' ').toLowerCase();
  for (const word of SHAME_LANGUAGE) {
    if (allText.includes(word)) {
      errors.push({
        field: 'content',
        message: `Contains banned shame language: "${word}"`,
        severity: 'error',
      });
    }
  }

  // Bloom × Age validation
  const bloomAgeValid = isBloomAgeValid(q.bloomLevel, q.ageBand);
  if (!bloomAgeValid) {
    errors.push({
      field: 'bloomLevel',
      message: `Bloom level ${q.bloomLevel} not allowed for age band ${q.ageBand}`,
      severity: 'error',
    });
  }

  // TTS check
  const shouldRequireTTS = q.ageBand === '3-5' || q.ageBand === '6-7';
  if (shouldRequireTTS && !q.ttsRequired) {
    errors.push({
      field: 'ttsRequired',
      message: 'TTS must be required for ages 3-7',
      severity: 'error',
    });
  }

  return errors;
}

/** Validate a question set. */
export function validateQuestionSet(set: ContentQuestionSet): ContentValidationError[] {
  const errors: ContentValidationError[] = [];

  if (set.questions.length !== 6) {
    errors.push({
      field: 'questions',
      message: `Must have exactly 6 questions per set (has ${set.questions.length})`,
      severity: 'error',
    });
  }

  // All questions must match set metadata
  for (const q of set.questions) {
    if (q.moduleId !== set.moduleId) {
      errors.push({ field: 'moduleId', message: `Question ${q.id} moduleId mismatch`, severity: 'error' });
    }
    if (q.subSkillId !== set.subSkillId) {
      errors.push({ field: 'subSkillId', message: `Question ${q.id} subSkillId mismatch`, severity: 'error' });
    }
    if (q.bloomLevel !== set.bloomLevel) {
      errors.push({ field: 'bloomLevel', message: `Question ${q.id} bloomLevel mismatch`, severity: 'error' });
    }
    if (q.ageBand !== set.ageBand) {
      errors.push({ field: 'ageBand', message: `Question ${q.id} ageBand mismatch`, severity: 'error' });
    }
  }

  // Validate each question individually
  for (const q of set.questions) {
    errors.push(...validateQuestion(q));
  }

  return errors;
}

// ─── BLOOM × AGE GATE ─────────────────────────────────────────────────────────

const BLOOM_AGE_GATES: Record<AgeGroup, readonly BloomLevel[]> = {
  '3-5': ['REMEMBER', 'UNDERSTAND'],
  '6-7': ['REMEMBER', 'UNDERSTAND', 'APPLY'],
  '8-10': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'],
  '11-13': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'],
  '14-18': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'],
};

function isBloomAgeValid(bloom: BloomLevel, ageBand: AgeGroup): boolean {
  return BLOOM_AGE_GATES[ageBand].includes(bloom);
}

// ─── CONTENT GENERATION TARGET ────────────────────────────────────────────────

/**
 * A generation target — tells an AI what to produce.
 * This is the input to the content generation pipeline.
 */
export interface ContentGenerationTarget {
  readonly moduleId: string;
  readonly subSkillId: string;
  readonly competencyId: string;
  readonly bloomLevel: BloomLevel;
  readonly ageBand: AgeGroup;
  readonly count: number;
  /** Example questions for few-shot prompting. */
  readonly examples?: readonly ContentQuestion[];
  /** Character diversity pool for scenario variation. */
  readonly characterPool?: readonly string[];
}

/**
 * Enumerate all generation targets for a module based on its content schema.
 * Returns targets where content is needed (gap detection).
 */
export function enumerateGenerationTargets(
  moduleId: string,
  subSkills: readonly string[],
  competencies: readonly string[],
  setsPerTarget: number = 5,
): ContentGenerationTarget[] {
  const targets: ContentGenerationTarget[] = [];
  const ageBands: AgeGroup[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];

  for (const subSkill of subSkills) {
    for (const competency of competencies) {
      for (const ageBand of ageBands) {
        const allowedBlooms = BLOOM_AGE_GATES[ageBand];
        for (const bloom of allowedBlooms) {
          targets.push({
            moduleId,
            subSkillId: subSkill,
            competencyId: competency,
            bloomLevel: bloom,
            ageBand,
            count: setsPerTarget * 6, // 6 questions per set
          });
        }
      }
    }
  }

  return targets;
}
