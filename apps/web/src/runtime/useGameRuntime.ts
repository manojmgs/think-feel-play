/**
 * useGameRuntime — React hook that provides the GameRuntime state machine.
 *
 * This is the primary hook that replaces god-component orchestration.
 * It composes all sub-runtimes (regulation, reflection, telemetry, offline)
 * into a single coherent lifecycle.
 *
 * Usage:
 *   const runtime = useGameRuntime();
 *   // runtime.state.phase → current lifecycle phase
 *   // runtime.startSession(...) → begins regulation → playing → ...
 *   // runtime.dispatch(...) → manual state transitions
 *
 * @module @pequemente/runtime/useGameRuntime
 */

import { useReducer, useCallback, useRef, useEffect } from 'react';
import {
  gameRuntimeReducer,
  INITIAL_STATE,
  type GameRuntimeState,
  type GameRuntimeAction,
  type StartSessionPayload,
} from './GameRuntime';
import type { RegulationState, ReflectionOutcome } from './types';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { IEventBusPort } from '@pequemente/shared/ports/IEventBusPort';

export interface UseGameRuntimeReturn {
  /** Current runtime state (phase, session, regulation, reflections). */
  readonly state: GameRuntimeState;

  /** Dispatch a raw action (for advanced use cases). */
  dispatch: (action: GameRuntimeAction) => void;

  /** Start a new game session — enters regulation phase. */
  startSession: (payload: StartSessionPayload) => void;

  /** Signal regulation completed — transitions to playing. */
  completeRegulation: (result: RegulationState) => void;

  /** Pause the session (e.g., app backgrounded). */
  pauseSession: () => void;

  /** Resume a paused session. */
  resumeSession: () => void;

  /** Trigger a reflection gate (from adaptive engine or question handler). */
  triggerReflection: (reason: string) => void;

  /** Signal reflection completed — returns to playing. */
  completeReflection: (outcome: ReflectionOutcome) => void;

  /** Transition to results view. */
  enterResults: () => void;

  /** End the session and return to idle. */
  endSession: () => void;
}

export function useGameRuntime(): UseGameRuntimeReturn {
  const [state, dispatch] = useReducer(gameRuntimeReducer, INITIAL_STATE);
  const eventBus = useService<IEventBusPort>(TOKENS.EventBus);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Publish domain events on phase transitions
  useEffect(() => {
    if (state.session) {
      eventBus.publish('runtime:phase_changed', {
        phase: state.phase,
        moduleId: state.session.moduleId,
        sessionId: state.session.sessionId,
      });
    }
  }, [state.phase, state.session, eventBus]);

  // Session elapsed timer
  useEffect(() => {
    if (state.phase === 'playing' && !state.isPaused) {
      startTimeRef.current = Date.now() - state.elapsedMs;
      timerRef.current = setInterval(() => {
        dispatch({ type: 'TICK', payload: { elapsedMs: Date.now() - startTimeRef.current } });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.phase, state.isPaused]);

  // Network monitoring
  useEffect(() => {
    const handleOnline = () => dispatch({ type: 'NETWORK_CHANGE', payload: { isOnline: true } });
    const handleOffline = () => dispatch({ type: 'NETWORK_CHANGE', payload: { isOnline: false } });
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const startSession = useCallback((payload: StartSessionPayload) => {
    dispatch({ type: 'START_SESSION', payload });
    eventBus.publish('runtime:session_started', {
      moduleId: payload.moduleId,
      profileId: payload.profileId,
      ageGroup: payload.ageGroup,
    });
  }, [eventBus]);

  const completeRegulation = useCallback((result: RegulationState) => {
    dispatch({ type: 'REGULATION_COMPLETE', payload: result });
    eventBus.publish('runtime:regulation_completed', {
      score: result.score,
      technique: result.technique,
      durationMs: result.durationMs,
    });
  }, [eventBus]);

  const pauseSession = useCallback(() => {
    dispatch({ type: 'PAUSE_SESSION' });
    eventBus.publish('runtime:session_paused', {});
  }, [eventBus]);

  const resumeSession = useCallback(() => {
    dispatch({ type: 'RESUME_SESSION' });
    eventBus.publish('runtime:session_resumed', {});
  }, [eventBus]);

  const triggerReflection = useCallback((reason: string) => {
    dispatch({ type: 'TRIGGER_REFLECTION', payload: { reason } });
    eventBus.publish('runtime:reflection_triggered', { reason });
  }, [eventBus]);

  const completeReflection = useCallback((outcome: ReflectionOutcome) => {
    dispatch({ type: 'REFLECTION_COMPLETE', payload: outcome });
    eventBus.publish('runtime:reflection_completed', {
      promptId: outcome.promptId,
      type: outcome.type,
      durationMs: outcome.durationMs,
    });
  }, [eventBus]);

  const enterResults = useCallback(() => {
    dispatch({ type: 'ENTER_RESULTS' });
  }, []);

  const endSession = useCallback(() => {
    dispatch({ type: 'END_SESSION' });
    eventBus.publish('runtime:session_ended', {});
  }, [eventBus]);

  return {
    state,
    dispatch,
    startSession,
    completeRegulation,
    pauseSession,
    resumeSession,
    triggerReflection,
    completeReflection,
    enterResults,
    endSession,
  };
}
