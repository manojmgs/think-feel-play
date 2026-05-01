/**
 * Think-Feel Question Dimensions
 *
 * Session-sequencing metadata added to every EQ question.
 * These types are module-local — they do NOT replace anything in
 * @pequemente/pedagogy or @pequemente/shared.
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §3 (question schema)
 * @see doc/PEDAGOGY_REFERENCE.md
 * @module think-feel
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

/** Convenience re-export — AgeBand string union (string literals, never enums). */
export type AgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

/** Social context of the scenario. 'online' is gated to ages 8+ only. */
export type QuestionContext =
  | 'playground' | 'classroom' | 'home' | 'new-place' | 'online';

/** Whose perspective the child takes in the scenario. */
export type Perspective =
  | 'actor' | 'observer' | 'recipient' | 'bystander';

/**
 * Social distance of the other person.
 * 'self' MUST NOT be served to ages '3-5' (AGE_COGNITIVE_PROFILES constraint).
 */
export type EmotionalProximity =
  | 'stranger' | 'friend' | 'family' | 'self';

/**
 * Emotional load required to engage.
 * 3 = HIGH. Never serve HIGH when childRegulationScore < 3.
 */
export type RegulationRequired = 1 | 2 | 3;

/**
 * Question pool source. EQ and LOGICAL are fully separate pools.
 * 'mindfulness' questions appear in Slot 1 only.
 */
export type QuestionTrack = 'EQ' | 'LOGICAL' | 'mindfulness';

/** Quality rank of a choice. 0 = most empathic / helpful, 3 = least. */
export type QualityRank = 0 | 1 | 2 | 3;

/**
 * Full EQ question schema with session-sequencing dimensions.
 * Extends the base EQ scenario type with rotation metadata.
 */
export interface EQQuestionDimensions {
  /** Globally unique across ALL modules */
  readonly id: string;
  /** Canonical EQ_* sub-skill ID — see doc/skill-taxonomy.master.json */
  readonly subSkill: string;
  /** Target age band */
  readonly ageBand: AgeBand;
  /** SESSION: context rotation — never repeat back-to-back */
  readonly context: QuestionContext;
  /** SESSION: perspective rotation — all 4 in a 6-Q session */
  readonly perspective: Perspective;
  /** SESSION: proximity progression — 'self' blocked for '3-5' */
  readonly emotionalProximity: EmotionalProximity;
  /** GATE: never serve 3 when childRegulationScore < 3 */
  readonly regulationRequired: RegulationRequired;
  /** POOL: which pool this belongs to */
  readonly track: QuestionTrack;
  /** Localised scenario text — en + hi + es + fr + ar + de supported */
  readonly scenario: { readonly text: LocalizedString };
  /** Choices — qualityRank 0 = most empathic, 3 = least */
  readonly choices: ReadonlyArray<{
    readonly id: string;
    readonly action: LocalizedString;
    readonly qualityRank: QualityRank;
    readonly outcome: { readonly text: LocalizedString };
  }>;
}

/** Canonical list of EQ sub-skills. All start at minAge = 3. */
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

export type EQSubSkillId = typeof EQ_SUB_SKILLS[number];

