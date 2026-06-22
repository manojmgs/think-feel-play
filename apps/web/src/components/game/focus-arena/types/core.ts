/**
 * Focus Arena — Core Types.
 * Quality is captured via `qualityRank`. NEVER `isCorrect`.
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { AgeBand } from '@pequemente/pedagogy';

export type ExecLevel = 0 | 1 | 2;

export type ExecSubSkillId =
  | 'EXEC_INITIATION'
  | 'EXEC_PLANNING'
  | 'EXEC_FOCUS'
  | 'EXEC_INHIBITION'
  | 'EXEC_FLEXIBILITY'
  | 'EXEC_COMPLETION'
  | 'EXEC_TIME_MGMT'
  | 'EXEC_PRESENTATION';

/** A single executive-function challenge (mini-task with measurable outcome). */
export interface ExecChallenge {
  readonly id: string;
  readonly subSkill: ExecSubSkillId;
  readonly ageBand: AgeBand;
  readonly setId: string;
  readonly setIndex: 1 | 2 | 3 | 4 | 5;
  readonly prompt: LocalizedString;
  /** Optional age-banded scaffold/cue. */
  readonly scaffold?: LocalizedString;
  /** Time-box for the challenge in milliseconds. 0 = self-paced. */
  readonly timeBoxMs: number;
  /** Required steps to count as "completed". */
  readonly requiredSteps: number;
  /** Visual tappable step choices — emoji cards for game-like pick-first-step interaction. */
  readonly stepChoices?: readonly { readonly emoji: string; readonly label: string }[];
}

/** Per-challenge telemetry captured by the engine. */
export interface ExecMetrics {
  readonly challengeId: string;
  readonly initiationLatencyMs: number;
  readonly focusDurationMs: number;
  readonly distractorResistRate: number; // 0..1
  readonly completion: 0 | 1;
  readonly pacingDeltaMs: number;        // actual - timeBoxMs (signed)
}

export interface ExecScore {
  readonly initiationScore: number; // 0..1
  readonly focusScore: number;      // 0..1
  readonly completionScore: 0 | 1;
  readonly pacingScore: number;     // 0..1
  readonly qualityRank: 0 | 1 | 2 | 3;
}

