/**
 * Bloom's Revised Taxonomy — vertical depth axis for every question.
 *
 * Source: Anderson & Krathwohl (2001).
 * Spec:   doc/BLOOM_TAXONOMY_LAYER.md (P0 binding).
 *
 * Every authored question declares a `bloomLevel` AND a `competencyId`.
 * The adaptive engine walks Bloom levels in order (low → high) within a
 * sub-skill, gated by the child's age band per `BLOOM_GATING_BY_AGE`.
 *
 * @module @pequemente/shared/types/bloom
 */
import type { AgeBand } from './question';

// ─── BLOOM LEVELS ─────────────────────────────────────────────────────────────

/** The 6 levels of Bloom's revised taxonomy, in pedagogical order (concrete → abstract). */
export const BLOOM_LEVELS = [
  'REMEMBER',
  'UNDERSTAND',
  'APPLY',
  'ANALYZE',
  'EVALUATE',
  'CREATE',
] as const;

/** Union of the 6 Bloom level identifiers. */
export type BloomLevel = typeof BLOOM_LEVELS[number];

/**
 * Canonical low→high ordering. Re-exported as an array for engines that need
 * to walk the ladder (e.g., `BloomProgressionStrategy`).
 */
export const BLOOM_ORDER: readonly BloomLevel[] = BLOOM_LEVELS;

/** Numeric rank (0-based) for a Bloom level. Useful for comparisons. */
export function bloomRank(level: BloomLevel): number {
  return BLOOM_ORDER.indexOf(level);
}

/** Returns true if `a` represents a strictly deeper cognitive demand than `b`. */
export function isDeeperThan(a: BloomLevel, b: BloomLevel): boolean {
  return bloomRank(a) > bloomRank(b);
}

// ─── AGE GATING ───────────────────────────────────────────────────────────────

/**
 * Age-band → list of Bloom levels permitted for that band.
 * Cumulative: each older band adds one new level.
 *
 * Aligned with `doc/AGE_COGNITIVE_PROFILES.md §7` and `doc/BLOOM_TAXONOMY_LAYER.md §4`.
 */
export const BLOOM_GATING_BY_AGE: Record<AgeBand, readonly BloomLevel[]> = {
  '3-5':   ['REMEMBER', 'UNDERSTAND'],
  '6-7':   ['REMEMBER', 'UNDERSTAND', 'APPLY'],
  '8-10':  ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'],
  '11-13': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'],
  '14-18': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'],
};

/**
 * Gate domain. `language` applies the documented language-module exception
 * (copilot-instructions §15): open CREATE is allowed at every age. All other
 * Bloom levels keep the standard cumulative age gate.
 */
export type BloomGateDomain = 'general' | 'language';

/** True if the given Bloom level is age-appropriate for the band in the domain. */
export function isBloomAllowedForAge(
  level: BloomLevel,
  ageBand: AgeBand,
  domain: BloomGateDomain = 'general',
): boolean {
  const allowed = BLOOM_GATING_BY_AGE[ageBand];
  if (!allowed) return false;
  if (domain === 'language' && level === 'CREATE') return true;
  return allowed.includes(level);
}

/** Lowest Bloom level allowed for an age band (always REMEMBER, exposed for symmetry). */
export function lowestBloomForAge(ageBand: AgeBand): BloomLevel {
  return BLOOM_GATING_BY_AGE[ageBand][0];
}

/** Highest Bloom level allowed for an age band. */
export function highestBloomForAge(ageBand: AgeBand): BloomLevel {
  const allowed = BLOOM_GATING_BY_AGE[ageBand];
  return allowed[allowed.length - 1];
}

// ─── COMPETENCY TYPES ─────────────────────────────────────────────────────────

/**
 * A competency is the named "movement" within a sub-skill (e.g., "Emotion
 * Recognition" within EQ_EMPATHY). It owns 1-2 Bloom levels.
 *
 * `id` MUST follow the format `<SUB_SKILL_ID>.<COMPETENCY_NAME_UPPER_SNAKE>`.
 */
export interface Competency {
  /** Dotted identifier: `EQ_EMPATHY.EMOTION_RECOGNITION`. */
  id: string;
  /** Human-readable name. */
  name: string;
  /** Bloom levels this competency trains (1-2 levels, ordered low → high). */
  bloomLevels: readonly BloomLevel[];
}

// ─── DEFAULT EXPORT ───────────────────────────────────────────────────────────

export default BLOOM_LEVELS;

