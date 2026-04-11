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
    const evaluation = await engineRef.current.submitAnswer(submission);
    setCurrentQuestion(null);
    syncState();
    return evaluation;
  }, [syncState]);

  const endSession = useCallback(async (): Promise<SessionSummary> => {
    const s = await engineRef.current.endSession();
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

