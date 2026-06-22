/**
 * RegulationRuntime — Standardized regulation lifecycle.
 *
 * Enforces the "Regulate before you relate" clinical principle.
 * Every session MUST pass through regulation before cognitive tasks.
 *
 * The runtime:
 *   - Selects age-appropriate technique
 *   - Enforces minimum duration (no rushing)
 *   - Outputs regulation score (1-5) for the adaptive engine
 *   - Provides rage-tap detection (future)
 *   - Tracks regulation trends over time
 *
 * NO SKIP BUTTON — this is enforced architecturally, not just in UI.
 *
 * @module @pequemente/runtime/RegulationRuntime
 */

import type { AgeGroup } from '@/components/game/_platform/types/ageBands';
import type { RegulationState, RegulationTechnique } from './types';

// ─── REGULATION CONTRACTS ─────────────────────────────────────────────────────

/** Regulation technique configuration per age band. */
export interface RegulationConfig {
  readonly technique: RegulationTechnique;
  readonly minDurationMs: number;
  readonly maxDurationMs: number;
  readonly ttsAutoPlay: boolean;
  readonly ttsBlocking: boolean;
  readonly interactionType: 'tap' | 'follow' | 'select';
  readonly description: string;
}

/** Maps age band to the required regulation technique. */
export const REGULATION_BY_AGE: Readonly<Record<AgeGroup, RegulationConfig>> = {
  '3-5': {
    technique: 'belly-breathing',
    minDurationMs: 8000,
    maxDurationMs: 30000,
    ttsAutoPlay: true,
    ttsBlocking: true,
    interactionType: 'tap',
    description: 'Tap the bear\'s belly 3 times while breathing',
  },
  '5-7': {
    technique: 'counting-breath',
    minDurationMs: 6000,
    maxDurationMs: 25000,
    ttsAutoPlay: true,
    ttsBlocking: true,
    interactionType: 'tap',
    description: 'Tap numbers 1-2-3-4 while breathing',
  },
  '8-10': {
    technique: 'box-breathing',
    minDurationMs: 12000,
    maxDurationMs: 30000,
    ttsAutoPlay: false,
    ttsBlocking: false,
    interactionType: 'follow',
    description: 'Follow the box animation: inhale-hold-exhale-hold',
  },
  '11-13': {
    technique: 'body-check-in',
    minDurationMs: 3000,
    maxDurationMs: 15000,
    ttsAutoPlay: false,
    ttsBlocking: false,
    interactionType: 'select',
    description: 'Check in with your body: calm, neutral, or tense',
  },
  '14-17': {
    technique: 'grounding',
    minDurationMs: 3000,
    maxDurationMs: 15000,
    ttsAutoPlay: false,
    ttsBlocking: false,
    interactionType: 'select',
    description: 'Choose your grounding anchor',
  },
};

/** Get the regulation config for a given age band. */
export function getRegulationConfig(ageGroup: AgeGroup): RegulationConfig {
  return REGULATION_BY_AGE[ageGroup];
}

/** Validate a regulation result — enforces minimum duration. */
export function isValidRegulationResult(
  result: RegulationState,
  ageGroup: AgeGroup,
): boolean {
  const config = REGULATION_BY_AGE[ageGroup];
  return result.durationMs >= config.minDurationMs;
}

/**
 * Calculate cognitive load adjustment based on regulation score.
 *
 * Score 1-2: Highly regulated → no adjustment
 * Score 3: Moderate → slight reduction
 * Score 4-5: Needs support → significant reduction
 *
 * Returns a multiplier (0.5 - 1.0) applied to question difficulty.
 */
export function regulationToDifficultyMultiplier(score: RegulationState['score']): number {
  switch (score) {
    case 1: return 1.0;
    case 2: return 1.0;
    case 3: return 0.85;
    case 4: return 0.7;
    case 5: return 0.5;
  }
}

// ─── RAGE-TAP DETECTION (Future) ──────────────────────────────────────────────

export interface RageTapConfig {
  /** Minimum taps within window to trigger detection. */
  readonly minTaps: number;
  /** Time window in ms. */
  readonly windowMs: number;
  /** Cooldown before re-triggering. */
  readonly cooldownMs: number;
}

export const DEFAULT_RAGE_TAP_CONFIG: RageTapConfig = {
  minTaps: 5,
  windowMs: 2000,
  cooldownMs: 30000,
};

/**
 * Detect rage-tap pattern from a list of tap timestamps.
 * Returns true if pattern indicates frustration.
 */
export function detectRageTap(
  timestamps: readonly number[],
  config: RageTapConfig = DEFAULT_RAGE_TAP_CONFIG,
): boolean {
  if (timestamps.length < config.minTaps) return false;

  const recentTaps = timestamps.filter(
    (t) => t > timestamps[timestamps.length - 1] - config.windowMs,
  );

  return recentTaps.length >= config.minTaps;
}
