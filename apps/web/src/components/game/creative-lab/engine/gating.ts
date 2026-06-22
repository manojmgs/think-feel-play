/**
 * Creative Lab — Module Gating (MODULE_BIBLE §4.2).
 *
 * Built via the shared `buildModuleGating` factory (DRY).
 * Source-of-truth for sub-skill ages comes from doc/skill-taxonomy.master.json.
 *
 * @module creative-lab/engine/gating
 */

import { buildModuleGating, COVERAGE_MIN_PER_BAND } from '@pequemente/pedagogy';
export { COVERAGE_MIN_PER_BAND };
import type { CreativeLevel } from '../types/core';

/**
 * Internal level map for Creative Lab:
 *   Level 0 (3+)  — divergent, questioning
 *   Level 1 (5+)  — combination, narrative
 *   Level 2 (7+)  — reframing, aesthetic
 */
export const creativeLabGating = buildModuleGating<CreativeLevel>({
  levelMinAge: {
    0: 3,
    1: 5,
    2: 7,
  },
  subSkillMinAge: {
    CREATE_DIVERGENT:    3,
    CREATE_QUESTIONING:  4,
    CREATE_COMBINATION:  5,
    CREATE_NARRATIVE:    4,
    CREATE_REFRAMING:    6,
    CREATE_AESTHETIC:    7,
  },
});

// MODULE_BIBLE §4.2 — required exports
export const LEVEL_MIN_AGE = creativeLabGating.LEVEL_MIN_AGE;
export const SUBSKILL_MIN_AGE = creativeLabGating.SUBSKILL_MIN_AGE;
export const SUBSKILL_COVERAGE_REQUIREMENT = creativeLabGating.SUBSKILL_COVERAGE_REQUIREMENT;
export const isLevelAllowed = creativeLabGating.isLevelAllowed;
export const isSubSkillAllowed = creativeLabGating.isSubSkillAllowed;

