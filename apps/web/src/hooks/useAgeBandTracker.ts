/**
 * useAgeBandTracker — Tracks performance and adjusts age band in real-time.
 *
 * MODULE_BIBLE §4 + ARCHITECT §22 compliance:
 * - First question selected by age-band (from child's profile age)
 * - If kid performs well → upgrade age band / difficulty
 * - If kid struggles → reduce age band / difficulty
 * - Always track current performance and age band
 *
 * Wraps AgeBandAdvisor from @pequemente/pedagogy for runtime use.
 * Pure hook — no side effects beyond state updates.
 *
 * Used by: Think & Feel, Logic Detectives, LanguageBee
 */

import { useState, useCallback, useRef } from 'react';
import { AgeBandAdvisor, AdaptiveDifficultyStrategy } from '@pequemente/pedagogy';
import type { PerformanceData, DifficultyLevel, AdaptiveRecommendation } from '@pequemente/pedagogy';

// ── Performance window config ──
const EVALUATION_WINDOW = 5;  // evaluate after every N answers
const MAX_HISTORY = 30;       // keep last 30 answers for trending

export interface AgeBandTrackerState {
  /** Current effective age band (may differ from profile age band if adapted) */
  currentAgeBand: string;
  /** Current difficulty within the age band */
  currentDifficulty: DifficultyLevel;
  /** Child's actual age */
  childAge: number;
  /** Running performance data for the current session */
  performanceHistory: PerformanceData[];
  /** Total questions answered this session */
  totalAnswered: number;
  /** Total correct this session */
  totalCorrect: number;
  /** Last recommendation from AgeBandAdvisor */
  lastRecommendation: AdaptiveRecommendation | null;
  /** Whether a reflection gate should fire based on performance */
  shouldShowReflection: boolean;
  /** Consecutive low-quality answers (qualityRank >= 2) */
  consecutiveStruggles: number;
}

export interface AgeBandTrackerReturn {
  state: AgeBandTrackerState;
  /** Record an answer and get updated recommendation */
  recordAnswer: (answer: PerformanceAnswer) => AdaptiveRecommendation | null;
  /** Reset tracker for a new session */
  reset: (childAge: number) => void;
  /** Get current effective age band */
  getAgeBand: () => string;
  /** Get current effective difficulty */
  getDifficulty: () => DifficultyLevel;
  /** Check if reflection gate should fire */
  shouldReflect: () => boolean;
  /** Acknowledge reflection (reset the trigger) */
  acknowledgeReflection: () => void;
}

export interface PerformanceAnswer {
  /** 0 = best, 3 = worst (MODULE_BIBLE qualityRank) */
  qualityRank: 0 | 1 | 2 | 3;
  /** Time taken in ms */
  responseTimeMs: number;
  /** Number of attempts for this question */
  attempts: number;
  /** Sub-skill ID if available */
  subSkillId?: string;
  /** Question ID */
  questionId?: string;
  /** Module/game mode */
  moduleId?: string;
  /** Session ID */
  sessionId?: string;
}

// Reflection gate thresholds per MODULE_BIBLE §6
const REFLECTION_CONSECUTIVE_THRESHOLD = 3; // 3 consecutive struggles triggers reflection

function qualityRankToCorrect(rank: 0 | 1 | 2 | 3): boolean {
  return rank <= 1; // 0 or 1 = acceptable, 2 or 3 = struggling
}

function qualityRankToEfficiency(rank: 0 | 1 | 2 | 3, responseTimeMs: number): number {
  const rankScore = (3 - rank) / 3;
  const timeScore = Math.max(0, Math.min(1, 1 - (responseTimeMs / 60000)));
  return rankScore * 0.7 + timeScore * 0.3;
}

function buildPerformanceData(
  answer: PerformanceAnswer,
  difficulty: DifficultyLevel,
  childAge: number,
): PerformanceData {
  const correct = qualityRankToCorrect(answer.qualityRank);
  const efficiency = qualityRankToEfficiency(answer.qualityRank, answer.responseTimeMs);
  return {
    userId: '',
    sessionId: answer.sessionId ?? '',
    gameMode: (answer.moduleId ?? 'think-feel') as PerformanceData['gameMode'],
    difficulty,
    questionId: answer.questionId ?? '',
    attempts: answer.attempts,
    timeToComplete: answer.responseTimeMs,
    efficiency,
    planningTime: 0,
    hintsUsed: 0,
    optionsExamined: 4,
    totalOptions: 4,
    correct,
    timestamp: Date.now(),
    ageAtPlay: childAge,
  };
}

export function useAgeBandTracker(initialAge: number): AgeBandTrackerReturn {
  const advisorRef = useRef(new AgeBandAdvisor(new AdaptiveDifficultyStrategy()));
  const advisor = advisorRef.current;

  const initial = advisor.getStartingDifficulty(initialAge);

  const [state, setState] = useState<AgeBandTrackerState>({
    currentAgeBand: initial.ageBand,
    currentDifficulty: initial.difficulty,
    childAge: initialAge,
    performanceHistory: [],
    totalAnswered: 0,
    totalCorrect: 0,
    lastRecommendation: null,
    shouldShowReflection: false,
    consecutiveStruggles: 0,
  });

  const recordAnswer = useCallback((answer: PerformanceAnswer): AdaptiveRecommendation | null => {
    const correct = qualityRankToCorrect(answer.qualityRank);
    const newEntry = buildPerformanceData(answer, state.currentDifficulty, state.childAge);

    const newHistory = [...state.performanceHistory, newEntry].slice(-MAX_HISTORY);
    const newTotal = state.totalAnswered + 1;
    const newCorrect = state.totalCorrect + (correct ? 1 : 0);
    const newStruggles = answer.qualityRank >= 2
      ? state.consecutiveStruggles + 1
      : 0;

    // Check if reflection gate should fire
    const shouldReflect = newStruggles >= REFLECTION_CONSECUTIVE_THRESHOLD;

    // Evaluate age band every EVALUATION_WINDOW answers
    let recommendation: AdaptiveRecommendation | null = null;
    let newAgeBand = state.currentAgeBand;
    let newDifficulty = state.currentDifficulty;

    if (newTotal % EVALUATION_WINDOW === 0 && newHistory.length >= EVALUATION_WINDOW) {
      recommendation = advisor.recommend(state.childAge, newHistory);

      if (recommendation.action === 'level-up') {
        newDifficulty = recommendation.targetDifficulty;
      } else if (recommendation.action === 'change-age-band') {
        newAgeBand = recommendation.targetAgeBand;
        newDifficulty = recommendation.targetDifficulty;
      } else if (recommendation.action === 'add-scaffolding') {
        newDifficulty = 'easy';
      }
    }

    setState({
      currentAgeBand: newAgeBand,
      currentDifficulty: newDifficulty,
      childAge: state.childAge,
      performanceHistory: newHistory,
      totalAnswered: newTotal,
      totalCorrect: newCorrect,
      lastRecommendation: recommendation,
      shouldShowReflection: shouldReflect,
      consecutiveStruggles: newStruggles,
    });

    return recommendation;
  }, [state, advisor]);

  const reset = useCallback((childAge: number) => {
    const start = advisor.getStartingDifficulty(childAge);
    setState({
      currentAgeBand: start.ageBand,
      currentDifficulty: start.difficulty,
      childAge,
      performanceHistory: [],
      totalAnswered: 0,
      totalCorrect: 0,
      lastRecommendation: null,
      shouldShowReflection: false,
      consecutiveStruggles: 0,
    });
  }, [advisor]);

  const getAgeBand = useCallback(() => state.currentAgeBand, [state.currentAgeBand]);
  const getDifficulty = useCallback(() => state.currentDifficulty, [state.currentDifficulty]);
  const shouldReflect = useCallback(() => state.shouldShowReflection, [state.shouldShowReflection]);

  const acknowledgeReflection = useCallback(() => {
    setState((prev) => ({
      ...prev,
      shouldShowReflection: false,
      consecutiveStruggles: 0,
    }));
  }, []);

  return {
    state,
    recordAnswer,
    reset,
    getAgeBand,
    getDifficulty,
    shouldReflect,
    acknowledgeReflection,
  };
}
