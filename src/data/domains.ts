// Compatibility re-export
//
// This file exists to avoid breaking older imports (`@/data/domains`).
// Canonical domain definitions live in `@/constants/domains`.
//
// TODO (cleanup): migrate all imports to `@/constants/domains` and remove this file.

export {
  DOMAINS,
  MULTIPLIER_ROUNDING,
  applyMultiplierRounding,
  type DomainKey,
} from '@/constants/domains';

/**
 * Back-compat helper used in older tests/doc examples.
 * Canonical rounding policy: floor.
 */
export function applyDomainMultiplier(base: number, domainMultiplier: number): number {
  return Math.floor(base * domainMultiplier);
}
