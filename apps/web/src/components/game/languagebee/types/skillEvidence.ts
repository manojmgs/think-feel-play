// @languagebee-mode
/**
 * LanguageBee — per-skill CEFR evidence model (decisions D3/D4/D9/D12).
 *
 * The level profile tracks EIGHT skills (CEFR Companion Volume 2020 modes).
 * Vocabulary, grammar, pronunciation and register are supporting signals inside
 * tasks — never levels of their own.
 *
 * Evidence records are the raw, append-only facts the evidence engine turns into
 * per-skill states. They carry no free child text (data minimisation).
 */
import type { AgeBand, CEFRLevel, QuestionResult } from '@pequemente/shared/types/languagebee';
import type { BloomLevel } from '@pequemente/shared/types/bloom';

// ── Skills ───────────────────────────────────────────────────────────────────

/** The eight tracked skills, in display order. */
export const LANGUAGE_SKILLS = [
  'listening',
  'reading',
  'spokenProduction',
  'writtenProduction',
  'spokenInteraction',
  'writtenInteraction',
  'mediatingTexts',
  'mediatingCommunication',
] as const;

export type LanguageSkill = typeof LANGUAGE_SKILLS[number];

/** CEFR mode of communication a skill belongs to. */
export type SkillMode = 'reception' | 'production' | 'interaction' | 'mediation';

export const SKILL_MODE: Readonly<Record<LanguageSkill, SkillMode>> = {
  listening: 'reception',
  reading: 'reception',
  spokenProduction: 'production',
  writtenProduction: 'production',
  spokenInteraction: 'interaction',
  writtenInteraction: 'interaction',
  mediatingTexts: 'mediation',
  mediatingCommunication: 'mediation',
};

export function isLanguageSkill(value: unknown): value is LanguageSkill {
  return typeof value === 'string' && (LANGUAGE_SKILLS as readonly string[]).includes(value);
}

// ── Skill state ──────────────────────────────────────────────────────────────

/** Progress state of one skill at one level. Never shown to children as a code. */
export type SkillLevelStatus = 'exploring' | 'developing' | 'secure';

/**
 * Whether a skill can currently produce evidence for this learner.
 * Unavailable skills show "not yet" — never a low level.
 */
export type SkillAvailability =
  | 'available'
  /** e.g. reading/writing for pre-readers. */
  | 'notApplicableForAge'
  /** e.g. no on-device speech recognition, or no adult rater for open work. */
  | 'notYetAssessable';

// ── Tasks ────────────────────────────────────────────────────────────────────

/** How the child responds. `voice` requires on-device speech-to-text (D12). */
export type TaskResponseMode = 'tap' | 'text' | 'voice';

/** C1–C2 security requires at least one extended task (D4). */
export type TaskLength = 'standard' | 'extended';

/** Core, scorer-independent metadata every authored task carries. */
export interface TaskMeta {
  readonly id: string;
  /** Distinct content identity (text/topic/situation). Repeats of one contentId are one source. */
  readonly contentId: string;
  readonly skill: LanguageSkill;
  readonly level: CEFRLevel;
  readonly ageBands: readonly AgeBand[];
  readonly bloomLevel: BloomLevel;
  /** Reference to the can-do descriptor this task evidences. */
  readonly canDoId: string;
  readonly responseMode: TaskResponseMode;
  readonly length: TaskLength;
}

// ── Evidence ─────────────────────────────────────────────────────────────────

export type EvidenceQualityRank = QuestionResult['qualityRank'];

/** Who scored the attempt (D6-R). */
export type EvidenceScorer = 'rules' | 'meaningCheck' | 'adult';

/** Why the attempt happened. Placement attempts may count as day-1 evidence (D9). */
export type EvidencePurpose = 'practice' | 'placement' | 'retentionCheck';

/** One scored attempt at one task. Append-only; contains no free child text. */
export interface EvidenceRecord {
  readonly id: string;
  readonly profileId: string;
  /** Locale string at the module boundary (never a closed union). */
  readonly targetLanguage: string;
  readonly skill: LanguageSkill;
  readonly level: CEFRLevel;
  readonly taskId: string;
  readonly contentId: string;
  readonly sessionId: string;
  readonly purpose: EvidencePurpose;
  readonly qualityRank: EvidenceQualityRank;
  /** Any hint, word bank, or replayed prompt was used → practice only, never proof. */
  readonly assisted: boolean;
  readonly scorer: EvidenceScorer;
  /** Age band and Bloom level at attempt time (D2: CREATE under 8 is formative only). */
  readonly ageBand: AgeBand;
  readonly bloomLevel: BloomLevel;
  readonly taskLength: TaskLength;
  readonly occurredAtIso: string;
  /** Learner-local calendar day (YYYY-MM-DD) — the unit for the "different days" rule. */
  readonly localDay: string;
}
