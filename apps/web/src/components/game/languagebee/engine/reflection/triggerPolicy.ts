// @languagebee-mode
/**
 * LanguageBee — Reflection trigger policy (MODULE-OWNED).
 *
 * This is the concern that legitimately varies per module. LanguageBee uses
 * Option A: a calm END-OF-SESSION reflection, shown intermittently so it never
 * becomes a chore.
 *
 *  - Ages 3-7: reflect EVERY session. Metacognitive seeds need frequent, gentle
 *    repetition, and sessions are very short (3-4 questions).
 *  - Ages 8+: reflect every Nth session to avoid fatigue (sessions are longer
 *    and reflection is heavier — strategy choice / writing).
 *
 * Pure and deterministic — no storage, no React. Easy to swap for a
 * struggle-triggered policy later WITHOUT touching the UI or result contract.
 */
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import type { ReflectionTriggerInput } from './types';

/**
 * How often reflection fires, by age band.
 * 1 = every session; 2 = every other session; 3 = every 3rd session.
 */
export const REFLECTION_CADENCE: Record<AgeBand, number> = {
  '3-5': 1,
  '6-7': 1,
  '8-10': 2,
  '11-13': 3,
  '14-18': 3,
};

/**
 * Decide whether to open the reflection step after a completed session.
 *
 * `completedSessionCount` is 1-based and includes the session that just
 * finished, so session 1 always reflects and the cadence is stable thereafter.
 */
export function shouldReflect(input: ReflectionTriggerInput): boolean {
  const cadence = REFLECTION_CADENCE[input.ageBand] ?? 1;
  if (input.completedSessionCount <= 0) return false;
  const firstSessionOffset = input.ageBand === '8-10' ? 1 : 0;
  return (input.completedSessionCount - firstSessionOffset) % cadence === 0;
}
