/**
 * Adaptive Engine — Domain Types
 *
 * Input/output contracts for the adaptive decision engine.
 * Pure data — no behavior, no dependencies.
 *
 * v2 additions: EngagementState, ConfidenceScore, LearnerProfile, AdaptiveZone
 */

import type { DifficultyLevel } from '../types/ruleEngine';
import type { ConfidenceScore } from '../confidence-scoring/types';
import type { LearnerProfile } from '../learner-profile/types';
import type { AdaptiveZone, ZoneState } from '../adaptive-zones/types';
import type { EngagementState } from '../engagement-intelligence/types';
import type { InterventionStrategy } from '../intervention/types';
import type { NBQScoreComponents } from '../nbq-engine/types';

// ── Skill State (what the child knows) ──

export type MasteryLevel = 'novice' | 'learning' | 'proficient' | 'mastered';

export interface SkillMastery {
  readonly skillId: string;
  readonly subSkillId: string;
  readonly mastery: MasteryLevel;
  readonly accuracy: number;          // 0-1
  readonly totalAttempts: number;
  readonly consecutiveCorrect: number;
  readonly lastPracticedAt: number;   // epoch ms
  readonly lastDifficulty: DifficultyLevel;
}

export interface SkillState {
  readonly masteryMap: ReadonlyMap<string, SkillMastery>;
  readonly weakSkills: readonly string[];     // subSkillIds needing attention
  readonly strongSkills: readonly string[];   // subSkillIds mastered
}

// ── User State (who the child is) ──

export interface UserState {
  readonly profileId: string;
  readonly age: number;
  readonly ageGroup: string;
  readonly totalSessionsCompleted: number;
  readonly avgSessionDurationMs: number;
  readonly preferredDifficulty: DifficultyLevel;
}

// ── Session Context (current session) ──

export interface SessionContext {
  readonly moduleId: string;
  readonly questionsAnswered: number;
  readonly questionsCorrect: number;
  readonly currentDifficulty: DifficultyLevel;
  readonly elapsedMs: number;
  readonly skillsCoveredThisSession: readonly string[];
}

// ── History (recent performance) ──

export interface HistoryEntry {
  readonly subSkillId: string;
  readonly correct: boolean;
  readonly difficulty: DifficultyLevel;
  readonly responseTimeMs: number;
  readonly timestamp: number;
}

// ── Adaptive Engine Input (everything it needs to decide) ──

export interface AdaptiveInput {
  readonly user: UserState;
  readonly skills: SkillState;
  readonly session: SessionContext;
  readonly history: readonly HistoryEntry[];

  // ── Elite v2 (optional — progressive enhancement) ──
  /** Confidence scores from recent answers */
  readonly confidenceScores?: readonly ConfidenceScore[];
  /** Dynamic learner profile */
  readonly learnerProfile?: LearnerProfile;
  /** Current adaptive zone state */
  readonly zoneState?: ZoneState;
  /** Current engagement state */
  readonly engagementState?: EngagementState;
}

// ── Adaptive Engine Output ──

export interface AdaptiveDecision {
  readonly nextSubSkillId: string;
  readonly nextDifficulty: DifficultyLevel;
  readonly questionType: 'consequence' | 'scenario' | 'sorting' | 'matching' | 'open-ended';
  readonly reason: string;               // explainability for parent dashboard
  readonly strategy: 'zpd' | 'spacing' | 'weakness-first' | 'coverage' | 'review' | 'age-band' | 'nbq' | 'intervention';
  readonly spacingApplied: boolean;
  readonly confidence: number;           // 0-1

  // ── Elite v2 (optional — progressive enhancement) ──
  /** Active interventions triggered this decision */
  readonly interventions?: readonly InterventionStrategy[];
  /** NBQ score breakdown if NBQ engine was used */
  readonly nbqScore?: NBQScoreComponents;
  /** Zone at the time of this decision */
  readonly zoneAtDecision?: AdaptiveZone;
}

// ── Spacing Configuration ──

export interface SpacingConfig {
  readonly minIntervalMs: number;        // Minimum time before re-presenting a mastered skill
  readonly maxIntervalMs: number;        // Maximum spacing cap
  readonly multiplier: number;           // Growth factor per successful review
  readonly lapseResetFactor: number;     // How much to reduce interval on failure
}

export const DEFAULT_SPACING_CONFIG: SpacingConfig = {
  minIntervalMs: 60_000,                // 1 minute
  maxIntervalMs: 7 * 24 * 60 * 60_000,  // 7 days
  multiplier: 2.0,
  lapseResetFactor: 0.5,
};

// ── ZPD Configuration ──

export interface ZPDConfig {
  readonly targetAccuracy: number;       // Sweet spot (0.7 = 70% — Vygotsky zone)
  readonly toleranceBand: number;        // ±0.15 around target
  readonly minDataPointsForAdjustment: number;
}

export const DEFAULT_ZPD_CONFIG: ZPDConfig = {
  targetAccuracy: 0.70,
  toleranceBand: 0.15,
  minDataPointsForAdjustment: 5,
};
