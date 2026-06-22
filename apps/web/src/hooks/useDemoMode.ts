/**
 * useDemoMode.ts — React hook wrapping the demo-mode service.
 * ─────────────────────────────────────────────────────────────────────────────
 * Returns stable, memoised values. Components never call the service directly.
 * Zero localStorage reads in JSX.
 *
 * Cyclomatic Complexity : 1
 * Cognitive  Complexity : 0
 */

import { useMemo } from 'react';
import {
  isDemoMode,
  getDemoRole,
  getDemoAge,
} from '@/services/demo/demoModeService';

export interface DemoModeState {
  readonly isInDemoMode: boolean;
  readonly demoRole: string | undefined;
  readonly demoAge: number;
}

export function useDemoMode(): DemoModeState {
  return useMemo(
    () => ({
      isInDemoMode: isDemoMode(),
      demoRole:     getDemoRole(),
      demoAge:      getDemoAge(),
    }),
    [], // computed once per mount; demo state is set before this renders
  );
}

