/**
 * Bloom Gating Service
 *
 * Enforces the hard age-gate rules on Bloom's Taxonomy levels.
 * NEVER serve CREATE to anyone under 14.
 * Call isBloomAllowedForAge() before serving ANY question.
 *
 * Sprint K1 — Task 1
 */

export const BLOOM_ORDER = [
  'REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE',
] as const;

export type BloomLevel = typeof BLOOM_ORDER[number];

const BLOOM_ELIGIBLE_BY_AGE: Record<string, BloomLevel[]> = {
  '3-5':   ['REMEMBER', 'UNDERSTAND'],
  '6-7':   ['REMEMBER', 'UNDERSTAND', 'APPLY'],
  '8-10':  ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'],
  '11-13': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'],
  '14-18': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'],
};

/**
 * Returns true only if the given Bloom level is eligible for the given age band.
 * This is the primary gate — call it before serving any question.
 */
export function isBloomAllowedForAge(level: BloomLevel, ageBand: string): boolean {
  return BLOOM_ELIGIBLE_BY_AGE[ageBand]?.includes(level) ?? false;
}

/**
 * Returns the lowest eligible Bloom level for any age band.
 * Always REMEMBER — every band can access it.
 */
export function getLowestEligibleBloom(_ageBand: string): BloomLevel {
  return 'REMEMBER'; // always eligible for all bands
}

/**
 * Returns the complete list of eligible Bloom levels for the given age band.
 * Defaults to ['REMEMBER'] for unknown bands.
 */
export function getEligibleBlooms(ageBand: string): BloomLevel[] {
  return BLOOM_ELIGIBLE_BY_AGE[ageBand] ?? ['REMEMBER'];
}

/**
 * Returns the highest eligible Bloom level for the given age band.
 */
export function getHighestEligibleBloom(ageBand: string): BloomLevel {
  const eligible = getEligibleBlooms(ageBand);
  return eligible[eligible.length - 1] ?? 'REMEMBER';
}

