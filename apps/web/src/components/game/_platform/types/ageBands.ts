/**
 * Shared age-band types used across the entire platform.
 *
 * Per ARCHITECT.md §8 — these are the only valid age groups.
 */
export type AgeGroup = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

const AGE_BOUNDARIES: readonly number[] = [5, 8, 11, 14] as const;
const AGE_GROUPS: readonly AgeGroup[] = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;

/** Pure function — maps numeric age to the canonical age band. */
export function resolveAgeGroup(age: number): AgeGroup {
  if (age < AGE_BOUNDARIES[0]) return AGE_GROUPS[0];
  if (age < AGE_BOUNDARIES[1]) return AGE_GROUPS[1];
  if (age < AGE_BOUNDARIES[2]) return AGE_GROUPS[2];
  if (age < AGE_BOUNDARIES[3]) return AGE_GROUPS[3];
  return AGE_GROUPS[4];
}

/** All valid age groups — useful for iteration and validation. */
export const ALL_AGE_GROUPS: readonly AgeGroup[] = AGE_GROUPS;

