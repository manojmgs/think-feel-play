// @languagebee-mode
/**
 * LanguageBee — Age → reflection modality resolver.
 *
 * OS-WIDE INVARIANT (instructions §16): how a child reflects is driven purely
 * by developmental stage. This mapping must be the SINGLE source of truth for
 * LanguageBee so the same child never gets two different treatments across
 * games. (The repo previously had drift: logic-detectives mapped age 5 → '3-5'
 * while clock-master mapped age 5 → '6-7'. We avoid that here.)
 */
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import type { ReflectionMode } from './types';

const MODE_BY_AGE_BAND: Record<AgeBand, ReflectionMode> = {
  '3-5': 'confidence',
  '6-7': 'know-guess',
  '8-10': 'strategy',
  '11-13': 'text',
  '14-18': 'text',
};

/** Resolve the reflection modality for an age band. Defaults to 'strategy'. */
export function resolveReflectionMode(ageBand: AgeBand): ReflectionMode {
  return MODE_BY_AGE_BAND[ageBand] ?? 'strategy';
}

/**
 * Young children (3-7) must always hear the reflection prompt; older children
 * get tap-to-hear. Mirrors the module TTS-by-age rule (instructions §18).
 */
export function shouldAutoPlayReflectionTts(ageBand: AgeBand): boolean {
  return ageBand === '3-5' || ageBand === '6-7';
}
