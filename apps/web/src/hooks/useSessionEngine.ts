/**
 * Hook: useSessionEngine — React wrapper for the pedagogy SessionEngine.
 *
 * Resolves SessionEngine from the DI container and exposes a reactive API
 * for game components: startSession, nextQuestion, submitAnswer, endSession.
 *
 * This is the SINGLE hook games should use for the learning loop.
 * Replaces: QuestionSelector, useAnswerHandler, manual question picking.
 *
 * @example
 * const { startSession, nextQuestion, submitAnswer, endSession, state } = useSessionEngine();
 *
 * await startSession({ moduleId: 'think-feel', profileId, age, ageGroup, language });
 * const q = await nextQuestion();  // adaptive engine decides what to teach
 * const eval = await submitAnswer({ questionId: q.questionId, choiceId, responseTimeMs, ... });
 * const summary = await endSession();
 */

import { useCallback, useRef, useState } from 'react';
import { useService } from './useService';
import { TOKENS } from '@/tokens';

import type { SessionEngine } from '@pequemente/pedagogy';
import type {
  SessionConfig,
  SessionState,
  SessionPhase,
  QuestionDelivery,
  AnswerSubmission,
  AnswerEvaluation,
  SessionSummary,
} from '@pequemente/pedagogy';
import { submitAnswer as persistSessionAnswer } from '@/services/sessionAnswerService';
import { enqueue as enqueueSyncOperation } from '@/services/syncQueue';

// ── Public API ──

export interface UseSessionEngineReturn {
  /** Start a new learning session. */
  startSession: (config: SessionStartInput) => Promise<SessionState>;

  /** Get the next adaptively-chosen question. Returns null when session should end. */
  nextQuestion: () => Promise<QuestionDelivery | null>;

  /** Submit an answer for the current question. */
  submitAnswer: (submission: AnswerSubmission) => Promise<AnswerEvaluation>;

  /** End the session and get the summary. */
  endSession: () => Promise<SessionSummary>;

  /** Pause the session. */
  pause: () => void;

  /** Resume a paused session. */
  resume: () => void;

  // ── Reactive state ──

  /** Current session state snapshot. */
  state: SessionState | null;

  /** Current session phase. */
  phase: SessionPhase;

  /** The current question being displayed. */
  currentQuestion: QuestionDelivery | null;

  /** Session summary (available after endSession). */
  summary: SessionSummary | null;

  /** Whether the session is actively running. */
  isActive: boolean;

  /** Number of questions answered so far. */
  questionsAnswered: number;
}

/** Minimal input to start a session (other fields have defaults). */
export type SessionStartInput = Partial<SessionConfig> &
  Pick<SessionConfig, 'moduleId' | 'profileId' | 'age' | 'ageGroup' | 'language'>;

// ── Hook implementation ──

export function useSessionEngine(): UseSessionEngineReturn {
  const engine = useService<SessionEngine>(TOKENS.SessionEngine);

  const [state, setState] = useState<SessionState | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionDelivery | null>(null);
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  // Keep a ref to avoid stale closures in async callbacks
  const engineRef = useRef(engine);
  engineRef.current = engine;

  const syncState = useCallback(() => {
    const s = engineRef.current.getState();
    setState(s ? { ...s } : null);
  }, []);

  const startSession = useCallback(async (config: SessionStartInput): Promise<SessionState> => {
    setSummary(null);
    setCurrentQuestion(null);
    const s = await engineRef.current.startSession(config);
    setState({ ...s });
    return s;
  }, []);

  const nextQuestion = useCallback(async (): Promise<QuestionDelivery | null> => {
    const q = await engineRef.current.nextQuestion();
    setCurrentQuestion(q);
    syncState();
    return q;
  }, [syncState]);

  const submitAnswer = useCallback(async (submission: AnswerSubmission): Promise<AnswerEvaluation> => {
    const sessionState = engineRef.current.getState();
    const question = sessionState?.currentQuestion;
    const evaluation = await engineRef.current.submitAnswer(submission);

    if (sessionState && question) {
      const metadata = (question.content.metadata ?? {}) as Record<string, unknown>;
      void persistSessionAnswer({
        childProfileId: sessionState.config.profileId,
        sessionId: sessionState.id,
        questionId: submission.questionId,
        choiceId: submission.choiceId,
        skill: String(metadata.skill ?? sessionState.config.moduleId),
        subSkill: String(metadata.subSkill ?? question.subSkillId),
        competencyId: metadata.competencyId == null ? null : String(metadata.competencyId),
        bloomLevel: String(metadata.bloomLevel ?? 'UNDERSTAND'),
        emotionalProximity: normalizeEmotionalProximity(metadata.emotionalProximity),
        perspective: normalizePerspective(metadata.perspective),
        regulationRequired: typeof metadata.regulationRequired === 'number' ? metadata.regulationRequired : null,
        helpfulnessScore: evaluation.correct ? 3 : 1,
        timeSpentMs: submission.responseTimeMs,
        reflectionGateFired: Boolean(evaluation.reflectionPrompt),
        reflectionExit: null,
        context: normalizeContext(metadata.context),
        source: normalizeSource(metadata.source),
        classId: metadata.classId == null ? null : String(metadata.classId),
        ageBandAtTime: sessionState.config.ageGroup,
      });
    }

    setCurrentQuestion(null);
    syncState();
    return evaluation;
  }, [syncState]);

  const endSession = useCallback(async (): Promise<SessionSummary> => {
    const sessionState = engineRef.current.getState();
    const s = await engineRef.current.endSession();

    if (sessionState) {
      void enqueueSyncOperation({
        id: `session_end_${sessionState.id}`,
        type: 'SESSION_END',
        payload: {
          sessionId: sessionState.id,
          childProfileId: sessionState.config.profileId,
          answeredAt: new Date().toISOString(),
        },
        priority: 'critical',
        retryCount: 0,
        maxRetries: 5,
        createdAt: new Date().toISOString(),
      });
    }

    setSummary(s);
    setCurrentQuestion(null);
    syncState();
    return s;
  }, [syncState]);

  const pause = useCallback(() => {
    engineRef.current.pause();
    syncState();
  }, [syncState]);

  const resume = useCallback(() => {
    engineRef.current.resume();
    syncState();
  }, [syncState]);

  return {
    startSession,
    nextQuestion,
    submitAnswer,
    endSession,
    pause,
    resume,
    state,
    phase: state?.phase ?? 'idle',
    currentQuestion,
    summary,
    isActive: state?.phase === 'active',
    questionsAnswered: state?.questionsAnswered ?? 0,
  };
}

function normalizeContext(value: unknown): 'free_play' | 'class' | 'assigned_homework' {
  if (value === 'class' || value === 'assigned_homework') {
    return value;
  }

  return 'free_play';
}

function normalizeSource(value: unknown): 'platform' | 'teacher_assigned' | 'teacher_custom' {
  if (value === 'teacher_assigned' || value === 'teacher_custom') {
    return value;
  }

  return 'platform';
}

function normalizePerspective(value: unknown): 'actor' | 'observer' | 'recipient' | 'bystander' {
  if (value === 'observer' || value === 'recipient' || value === 'bystander') {
    return value;
  }

  return 'actor';
}

function normalizeEmotionalProximity(value: unknown): 'stranger' | 'friend' | 'family' | 'self' {
  if (value === 'friend' || value === 'family' || value === 'self') {
    return value;
  }

  return 'stranger';
}

