/**
 * Session Engine — Domain Types
 *
 * Defines the lifecycle of a learning session.
 * Sessions are the atomic unit of learning.
 */

import type { DifficultyLevel } from '../types/ruleEngine';
import type { AdaptiveDecision } from '../adaptive-engine/types';
import type { InteractionEvent, EngagementSignal, EngagementState } from '../engagement-intelligence/types';
import type { ConfidenceScore } from '../confidence-scoring/types';
import type { AdaptiveZone } from '../adaptive-zones/types';
import type { InterventionStrategy } from '../intervention/types';

// ── Session Lifecycle ──

export type SessionPhase = 'idle' | 'active' | 'paused' | 'reflecting' | 'completed';

export interface SessionConfig {
  readonly moduleId: string;
  readonly profileId: string;
  readonly age: number;
  readonly ageGroup: string;
  readonly language: string;
  readonly maxQuestions: number;
  readonly timeLimitMs: number;          // 0 = no limit
  readonly initialDifficulty: DifficultyLevel;
  /** Active question set ID (optional — set-aware sessions only) */
  readonly activeSetId?: string;
  /** Active set progress snapshot (optional — set-aware sessions only) */
  readonly setProgressSnapshot?: {
    readonly currentIndex: number;
    readonly attemptedQuestionIds: readonly string[];
  };
}

export const DEFAULT_SESSION_CONFIG: Partial<SessionConfig> = {
  maxQuestions: 10,
  timeLimitMs: 0,
  initialDifficulty: 'easy',
};

// ── Live Session State ──

export interface SessionState {
  readonly id: string;
  readonly config: SessionConfig;
  readonly phase: SessionPhase;
  readonly startedAt: number;
  readonly questionsAnswered: number;
  readonly questionsCorrect: number;
  readonly currentQuestion: QuestionDelivery | null;
  readonly skillsCovered: readonly string[];
  readonly currentDifficulty: DifficultyLevel;
  readonly elapsedMs: number;
  readonly history: readonly AnswerRecord[];

  // ── Elite v2 ──
  /** Current engagement state (signals, level) */
  readonly engagementState?: EngagementState;
  /** Current adaptive zone */
  readonly currentZone?: AdaptiveZone;
  /** Interventions triggered this session */
  readonly interventionsFired?: readonly InterventionStrategy[];
}

// ── Question Delivery (what the session serves to the UI) ──

export interface QuestionDelivery {
  readonly questionId: string;
  readonly subSkillId: string;
  readonly difficulty: DifficultyLevel;
  readonly questionType: string;
  readonly content: QuestionContent;
  readonly decision: AdaptiveDecision;   // why this question was chosen
  readonly servedAt: number;
}

export interface QuestionContent {
  readonly id: string;
  readonly scenario: Record<string, unknown>;
  readonly choices: readonly QuestionChoiceContent[];
  readonly reflection?: { prompt: string };
  readonly metadata?: Record<string, unknown>;
}

export interface QuestionChoiceContent {
  readonly id: string;
  readonly action: string;
  readonly consequence?: {
    immediate?: string;
    longTermHint?: string;
  };
}

// ── Answer Submission ──

export interface AnswerSubmission {
  readonly questionId: string;
  readonly choiceId: string;
  readonly responseTimeMs: number;
  readonly hintsUsed: number;
  readonly optionsExamined: number;

  // ── Elite v2 (REQUIRED — Adaptive Elite engines depend on these) ──
  /**
   * Raw interaction events during this question.
   * Collected by `useInteractionTracker` hook in the UI.
   * Empty array `[]` is valid for legacy callers; `undefined` is NOT.
   * @binding REQUIRED for Adaptive v2 — confidence scoring, engagement detection.
   */
  readonly interactionEvents: readonly InteractionEvent[];
  /**
   * Number of answer changes before final submission.
   * 0 = first choice was final. Used by ConfidenceScorer.
   */
  readonly answerChanges: number;
}

// ── Answer Evaluation Result ──

export interface AnswerEvaluation {
  /** Optional quality rank (0 best → 3 needs scaffolding). Used by reflection gating. */
  readonly qualityRank?: number;
  readonly correct: boolean;
  readonly efficiency: number;           // 0-1
  readonly feedback: string;
  readonly consequence: string;
  readonly reflectionPrompt?: string;    // ages 8+: show reflection gate
  readonly masteryUpdate?: {
    subSkillId: string;
    previousMastery: string;
    newMastery: string;
    direction: 'up' | 'down' | 'stable';
  };
  readonly patternDetected?: {
    type: string;
    intervention: string;
    message: string;
  };
}

// ── Answer Record (stored in session history) ──

export interface AnswerRecord {
  readonly questionId: string;
  readonly subSkillId: string;
  readonly choiceId: string;
  readonly correct: boolean;
  readonly efficiency: number;
  readonly responseTimeMs: number;
  readonly difficulty: DifficultyLevel;
  readonly timestamp: number;

  // ── Elite v2 ──
  /** Confidence score for this answer */
  readonly confidenceScore?: ConfidenceScore;
  /** Engagement signals detected during this answer */
  readonly engagementSignals?: readonly EngagementSignal[];
}

// ── Session Summary (final output) ──

export interface SessionSummary {
  readonly sessionId: string;
  readonly profileId: string;
  readonly moduleId: string;
  readonly duration: {
    totalMs: number;
    activeMs: number;
    avgResponseMs: number;
  };
  readonly performance: {
    totalQuestions: number;
    correctAnswers: number;
    accuracy: number;
    highestDifficulty: DifficultyLevel;
  };
  readonly skills: {
    covered: readonly string[];
    improved: readonly string[];
    needsAttention: readonly string[];
  };
  readonly patterns: readonly string[];
  readonly completedAt: number;
}

// ── Content Provider Port (Session Engine depends on this to get questions) ──

export interface IContentProvider {
  getQuestion(
    subSkillId: string,
    difficulty: DifficultyLevel,
    questionType: string,
    excludeIds: readonly string[],
  ): QuestionContent | null;
}

// ── Mastery Store Port (Session Engine reads/writes mastery) ──

export interface IMasteryStore {
  getSkillMastery(profileId: string, subSkillId: string): Promise<import('../adaptive-engine/types').SkillMastery | null>;
  updateSkillMastery(profileId: string, subSkillId: string, update: Partial<import('../adaptive-engine/types').SkillMastery>): Promise<void>;
  getWeakSkills(profileId: string, threshold: number): Promise<string[]>;
  getAllMastery(profileId: string): Promise<Map<string, import('../adaptive-engine/types').SkillMastery>>;
}

