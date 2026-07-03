/**
 * Ariel Palace — pure engine.
 *
 * Placement is a partial-order dependency graph: a part may be placed only
 * when every part it `requires` is already placed. Sibling order is free, so
 * the child makes real choices while physics is gently enforced. Failure is
 * always safe and reversible (a piece simply waits) — mistakes are data.
 *
 * No React, no browser APIs.
 */

import { PALACE_PARTS, PalacePart, PalacePartId, PalaceStrictness } from './palacePlan';

/** Age bands relevant to the scaffolding-speed dial (Dial 2). */
export type PalaceAgeBand = '3-5' | '6-7' | '8-10' | '11-13' | '14-17';

/** All parts belonging to a chapter, in build order. */
export function getPartsForLevel(level: number): PalacePart[] {
  return PALACE_PARTS.filter((p) => p.level === level).sort((a, b) => a.order - b.order);
}

/** True when every prerequisite of `part` is already placed. */
export function arePrerequisitesMet(part: PalacePart, placedIds: readonly PalacePartId[]): boolean {
  return part.requires.every((req) => placedIds.includes(req));
}

/** Parts in this chapter that are not yet placed but whose prerequisites are met. */
export function getPlaceableParts(level: number, placedIds: readonly PalacePartId[]): PalacePart[] {
  return getPartsForLevel(level).filter(
    (p) => !placedIds.includes(p.id) && arePrerequisitesMet(p, placedIds),
  );
}

/** The next suggested part for this chapter (lowest order among placeable). */
export function getNextPart(level: number, placedIds: readonly PalacePartId[]): PalacePart | null {
  const placeable = getPlaceableParts(level, placedIds);
  return placeable.length > 0 ? placeable[0] : null;
}

/** True when every part in the chapter has been placed. */
export function isLevelComplete(level: number, placedIds: readonly PalacePartId[]): boolean {
  const parts = getPartsForLevel(level);
  return parts.length > 0 && parts.every((p) => placedIds.includes(p.id));
}

export type PlacementResult =
  | { valid: true }
  | { valid: false; reason: 'already-placed' | 'missing_required'; missing: PalacePartId[] };

/** Evaluate whether a part can be placed given what is already built. */
export function evaluatePlacement(
  partId: PalacePartId,
  placedIds: readonly PalacePartId[],
): PlacementResult {
  if (placedIds.includes(partId)) {
    return { valid: false, reason: 'already-placed', missing: [] };
  }
  const part = PALACE_PARTS.find((p) => p.id === partId);
  if (!part) return { valid: false, reason: 'missing_required', missing: [] };
  const missing = part.requires.filter((req) => !placedIds.includes(req));
  return missing.length === 0 ? { valid: true } : { valid: false, reason: 'missing_required', missing };
}

// ---------------------------------------------------------------------------
// Adaptive scaffolding — two dials + help ladder.
// ---------------------------------------------------------------------------

/**
 * Help tier surfaced after a mistake.
 * - none:        no help yet (productive struggle)
 * - cause-effect: shame-free "why not" line
 * - highlight:   dim impossible pieces / highlight the missing prerequisite
 * - glow:        gently glow the correct next piece
 * - assist:      calm "let's build this one together" (child still taps to place)
 */
export type HelpTier = 'none' | 'cause-effect' | 'highlight' | 'glow' | 'assist';

/**
 * Dial 2 — how quickly scaffolding appears, by age.
 * Younger children get help almost immediately; older children get room to
 * struggle productively before help arrives.
 */
export function getHelpSpeed(age: PalaceAgeBand): { causeEffect: number; highlight: number; glow: number } {
  switch (age) {
    case '3-5':
      return { causeEffect: 1, highlight: 1, glow: 2 };
    case '6-7':
      return { causeEffect: 1, highlight: 2, glow: 3 };
    case '8-10':
      return { causeEffect: 1, highlight: 3, glow: 4 };
    default:
      return { causeEffect: 2, highlight: 3, glow: 4 };
  }
}

/**
 * Resolve the help tier for the current piece given how many times the child
 * has missed on it, their age, and the chapter's strictness (Dial 1).
 *
 * `rageOrFreeze` short-circuits to a calm co-build assist regardless of tier,
 * reusing the platform's Engagement Intelligence signal.
 */
export function getHelpTier(params: {
  missCount: number;
  age: PalaceAgeBand;
  strictness: PalaceStrictness;
  rageOrFreeze?: boolean;
}): HelpTier {
  const { missCount, age, strictness, rageOrFreeze } = params;
  if (rageOrFreeze) return 'assist';
  if (missCount <= 0) return 'none';

  // The freest chapters never fail, so help is unnecessary.
  if (strictness === 'free') return 'none';

  const speed = getHelpSpeed(age);
  // Firmer chapters delay help by one step to protect productive struggle.
  const delay = strictness === 'firm' ? 1 : 0;

  if (missCount >= speed.glow + delay) return 'glow';
  if (missCount >= speed.highlight + delay) return 'highlight';
  if (missCount >= speed.causeEffect) return 'cause-effect';
  return 'none';
}

/** Ordered list of chapter numbers present in the plan. */
export function getLevelNumbers(): number[] {
  return [...new Set(PALACE_PARTS.map((p) => p.level))].sort((a, b) => a - b);
}
