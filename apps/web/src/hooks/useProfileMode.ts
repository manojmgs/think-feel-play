/**
 * useProfileMode.ts — Manages select / create mode toggle.
 * ─────────────────────────────────────────────────────────────────────────────
 * Extracts the "auto-switch to select when profiles load for the first time"
 * side-effect OUT of the component body so the component renders pure state.
 *
 * SOLID  — Single Responsibility: owns only the profile mode lifecycle.
 * KISS   — Two states, one guarded transition.
 *
 * Cyclomatic Complexity : 2
 * Cognitive  Complexity : 1
 */

import { useState, useEffect } from 'react';

export type ProfileMode = 'select' | 'create';

export function useProfileMode(profileCount: number) {
  const [mode, setMode] = useState<ProfileMode>(
    profileCount > 0 ? 'select' : 'create',
  );
  const [initialised, setInitialised] = useState(false);

  // Auto-switch once when profiles first arrive asynchronously.
  useEffect(() => {
    if (!initialised && profileCount > 0) {
      setMode('select');
      setInitialised(true);
    }
  }, [profileCount, initialised]);

  return { mode, setMode } as const;
}

