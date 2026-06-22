/**
 * useModuleSession — Session lifecycle hook for modules.
 *
 * Provides modules with session state, answer submission,
 * and lifecycle callbacks without wiring SessionEngine directly.
 *
 * The module just answers: "the child answered X" — the SDK handles:
 *   - Feeding the answer to the adaptive engine
 *   - Updating mastery records
 *   - Checking reflection triggers
 *   - Publishing telemetry events
 *   - Persisting to offline queue
 *
 * @example
 * function MyGameModule() {
 *   const session = useModuleSession('my-module');
 *
 *   const handleAnswer = (choiceId: string) => {
 *     session.submitAnswer({
 *       questionId: currentQuestion.id,
 *       choiceId,
 *       responseTimeMs: timer.elapsed,
 *     });
 *   };
 *
 *   return <>{session.isActive && <GameContent ... />}</>
 * }
 */

import { useCallback, useRef, useState } from 'react';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { SessionEngine, AnswerSubmission, AnswerEvaluation, SessionSummary } from '@pequemente/pedagogy';
import type { IEventBusPort } from '@pequemente/shared/ports/IEventBusPort';
import { PLATFORM_EVENTS } from '../TelemetryRuntime';

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface ModuleSessionConfig {
  readonly moduleId: string;
  readonly profileId: string;
  readonly playerAge: number;
  readonly ageGroup: string;
  readonly language: string;
  readonly maxQuestions?: number;
  readonly difficulty?: 'easy' | 'medium' | 'hard' | 'expert';
}

export interface ModuleAnswerInput {
  readonly questionId: string;
  readonly choiceId: string;
  readonly responseTimeMs: number;
  readonly hintsUsed?: number;
  readonly optionsExamined?: number;
}

export interface UseModuleSessionReturn {
  /** Whether a session is currently active. */
  readonly isActive: boolean;
  /** Number of answers submitted in this session. */
  readonly answerCount: number;
  /** Start a new session. */
  start: (config: ModuleSessionConfig) => Promise<void>;
  /** Submit an answer. Returns the evaluation (qualityRank, feedback). */
  submitAnswer: (input: ModuleAnswerInput) => Promise<AnswerEvaluation | null>;
  /** End the session. Returns the full summary. */
  end: () => Promise<SessionSummary | null>;
  /** Pause the session. */
  pause: () => void;
  /** Resume the session. */
  resume: () => void;
}

// ─── HOOK ─────────────────────────────────────────────────────────────────────

export function useModuleSession(moduleId: string): UseModuleSessionReturn {
  const engine = useService<SessionEngine>(TOKENS.SessionEngine);
  const eventBus = useService<IEventBusPort>(TOKENS.EventBus);
  const [isActive, setIsActive] = useState(false);
  const [answerCount, setAnswerCount] = useState(0);
  const configRef = useRef<ModuleSessionConfig | null>(null);

  const start = useCallback(async (config: ModuleSessionConfig) => {
    configRef.current = config;
    try {
      await engine.startSession({
        moduleId: config.moduleId,
        profileId: config.profileId,
        age: config.playerAge,
        ageGroup: config.ageGroup,
        language: config.language,
        maxQuestions: config.maxQuestions ?? 10,
        initialDifficulty: config.difficulty ?? 'easy',
      });
      setIsActive(true);
      setAnswerCount(0);

      // Pre-fetch first question
      await engine.nextQuestion();

      eventBus.publish(PLATFORM_EVENTS.SESSION_STARTED, {
        moduleId: config.moduleId,
        profileId: config.profileId,
        ageGroup: config.ageGroup,
      });
    } catch (err) {
      console.warn(`[ModuleSession:${moduleId}] Failed to start:`, err);
    }
  }, [engine, eventBus, moduleId]);

  const submitAnswer = useCallback(async (input: ModuleAnswerInput): Promise<AnswerEvaluation | null> => {
    if (!isActive) return null;

    try {
      const submission: AnswerSubmission = {
        questionId: input.questionId,
        choiceId: input.choiceId,
        responseTimeMs: input.responseTimeMs,
        hintsUsed: input.hintsUsed ?? 0,
        optionsExamined: input.optionsExamined ?? 4,
        // Provide safe defaults for Elite v2 required fields so legacy modules
        // and examples can submit without wiring interaction tracking.
        interactionEvents: [],
        answerChanges: 0,
      };

      const evaluation = await engine.submitAnswer(submission);
      setAnswerCount((c) => c + 1);

      // Prime next question
      await engine.nextQuestion();

      eventBus.publish(PLATFORM_EVENTS.ANSWER_SUBMITTED, {
        moduleId,
        questionId: input.questionId,
        responseTimeMs: input.responseTimeMs,
      });

      return evaluation;
    } catch (err) {
      console.warn(`[ModuleSession:${moduleId}] Submit failed:`, err);
      return null;
    }
  }, [engine, eventBus, isActive, moduleId]);

  const end = useCallback(async (): Promise<SessionSummary | null> => {
    if (!isActive) return null;

    try {
      const summary = await engine.endSession();
      setIsActive(false);

      eventBus.publish(PLATFORM_EVENTS.SESSION_ENDED, {
        moduleId,
        answerCount,
      });

      return summary;
    } catch (err) {
      console.warn(`[ModuleSession:${moduleId}] End failed:`, err);
      setIsActive(false);
      return null;
    }
  }, [engine, eventBus, isActive, moduleId, answerCount]);

  const pause = useCallback(() => {
    eventBus.publish(PLATFORM_EVENTS.SESSION_PAUSED, { moduleId });
  }, [eventBus, moduleId]);

  const resume = useCallback(() => {
    eventBus.publish(PLATFORM_EVENTS.SESSION_RESUMED, { moduleId });
  }, [eventBus, moduleId]);

  return { isActive, answerCount, start, submitAnswer, end, pause, resume };
}
