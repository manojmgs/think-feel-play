/**
 * Focus Arena — Pure Scoring Engine.
 * Deterministic. No I/O. SRP per function. Cyclomatic ≤ 5.
 */
import type { ExecChallenge, ExecMetrics, ExecScore } from '../types/core';

/** Lower latency = higher score. Floor at 60s; cap at 0s. */
export function initiationScore(latencyMs: number): number {
  const max = 60_000;
  const clamped = Math.max(0, Math.min(max, latencyMs));
  return 1 - clamped / max;
}

/** Focus duration normalised against challenge time-box. */
export function focusScore(focusMs: number, timeBoxMs: number): number {
  if (timeBoxMs <= 0) return 1;
  return Math.max(0, Math.min(1, focusMs / timeBoxMs));
}

/** Pacing: closer to estimate is better. */
export function pacingScore(deltaMs: number, timeBoxMs: number): number {
  if (timeBoxMs <= 0) return 1;
  const ratio = Math.abs(deltaMs) / timeBoxMs;
  return Math.max(0, 1 - ratio);
}

/** Compose the full score. */
export function scoreChallenge(challenge: ExecChallenge, metrics: ExecMetrics): ExecScore {
  const init = initiationScore(metrics.initiationLatencyMs);
  const focus = focusScore(metrics.focusDurationMs, challenge.timeBoxMs);
  const pacing = pacingScore(metrics.pacingDeltaMs, challenge.timeBoxMs);
  const composite = (init * 0.2) + (focus * 0.3) + (metrics.completion * 0.5);

  return {
    initiationScore: init,
    focusScore: focus,
    completionScore: metrics.completion,
    pacingScore: pacing,
    qualityRank: rankFromComposite(composite),
  };
}

function rankFromComposite(c: number): 0 | 1 | 2 | 3 {
  if (c >= 0.85) return 0;
  if (c >= 0.65) return 1;
  if (c >= 0.40) return 2;
  return 3;
}

