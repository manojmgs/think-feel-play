/**
 * usePinGatedAction.ts — PIN-dialog state machine.
 * ─────────────────────────────────────────────────────────────────────────────
 * Replaces 3 correlated state variables (showParentPinPrompt, pendingAction,
 * pinVerifiedForCreate) with a single closed state machine.
 *
 * SOLID  — Single Responsibility: owns only the PIN dialog lifecycle.
 * DRY    — One copy of open/close/verify logic; used everywhere PIN is needed.
 * KISS   — Linear state transitions: idle → pending → (verified | cancelled).
 *
 * Cyclomatic Complexity : 1 per exported method
 * Cognitive  Complexity : 0
 */

import { useState, useCallback } from 'react';

export type PinAction = 'parent-portal' | 'create-profile';

interface PinGateState {
  readonly action: PinAction;
}

export interface PinGatedActionAPI {
  /** Whether the PIN dialog is currently open. */
  readonly promptOpen: boolean;
  /** The action pending verification (null when idle). */
  readonly pendingAction: PinAction | null;
  /** Opens the PIN dialog for the given action. */
  requestPin: (action: PinAction) => void;
  /** Closes the dialog without completing the action. */
  cancel: () => void;
  /**
   * Call when the user enters the correct PIN.
   * Returns the action that was pending so the caller can dispatch it,
   * then resets internal state to idle.
   */
  onVerified: () => PinAction | null;
}

export function usePinGatedAction(): PinGatedActionAPI {
  const [state, setState] = useState<PinGateState | null>(null);

  const requestPin = useCallback((action: PinAction): void => {
    setState({ action });
  }, []);

  const cancel = useCallback((): void => {
    setState(null);
  }, []);

  const onVerified = useCallback((): PinAction | null => {
    const action = state?.action ?? null;
    setState(null);
    return action;
  }, [state]);

  return {
    promptOpen:    state !== null,
    pendingAction: state?.action ?? null,
    requestPin,
    cancel,
    onVerified,
  };
}

