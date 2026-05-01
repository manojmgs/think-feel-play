/**
 * Mission Engine — Domain Types
 *
 * A Mission is a narrative + pedagogical specification that GENERATES
 * valid QuestionSetDefinitions. Missions enable:
 *   - AI content generation (spec → questions)
 *   - UGC scaling (teachers/parents author missions, not raw questions)
 *   - Infinite content (procedural mission creation from templates)
 *
 * Architecture:
 *   Mission
 *    ├─ Story        (narrative wrapper — theme, characters)
 *    ├─ Constraints  (age-band, Bloom, WM limits)
 *    ├─ SkillMapping (sub-skills targeted)
 *    ├─ Difficulty    (progression config)
 *    └─ Generated QuestionSet (output: standard QuestionSetDefinition)
 *
 * Pure data — no behavior, no dependencies, no I/O.
 *
 * @see SET_ARCHITECTURE_AND_PEDAGOGY_AUDIT.md §Part 6
 */

// ── Bloom Level (age-gated per BLOOM_TAXONOMY_LAYER.md) ──────────────────────

/** Bloom's taxonomy levels, ordered lowest → highest */
export type BloomLevel =
  | 'REMEMBER'
  | 'UNDERSTAND'
  | 'APPLY'
  | 'ANALYZE'
  | 'EVALUATE'
  | 'CREATE';

/** Bloom levels allowed per age band (cumulative) */
export const BLOOM_GATING_BY_AGE: Readonly<Record<string, readonly BloomLevel[]>> = {
  '3-5': ['REMEMBER', 'UNDERSTAND'],
  '5-7': ['REMEMBER', 'UNDERSTAND', 'APPLY'],
  '8-10': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'],
  '11-13': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'],
  '14-17': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'],
};

/** Working-memory max choices per age band */
export const WM_LOAD_BY_AGE: Readonly<Record<string, number>> = {
  '3-5': 3,
  '5-7': 4,
  '8-10': 5,
  '11-13': 6,
  '14-17': 6,
};

// ── Mission Source ────────────────────────────────────────────────────────────

/** Who created this mission */
export type MissionSource = 'system' | 'teacher' | 'parent' | 'ai';

// ── Mission Story (narrative wrapper) ────────────────────────────────────────

/**
 * The narrative shell that wraps pedagogical content.
 * Children experience the Story; the engine uses Constraints + SkillMapping.
 */
export interface MissionStory {
  /** Human-readable title — shown to child (localize via tField) */
  readonly title: string;
  /** Narrative description — sets the scene */
  readonly narrative: string;
  /** Character(s) featured in this mission's story arc */
  readonly characterName?: string;
  /** Thematic tag (e.g., 'jungle-adventure', 'space-explorer', 'kitchen-helper') */
  readonly theme: string;
  /** Optional image/illustration reference */
  readonly illustrationRef?: string;
}

// ── Mission Constraints ──────────────────────────────────────────────────────

/**
 * Pedagogical guardrails for the mission.
 * Validated BEFORE generation — if constraints are invalid, mission is rejected.
 */
export interface MissionConstraints {
  /** Target age band */
  readonly ageBand: string;
  /** Required Bloom levels for questions in this mission (must be age-eligible) */
  readonly requiredBloomLevels: readonly BloomLevel[];
  /** Maximum working-memory load (choices per question). Auto-capped by age band. */
  readonly maxChoices: number;
  /**
   * Minimum distinct Bloom levels per generated set.
   * Per Set Composition Rules: ≥2 when age band has ≥2 eligible levels.
   */
  readonly minDistinctBloomPerSet: number;
  /**
   * Minimum distinct competencies per generated set.
   * Per Set Composition Rules: ≥2 (no single-competency sets).
   */
  readonly minDistinctCompetenciesPerSet: number;
  /** Session time limit in ms (0 = inherit from age band default) */
  readonly sessionTimeLimitMs?: number;
  /** Whether TTS is required (auto/on-demand/off — derived from age band) */
  readonly ttsMode?: 'auto' | 'on-demand' | 'off';
}

// ── Mission Skill Mapping ────────────────────────────────────────────────────

/**
 * Which sub-skills this mission targets.
 * Determines which question pool to draw from / generate for.
 */
export interface MissionSkillMapping {
  /** Pillar this mission belongs to */
  readonly pillar: string;
  /** Sub-skill IDs this mission covers (1–3 per mission recommended) */
  readonly subSkillIds: readonly string[];
  /** Competency IDs that questions should include */
  readonly competencyIds?: readonly string[];
  /** Cognitive objective — what the child learns. Used in parent dashboard. */
  readonly cognitiveObjective: string;
}

// ── Mission Difficulty Config ────────────────────────────────────────────────

/** How difficulty progresses within the mission */
export type ProgressionCurve = 'flat' | 'ascending' | 'wave' | 'climax';

export interface MissionDifficultyConfig {
  /** Base difficulty level */
  readonly level: 'easy' | 'medium' | 'hard' | 'expert';
  /** How difficulty changes across the 5 questions in a generated set */
  readonly progressionCurve: ProgressionCurve;
  /** Whether this is a Bloom Climax mission (setIndex 5 — readiness probe) */
  readonly isClimaxSet: boolean;
}

// ── Mission Spec (top-level) ─────────────────────────────────────────────────

/**
 * Complete mission specification.
 *
 * A Mission is the authoring unit for content:
 *   - Teachers create missions via dashboard
 *   - AI generates missions from templates
 *   - System ships pre-authored missions
 *
 * Each Mission produces exactly 1 QuestionSetDefinition (5 questions).
 */
export interface MissionSpec {
  /** Unique mission ID */
  readonly id: string;
  /** Module this mission targets */
  readonly moduleId: string;
  /** Narrative wrapper */
  readonly story: MissionStory;
  /** Pedagogical guardrails */
  readonly constraints: MissionConstraints;
  /** Sub-skill targeting */
  readonly skillMapping: MissionSkillMapping;
  /** Difficulty config */
  readonly difficulty: MissionDifficultyConfig;
  /** Who created this mission */
  readonly source: MissionSource;
  /** Profile ID of creator (for teacher/parent missions) */
  readonly createdBy?: string;
  /** Epoch ms creation timestamp */
  readonly createdAt: number;
  /** Set index to slot this into (0–5, where 5 = Bloom Climax) */
  readonly targetSetIndex: number;
}

// ── Validation Result ────────────────────────────────────────────────────────

export interface ValidationError {
  readonly field: string;
  readonly message: string;
  readonly severity: 'error' | 'warning';
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly ValidationError[];
  readonly warnings: readonly ValidationError[];
}

// ── Generation Result ────────────────────────────────────────────────────────

export interface MissionGenerationResult {
  /** Whether generation succeeded */
  readonly success: boolean;
  /** The generated QuestionSetDefinition (null if failed) */
  readonly questionSet: import('../question-set/types').QuestionSetDefinition | null;
  /** Selected question IDs */
  readonly selectedQuestionIds: readonly string[];
  /** Validation result of the generated set */
  readonly validation: ValidationResult;
  /** Reasons if generation failed/degraded */
  readonly notes: readonly string[];
}

// ── Content Generator Port (for AI-generated questions) ──────────────────────

/**
 * Port for AI/procedural content generation.
 * Implemented by AI service adapters (not in this package).
 *
 * @future AI generation integration
 */
export interface IContentGenerator {
  /**
   * Generate questions matching the mission spec.
   * Returns raw question data to be validated and assembled into a set.
   */
  generateQuestions(
    mission: MissionSpec,
    count: number,
  ): Promise<readonly GeneratedQuestionDraft[]>;
}

export interface GeneratedQuestionDraft {
  readonly subSkillId: string;
  readonly competencyId: string;
  readonly bloomLevel: BloomLevel;
  readonly scenario: { title: string; description: string };
  readonly choices: readonly {
    action: string;
    qualityRank: number;
    consequence?: { immediate: string; longTermHint?: string };
  }[];
  readonly tags: readonly string[];
}

