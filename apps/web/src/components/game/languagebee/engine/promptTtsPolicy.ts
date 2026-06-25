// @languagebee-mode
/**
 * LanguageBee — Age → prompt Text-to-Speech policy (instructions §18).
 *
 * SINGLE source of truth for how a question prompt is read aloud:
 *  - 3-5: auto-play immediately, block interaction until speech completes.
 *  - 5-7: auto-play after 3s, block interaction until speech completes.
 *  - 8+ : tap-to-hear only (no auto-play, no blocking).
 *
 * Pure function, no React/browser APIs.
 */
import type { AgeBand } from '@pequemente/shared/types/languagebee';

export interface PromptTtsConfig {
  /** Auto-play the prompt aloud when a new question appears. */
  autoPlay: boolean;
  /** Delay before auto-play begins (ms). */
  delayMs: number;
  /** Block choices until the prompt has been spoken (young ages only). */
  blocking: boolean;
}

const CONFIG_BY_AGE_BAND: Record<AgeBand, PromptTtsConfig> = {
  '3-5': { autoPlay: true, delayMs: 0, blocking: true },
  '6-7': { autoPlay: true, delayMs: 3000, blocking: true },
  '8-10': { autoPlay: false, delayMs: 0, blocking: false },
  '11-13': { autoPlay: false, delayMs: 0, blocking: false },
  '14-18': { autoPlay: false, delayMs: 0, blocking: false },
};

/** Resolve the prompt TTS policy for an age band. Defaults to tap-to-hear (8+). */
export function resolvePromptTtsConfig(ageBand: AgeBand): PromptTtsConfig {
  return CONFIG_BY_AGE_BAND[ageBand] ?? CONFIG_BY_AGE_BAND['8-10'];
}
