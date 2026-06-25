/**
 * Module Age-Band Helpers — shared by all game modules.
 *
 * SRP: pure age → band mapping. No I/O. No React.
 * DRY: replaces per-module copies of getAgeBand().
 * KISS: single function with early returns.
 *
 * @module @pequemente/pedagogy/ageBand
 */

/**
 * Canonical 5 module age bands (mirror of `@pequemente/shared` AgeGroup).
 * Declared locally to avoid cross-package dependency on shared at the type level.
 */
export type AgeBand = '3-5' | '6-7' | '8-10' | '11-13' | '14-18';

/** Canonical 5 module age bands. */
export const MODULE_AGE_BANDS: readonly AgeBand[] = [
  '3-5',
  '6-7',
  '8-10',
  '11-13',
  '14-18',
] as const;

/**
 * Map a player's age (years) to the canonical module age band.
 * Boundary rule: returns the LOWER band on overlap (3,5,8,11,14 are inclusive).
 *
 * @example getAgeBandForAge(7) === '6-7'
 * @example getAgeBandForAge(8) === '8-10'
 */
export function getAgeBandForAge(playerAge: number): AgeBand {
  const age = Math.floor(playerAge);
  if (age >= 14) return '14-18';
  if (age >= 11) return '11-13';
  if (age >= 8)  return '8-10';
  if (age >= 6)  return '6-7';
  return '3-5';
}

/**
 * All age bands at or above the given band (inclusive).
 * Useful for "this sub-skill becomes eligible from band X".
 */
export function eligibleBandsFromMinAge(minAge: number): AgeBand[] {
  return MODULE_AGE_BANDS.filter((band) => bandMaxAge(band) >= minAge);
}

/** Min age represented by an age band (e.g. '6-7' → 6). */
export function bandMinAge(band: AgeBand): number {
  return Number(band.split('-')[0]);
}

/** Max age represented by an age band (e.g. '6-7' → 7). */
export function bandMaxAge(band: AgeBand): number {
  return Number(band.split('-')[1]);
}

