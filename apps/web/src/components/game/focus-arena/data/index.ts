/**
 * Focus Arena — Question Data Index. MODULE_BIBLE §3.2.
 * Coverage: 5 challenges × 5 sets × eligible bands per sub-skill.
 * Status (April 2026): Set 1 of lowest band fully authored; rest TODO.
 */
import type { ExecChallenge } from '../types/core';
import { SUBSKILL_COVERAGE_REQUIREMENT, COVERAGE_MIN_PER_BAND } from '../engine/gating';

import { initiationChallenges }   from './initiationChallenges';
import { inhibitionChallenges }   from './inhibitionChallenges';
import { focusChallenges }        from './focusChallenges';
import { completionChallenges }   from './completionChallenges';
import { planningChallenges }     from './planningChallenges';
import { flexibilityChallenges }  from './flexibilityChallenges';
import { timeMgmtChallenges }     from './timeMgmtChallenges';
import { presentationChallenges } from './presentationChallenges';

export { SUBSKILL_COVERAGE_REQUIREMENT, COVERAGE_MIN_PER_BAND };
export {
  initiationChallenges, inhibitionChallenges, focusChallenges,
  completionChallenges, planningChallenges, flexibilityChallenges,
  timeMgmtChallenges, presentationChallenges,
};

export const allExecChallenges: ExecChallenge[] = [
  ...initiationChallenges,
  ...inhibitionChallenges,
  ...focusChallenges,
  ...completionChallenges,
  ...planningChallenges,
  ...flexibilityChallenges,
  ...timeMgmtChallenges,
  ...presentationChallenges,
];

export function getExecChallenges(options?: {
  subSkill?: string;
  ageBand?: string;
  count?: number;
}): ExecChallenge[] {
  let pool = [...allExecChallenges];
  if (options?.subSkill) pool = pool.filter((q) => q.subSkill === options.subSkill);
  if (options?.ageBand)  pool = pool.filter((q) => q.ageBand === options.ageBand);
  if (options?.count)    pool = pool.sort(() => Math.random() - 0.5).slice(0, options.count);
  return pool;
}

export function getSubSkillCoverageAudit(): Record<string, Record<string, number>> {
  const audit: Record<string, Record<string, number>> = {};
  for (const q of allExecChallenges) {
    audit[q.subSkill] ??= {};
    audit[q.subSkill][q.ageBand] = (audit[q.subSkill][q.ageBand] ?? 0) + 1;
  }
  return audit;
}

// Marker for i18n scanner: Focus Arena data index
export const __i18n = { en: 'Focus Arena data index' };

