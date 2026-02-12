/**
 * AttemptService
 *
 * Canonical rule (Blueprint v3.1): attempts tracked per scenario instance.
 * - Attempts reset when scenario changes.
 * - Reflection gate activates on attempt 4+ (triggersAfter=3).
 */

export type AttemptState = {
  scenarioId: string;
  attempts: number;
};

export const AttemptService = {
  /** Creates a new attempt state for a scenario (attempts=0). */
  init(scenarioId: string): AttemptState {
    return { scenarioId, attempts: 0 };
  },

  /** Resets attempts to 0 (e.g., when moving to a new scenario). */
  reset(state: AttemptState, scenarioId: string): AttemptState {
    return { scenarioId, attempts: 0 };
  },

  /** Increments attempts by 1. */
  increment(state: AttemptState): AttemptState {
    return { ...state, attempts: state.attempts + 1 };
  },

  /** Reflection gate should show when attempts >= triggersAfter + 1 (i.e., 4+). */
  shouldShowReflectionGate(attempts: number, triggersAfter: number): boolean {
    return attempts >= triggersAfter + 1;
  },
} as const;

export default AttemptService;
