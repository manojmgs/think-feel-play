/**
 * GameRuntime — The Platform Orchestrator
 *
 * This is the central coordinator that replaces god-component orchestration.
 * It manages:
 *   - Module lifecycle (load → regulate → play → reflect → complete)
 *   - Session context (immutable for duration of a game session)
 *   - Cross-cutting concerns (regulation, reflection, telemetry, offline)
 *
 * Modules never wire these concerns themselves — the runtime does it.
 *
 * Design: Composition over inheritance. Each sub-runtime is a focused service
 * that the GameRuntime composes. Modules interact via typed hooks (Module SDK).
 *
 * @module @pequemente/runtime/GameRuntime
 */

import type {
  SessionContext,
  ModulePhase,
  RegulationState,
  ReflectionOutcome,
  DifficultyLevel,
} from './types';
import type { AgeGroup } from '@/components/game/_platform/types/ageBands';

// ─── GAME RUNTIME STATE ───────────────────────────────────────────────────────

export interface GameRuntimeState {
  /** Current phase of the module lifecycle. */
  readonly phase: ModulePhase;
  /** Session context (null when no session is active). */
  readonly session: SessionContext | null;
  /** Regulation state from the current session's regulation anchor. */
  readonly regulation: RegulationState | null;
  /** Accumulated reflection outcomes for this session. */
  readonly reflections: readonly ReflectionOutcome[];
  /** Whether the session is currently paused (app backgrounded, etc.). */
  readonly isPaused: boolean;
  /** Network state. */
  readonly isOnline: boolean;
  /** Elapsed session time in ms. */
  readonly elapsedMs: number;
}

// ─── GAME RUNTIME ACTIONS ─────────────────────────────────────────────────────

export type GameRuntimeAction =
  | { type: 'START_SESSION'; payload: StartSessionPayload }
  | { type: 'REGULATION_COMPLETE'; payload: RegulationState }
  | { type: 'ENTER_PLAYING' }
  | { type: 'PAUSE_SESSION' }
  | { type: 'RESUME_SESSION' }
  | { type: 'TRIGGER_REFLECTION'; payload: { reason: string } }
  | { type: 'REFLECTION_COMPLETE'; payload: ReflectionOutcome }
  | { type: 'ENTER_RESULTS' }
  | { type: 'END_SESSION' }
  | { type: 'NETWORK_CHANGE'; payload: { isOnline: boolean } }
  | { type: 'TICK'; payload: { elapsedMs: number } };

export interface StartSessionPayload {
  readonly moduleId: string;
  readonly profileId: string;
  readonly playerName: string;
  readonly playerAge: number;
  readonly ageGroup: AgeGroup;
  readonly language: string;
  readonly isPremium: boolean;
  readonly isDemo: boolean;
  readonly difficulty: DifficultyLevel;
  readonly maxQuestions: number;
}

// ─── REDUCER (Pure, deterministic) ───────────────────────────────────────────

const INITIAL_STATE: GameRuntimeState = {
  phase: 'idle',
  session: null,
  regulation: null,
  reflections: [],
  isPaused: false,
  isOnline: true,
  elapsedMs: 0,
};

/**
 * Pure reducer for the game runtime state machine.
 * No side effects — all I/O happens in the runtime hooks that dispatch.
 */
export function gameRuntimeReducer(
  state: GameRuntimeState,
  action: GameRuntimeAction,
): GameRuntimeState {
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...INITIAL_STATE,
        phase: 'regulation',
        session: {
          sessionId: generateSessionId(),
          ...action.payload,
        },
        isOnline: state.isOnline,
      };

    case 'REGULATION_COMPLETE':
      if (state.phase !== 'regulation') return state;
      return { ...state, phase: 'playing', regulation: action.payload };

    case 'ENTER_PLAYING':
      return { ...state, phase: 'playing' };

    case 'PAUSE_SESSION':
      return { ...state, isPaused: true };

    case 'RESUME_SESSION':
      return { ...state, isPaused: false };

    case 'TRIGGER_REFLECTION':
      if (state.phase !== 'playing') return state;
      return { ...state, phase: 'reflection' };

    case 'REFLECTION_COMPLETE':
      if (state.phase !== 'reflection') return state;
      return {
        ...state,
        phase: 'playing',
        reflections: [...state.reflections, action.payload],
      };

    case 'ENTER_RESULTS':
      return { ...state, phase: 'results' };

    case 'END_SESSION':
      return { ...INITIAL_STATE, isOnline: state.isOnline };

    case 'NETWORK_CHANGE':
      return { ...state, isOnline: action.payload.isOnline };

    case 'TICK':
      return { ...state, elapsedMs: action.payload.elapsedMs };

    default:
      return state;
  }
}

export { INITIAL_STATE };

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function generateSessionId(): string {
  return `ses_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
