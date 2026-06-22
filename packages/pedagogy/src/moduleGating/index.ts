/**
 * Module Gating Factory — DRY helper for module-level gating (MODULE_BIBLE §4.2).
 *
 * Every module must export:
 *   - LEVEL_MIN_AGE: Record<level, age>
 *   - SUBSKILL_MIN_AGE: Record<subSkill, age>
 *   - SUBSKILL_COVERAGE_REQUIREMENT: Record<subSkill, ageBand[]>
 *   - isLevelAllowed(level, playerAge)
 *   - isSubSkillAllowed(subSkill, playerAge)
 *
 * This factory builds the boilerplate from a single source-of-truth map.
 *
 * @module @pequemente/pedagogy/moduleGating
 */

import type { AgeBand } from '../ageBand';
import { eligibleBandsFromMinAge } from '../ageBand';

/** Minimum questions per sub-skill per age band — Golden Rule. */
export const COVERAGE_MIN_PER_BAND = 5 as const;

export interface ModuleGatingConfig<L extends number = number> {
  /** Per-level minimum age — module-internal level concept. */
  levelMinAge: Record<L, number>;
  /** Per-sub-skill minimum age — drives content gating + coverage requirement. */
  subSkillMinAge: Record<string, number>;
}

export interface ModuleGating<L extends number = number> {
  readonly LEVEL_MIN_AGE: Record<L, number>;
  readonly SUBSKILL_MIN_AGE: Record<string, number>;
  readonly SUBSKILL_COVERAGE_REQUIREMENT: Record<string, AgeBand[]>;
  isLevelAllowed(level: L, playerAge: number): boolean;
  isSubSkillAllowed(subSkillId: string, playerAge: number): boolean;
}

/**
 * Build the standard MODULE_BIBLE §4.2 gating exports from a single config.
 * Pure function. No I/O.
 *
 * @example
 * export const gating = buildModuleGating({
 *   levelMinAge: { 0: 3, 1: 6, 2: 11 },
 *   subSkillMinAge: { CREATE_DIVERGENT: 3, CREATE_REFRAMING: 6 },
 * });
 */
export function buildModuleGating<L extends number = number>(
  config: ModuleGatingConfig<L>,
): ModuleGating<L> {
  const SUBSKILL_COVERAGE_REQUIREMENT: Record<string, AgeBand[]> = {};
  for (const [subSkillId, minAge] of Object.entries(config.subSkillMinAge)) {
    SUBSKILL_COVERAGE_REQUIREMENT[subSkillId] = eligibleBandsFromMinAge(minAge);
  }

  return {
    LEVEL_MIN_AGE: config.levelMinAge,
    SUBSKILL_MIN_AGE: config.subSkillMinAge,
    SUBSKILL_COVERAGE_REQUIREMENT,
    isLevelAllowed: (level, playerAge) => Math.floor(playerAge) >= config.levelMinAge[level],
    isSubSkillAllowed: (subSkillId, playerAge) => {
      const minAge = config.subSkillMinAge[subSkillId];
      return minAge !== undefined && Math.floor(playerAge) >= minAge;
    },
  };
}

