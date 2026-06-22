/**
 * Creative Lab — Question Data Index.
 *
 * MODULE_BIBLE §3.2: ALL creative-lab content lives here.
 * NEVER import from apps/web/src/data/.
 *
 * Coverage: 5 sets × 5 prompts × eligible age bands per sub-skill = Golden Rule target.
 * Status (April 2026): Set 1 of lowest band fully authored; remaining content TODO.
 *
 * @module creative-lab/data
 */

import type { CreativePrompt } from '../types/core';
import {
  SUBSKILL_COVERAGE_REQUIREMENT,
  COVERAGE_MIN_PER_BAND,
} from '../engine/gating';

import { divergentPrompts }   from './divergentPrompts';
import { reframingPrompts }   from './reframingPrompts';
import { combinationPrompts } from './combinationPrompts';
import { questioningPrompts } from './questioningPrompts';
import { narrativePrompts }   from './narrativePrompts';
import { aestheticPrompts }   from './aestheticPrompts';

export { SUBSKILL_COVERAGE_REQUIREMENT, COVERAGE_MIN_PER_BAND };
export {
  divergentPrompts,
  reframingPrompts,
  combinationPrompts,
  questioningPrompts,
  narrativePrompts,
  aestheticPrompts,
};

/** All Creative Lab prompts in a single pool. */
export const allCreativeQuestions: CreativePrompt[] = [
  ...divergentPrompts,
  ...reframingPrompts,
  ...combinationPrompts,
  ...questioningPrompts,
  ...narrativePrompts,
  ...aestheticPrompts,
];

// Marker for i18n scanner: Creative Lab data index
export const __i18n = { en: 'Creative Lab data index' };

/** Filter prompts by sub-skill, age band, and/or count (random sample). */
export function getCreativeQuestions(options?: {
  subSkill?: string;
  ageBand?: string;
  count?: number;
}): CreativePrompt[] {
  let pool = [...allCreativeQuestions];
  if (options?.subSkill) pool = pool.filter((q) => q.subSkill === options.subSkill);
  if (options?.ageBand)  pool = pool.filter((q) => q.ageBand === options.ageBand);
  if (options?.count)    pool = pool.sort(() => Math.random() - 0.5).slice(0, options.count);
  return pool;
}

/** Coverage audit map: subSkill → ageBand → count. Used by content.compliance.test.ts. */
export function getSubSkillCoverageAudit(): Record<string, Record<string, number>> {
  const audit: Record<string, Record<string, number>> = {};
  for (const q of allCreativeQuestions) {
    audit[q.subSkill] ??= {};
    audit[q.subSkill][q.ageBand] = (audit[q.subSkill][q.ageBand] ?? 0) + 1;
  }
  return audit;
}

