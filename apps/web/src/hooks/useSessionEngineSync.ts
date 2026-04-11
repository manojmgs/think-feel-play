/**
 * Hook: useSessionEngineSync — Parallel SessionEngine integration for existing games.
 *
 * Phase 3 migration strategy: run SessionEngine IN PARALLEL with the existing
 * game logic. This lets us validate the new pipeline without breaking the current flow.
 *
 * The hook:
 *   1. Starts a SessionEngine session when the game starts
 *   2. Feeds answers to SessionEngine alongside the existing answer handlers
 *   3. Ends the session and bridges to legacy UnifiedGameSession format
 *
 * Once validated, the old answer/scoring code in ThinkFeelGame can be removed.
 *
 * @example
 * const sync = useSessionEngineSync();
 * // On game start:
 * await sync.onGameStart({ moduleId: 'think-feel', profileId, age, ageGroup, language });
 * // On each answer:
 * await sync.onAnswer({ questionId, choiceId, responseTimeMs, hintsUsed: 0, optionsExamined: 4 });
 * // On game end:
 * await sync.onGameEnd();
 */

import { useCallback, useRef } from 'react';
import { useService } from './useService';
import { TOKENS } from '@/tokens';
import { bridgeSessionToLegacy } from '@/infra/SessionResultsBridge';

import type { SessionEngine, SessionSummary, AnswerSubmission, AnswerEvaluation } from '@pequemente/pedagogy';

export interface SessionSyncStartInput {
  moduleId: string;
  profileId: string;
  age: number;
  ageGroup: string;
  language: string;
  maxQuestions?: number;
  initialDifficulty?: 'easy' | 'medium' | 'hard' | 'expert';
}

export interface UseSessionEngineSyncReturn {
  /** Call when game starts (after difficulty select). */
  onGameStart: (input: SessionSyncStartInput) => Promise<void>;

  /** Call after each answer. Returns evaluation (consequence-based). */
  onAnswer: (submission: AnswerSubmission) => Promise<AnswerEvaluation | null>;

  /** Request the next question from the adaptive engine. */
  onNextQuestion: () => Promise<void>;

  /** Call when game ends (review/results phase). Returns summary. */
  onGameEnd: () => Promise<SessionSummary | null>;

  /** Whether a session is currently running. */
  isActive: boolean;
}

export function useSessionEngineSync(): UseSessionEngineSyncReturn {
  const engine = useService<SessionEngine>(TOKENS.SessionEngine);
  const activeRef = useRef(false);

  const onGameStart = useCallback(async (input: SessionSyncStartInput) => {
    try {
      await engine.startSession({
        moduleId: input.moduleId,
        profileId: input.profileId,
        age: input.age,
        ageGroup: input.ageGroup,
        language: input.language,
        maxQuestions: input.maxQuestions ?? 10,
        initialDifficulty: input.initialDifficulty ?? 'easy',
      });
      activeRef.current = true;

      // Pre-fetch first question so the adaptive engine is primed
      await engine.nextQuestion();
    } catch (err) {
      console.warn('[SessionEngineSync] Failed to start session:', err);
    }
  }, [engine]);

  const onNextQuestion = useCallback(async () => {
    if (!activeRef.current) return;
    try {
      await engine.nextQuestion();
    } catch (err) {
      console.warn('[SessionEngineSync] Failed to get next question:', err);
    }
  }, [engine]);

  const onAnswer = useCallback(async (submission: AnswerSubmission): Promise<AnswerEvaluation | null> => {
    if (!activeRef.current) return null;
    try {
      const evaluation = await engine.submitAnswer(submission);

      // Prime the next question
      await engine.nextQuestion();

      return evaluation;
    } catch (err) {
      console.warn('[SessionEngineSync] Failed to submit answer:', err);
      return null;
    }
  }, [engine]);

  const onGameEnd = useCallback(async (): Promise<SessionSummary | null> => {
    if (!activeRef.current) return null;
    try {
      const summary = await engine.endSession();
      activeRef.current = false;

      // Bridge to legacy format so Parent Dashboard keeps working
      bridgeSessionToLegacy(summary);

      return summary;
    } catch (err) {
      console.warn('[SessionEngineSync] Failed to end session:', err);
      activeRef.current = false;
      return null;
    }
  }, [engine]);

  return {
    onGameStart,
    onAnswer,
    onNextQuestion,
    onGameEnd,
    get isActive() { return activeRef.current; },
  };
}

