// @languagebee-mode
/**
 * LanguageBee — CEFR progression domain (SINGLE SOURCE OF TRUTH).
 *
 * Owns the canonical CEFR ordering, per-level metadata, and age-independent
 * access / placement / promotion policy. Pure data + pure functions — no React,
 * DOM, IO, Date, or Math.random — so it is deterministic and unit-testable.
 *
 * This used to live inside `types/languageBeeLanguage.ts`. It was extracted so
 * the types module holds only contracts and the BEHAVIOUR (ordering + gating
 * policy) lives in its own bounded context that engines depend on. The types
 * module re-exports everything here for backward compatibility.
 *
 * Four CEFR concepts are kept deliberately distinct:
 *   - available  : content exists for the level (see TARGET_LANGUAGES)
 *   - accessible : the age/cognitive gate permits it (this module)
 *   - unlocked   : the learner earned it or placement granted it (progress state)
 *   - current    : the learner's active level (progress state)
 */
import type { CEFRLevel } from '@pequemente/shared/types/languagebee';

// ── Canonical CEFR ordering ──────────────────────────────────────────────────

/**
 * THE canonical CEFR ordering, low → high. Every consumer (adaptive promotion,
 * placement, grammar selection, world registry) MUST derive ordering from this
 * array or the helpers below — never re-declare a local CEFR array. Adding a new
 * level (or reordering) is a one-line change here that propagates everywhere.
 */
export const CEFR_LEVELS_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** Preferred alias for the canonical order (same reference — NOT a duplicate). */
export const CEFR_ORDER: readonly CEFRLevel[] = CEFR_LEVELS_ORDER;

/** Next level up, or null at the C2 ceiling. */
export function getNextCEFRLevel(level: CEFRLevel): CEFRLevel | null {
  const idx = CEFR_LEVELS_ORDER.indexOf(level);
  return idx >= 0 ? CEFR_LEVELS_ORDER[idx + 1] ?? null : null;
}

/** Next level down, or null at the A1 floor. */
export function getPreviousCEFRLevel(level: CEFRLevel): CEFRLevel | null {
  const idx = CEFR_LEVELS_ORDER.indexOf(level);
  return idx > 0 ? CEFR_LEVELS_ORDER[idx - 1] ?? null : null;
}

/** -1 if a < b, 0 if equal, 1 if a > b (by canonical CEFR rank). */
export function compareCEFRLevels(a: CEFRLevel, b: CEFRLevel): number {
  return Math.sign(CEFR_LEVELS_ORDER.indexOf(a) - CEFR_LEVELS_ORDER.indexOf(b));
}

/** True when `a` is at or below `b` in the canonical order. */
export function isCEFRAtOrBelow(a: CEFRLevel, b: CEFRLevel): boolean {
  return CEFR_LEVELS_ORDER.indexOf(a) <= CEFR_LEVELS_ORDER.indexOf(b);
}

// ── CEFR level metadata ───────────────────────────────────────────────────────

export interface CEFRLevelMeta {
  readonly level: CEFRLevel;
  /** Short human-readable label */
  readonly label: string;
  /** Topic cluster description shown in UI */
  readonly description: string;
  /** Advisory age bands where this level may be a realistic starting point */
  readonly typicalAgeBands: string[];
  /** Words to master before level-up is unlocked */
  readonly wordsToMaster: number;
  /** Minimum accuracy % across last N sessions to trigger level-up */
  readonly accuracyThreshold: number;
  /** How many consecutive sessions must pass threshold */
  readonly consecutiveSessions: number;
  /** Tailwind colour class for CEFR badge */
  readonly colorClass: string;
}

export const CEFR_LEVEL_META: Record<CEFRLevel, CEFRLevelMeta> = {
  A1: {
    level: 'A1',
    label: 'Starter',
    description: 'Colours, numbers, animals, family, greetings',
    typicalAgeBands: ['3-5', '6-7'],
    wordsToMaster: 30,
    accuracyThreshold: 75,
    consecutiveSessions: 3,
    colorClass: 'level-a1',
  },
  A2: {
    level: 'A2',
    label: 'Elementary',
    description: 'Routines, food, school, feelings, simple sentences',
    typicalAgeBands: ['6-7', '8-10'],
    wordsToMaster: 50,
    accuracyThreshold: 75,
    consecutiveSessions: 3,
    colorClass: 'level-a2',
  },
  B1: {
    level: 'B1',
    label: 'Intermediate',
    description: 'Opinions, comparisons, tenses, narrating events',
    typicalAgeBands: ['8-10', '11-13'],
    wordsToMaster: 80,
    accuracyThreshold: 80,
    consecutiveSessions: 3,
    colorClass: 'level-b1',
  },
  B2: {
    level: 'B2',
    label: 'Upper Intermediate',
    description: 'Abstract ideas, idioms, nuanced emotion, argument',
    typicalAgeBands: ['11-13', '14-18'],
    wordsToMaster: 100,
    accuracyThreshold: 80,
    consecutiveSessions: 4,
    colorClass: 'level-b2',
  },
  C1: {
    level: 'C1',
    label: 'Advanced',
    description: 'Near-native fluency, register, advanced writing',
    typicalAgeBands: ['14-18'],
    wordsToMaster: 120,
    accuracyThreshold: 85,
    consecutiveSessions: 4,
    colorClass: 'level-c1',
  },
  C2: {
    level: 'C2',
    label: 'Mastery',
    description: 'Full mastery, subtle nuance, sophisticated expression',
    typicalAgeBands: ['14-18'],
    wordsToMaster: 150,
    accuracyThreshold: 85,
    consecutiveSessions: 4,
    colorClass: 'level-c2',
  },
};

// ── CEFR access / placement / promotion compatibility policy ────────────────

/**
 * @deprecated Compatibility map only. Every age band can access every CEFR
 * level; this map must not be used as an age eligibility gate.
 */
export const AGE_BAND_CEFR_ACCESS: Record<string, CEFRLevel[]> = {
  '3-5': [...CEFR_LEVELS_ORDER],
  '6-7': [...CEFR_LEVELS_ORDER],
  '8-10': [...CEFR_LEVELS_ORDER],
  '11-13': [...CEFR_LEVELS_ORDER],
  '14-18': [...CEFR_LEVELS_ORDER],
};

/**
 * @deprecated Compatibility map only. Direct placement remains capped at C1
 * for every age band so C2 is reached through the existing promotion evidence.
 */
export const AGE_BAND_PLACEMENT_MAX: Record<string, CEFRLevel> = {
  '3-5':   'C1',
  '6-7':   'C1',
  '8-10':  'C1',
  '11-13': 'C1',
  '14-18': 'C1',
};

/** All CEFR levels, independent of age band, low → high. */
export function getAccessibleCEFRLevels(_ageBand: string): CEFRLevel[] {
  return [...CEFR_LEVELS_ORDER];
}

/** Compatibility helper: CEFR access is independent of age. */
export function canAccessCEFRLevel(_ageBand: string, _level: CEFRLevel): boolean {
  return true;
}

/** Highest level allowed by the existing evidence-light placement check. */
export function getPlacementMaxCEFRLevel(_ageBand: string): CEFRLevel {
  return 'C1';
}

/**
 * Highest level reachable through the existing evidence-based progression.
 */
export function getPromotionMaxCEFRLevel(_ageBand: string): CEFRLevel {
  return 'C2';
}

/** Default CEFR level when a child first picks a new language */
export const DEFAULT_CEFR_BY_AGE_BAND: Record<string, CEFRLevel> = {
  '3-5':   'A1',
  '6-7':   'A1',
  '8-10':  'A1',
  '11-13': 'A1',
  '14-18': 'A1',
};

/** @deprecated Compatibility helper: CEFR levels are not age-gated. */
export function isLevelAllowedForAge(_level: CEFRLevel, _ageBand: string): boolean {
  return true;
}
