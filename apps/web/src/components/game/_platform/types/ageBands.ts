import { AGE_BAND_ORDER, getAgeBandFromAge } from '@pequemente/config/ageBands';
import type { AgeBand } from '@pequemente/config/ageBands';

export type AgeGroup = AgeBand;

/** Pure function — maps numeric age to the canonical age band. */
export function resolveAgeGroup(age: number): AgeGroup {
  return getAgeBandFromAge(age);
}

/** All valid age groups — useful for iteration and validation. */
export const ALL_AGE_GROUPS: readonly AgeGroup[] = AGE_BAND_ORDER;

