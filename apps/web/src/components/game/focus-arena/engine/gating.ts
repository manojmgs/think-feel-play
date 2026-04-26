/**
 * Focus Arena — Module Gating (MODULE_BIBLE §4.2).
 * Built via shared `buildModuleGating` factory (DRY).
 */
import { buildModuleGating, COVERAGE_MIN_PER_BAND } from '@pequemente/pedagogy';
export { COVERAGE_MIN_PER_BAND };
import type { ExecLevel } from '../types/core';

/**
 * Internal level map:
 *   Level 0 (4+)  — initiation, inhibition
 *   Level 1 (5+)  — focus, completion
 *   Level 2 (6+)  — planning, flexibility
 *   (Time mgmt and presentation start at age 8 via SUBSKILL_MIN_AGE.)
 */
export const focusArenaGating = buildModuleGating<ExecLevel>({
  levelMinAge: { 0: 4, 1: 5, 2: 6 },
  subSkillMinAge: {
    EXEC_INITIATION:   4,
    EXEC_INHIBITION:   4,
    EXEC_FOCUS:        5,
    EXEC_COMPLETION:   5,
    EXEC_PLANNING:     6,
    EXEC_FLEXIBILITY:  6,
    EXEC_TIME_MGMT:    8,
    EXEC_PRESENTATION: 8,
  },
});

export const LEVEL_MIN_AGE = focusArenaGating.LEVEL_MIN_AGE;
export const SUBSKILL_MIN_AGE = focusArenaGating.SUBSKILL_MIN_AGE;
export const SUBSKILL_COVERAGE_REQUIREMENT = focusArenaGating.SUBSKILL_COVERAGE_REQUIREMENT;
export const isLevelAllowed = focusArenaGating.isLevelAllowed;
export const isSubSkillAllowed = focusArenaGating.isSubSkillAllowed;

