/**
 * SessionShell — The universal session wrapper component.
 *
 * Every game module is rendered INSIDE this shell. The shell handles:
 *   1. Regulation anchor (Q1 — mandatory, no skip)
 *   2. Module rendering (the actual gameplay)
 *   3. Reflection gates (triggered by runtime)
 *   4. Results view (after session ends)
 *   5. Pause overlay (app backgrounded / session timeout)
 *   6. Offline indicator
 *
 * Modules never implement these concerns — they get them for free.
 *
 * @module @pequemente/runtime/SessionShell
 */

import React, { type ReactNode, Suspense, useCallback } from 'react';
import { useGameRuntime } from './useGameRuntime';
import type { RegulationState, ReflectionOutcome } from './types';
import type { StartSessionPayload } from './GameRuntime';

// ─── PROPS ────────────────────────────────────────────────────────────────────

export interface SessionShellProps {
  /** The module content (rendered during 'playing' phase). */
  children: ReactNode;

  /** Session configuration — provided by the module's entry point. */
  sessionConfig: StartSessionPayload;

  /** Custom regulation component (age-appropriate). Falls back to default. */
  RegulationComponent?: React.ComponentType<RegulationComponentProps>;

  /** Custom reflection component. Falls back to default. */
  ReflectionComponent?: React.ComponentType<ReflectionComponentProps>;

  /** Custom results component. Falls back to default. */
  ResultsComponent?: React.ComponentType<ResultsComponentProps>;

  /** Called when the session fully ends (user exits or completes). */
  onSessionEnd?: () => void;

  /** Called when user quits mid-session. */
  onQuit?: () => void;
}

export interface RegulationComponentProps {
  readonly ageGroup: string;
  readonly playerName: string;
  readonly onComplete: (state: RegulationState) => void;
}

export interface ReflectionComponentProps {
  readonly ageGroup: string;
  readonly reason: string;
  readonly sessionContext: StartSessionPayload;
  readonly onComplete: (outcome: ReflectionOutcome) => void;
}

export interface ResultsComponentProps {
  readonly sessionContext: StartSessionPayload;
  readonly regulation: RegulationState | null;
  readonly reflections: readonly ReflectionOutcome[];
  readonly elapsedMs: number;
  readonly onPlayAgain: () => void;
  readonly onGoHome: () => void;
}

// ─── DEFAULT FALLBACK COMPONENTS ──────────────────────────────────────────────

function DefaultRegulation({ onComplete }: RegulationComponentProps) {
  // Minimal fallback — real apps provide age-appropriate RegulationAnchor
  const handleComplete = useCallback(() => {
    onComplete({
      score: 2,
      technique: 'box-breathing',
      durationMs: 10000,
      completedAt: Date.now(),
    });
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <p className="text-lg mb-4">Take a deep breath...</p>
      <button
        onClick={handleComplete}
        className="px-6 py-3 bg-blue-500 text-white rounded-xl text-lg min-w-[48px] min-h-[48px]"
      >
        I&apos;m ready
      </button>
    </div>
  );
}

function DefaultReflection({ onComplete }: ReflectionComponentProps) {
  const handleContinue = useCallback(() => {
    onComplete({
      promptId: 'default',
      type: 'metacognition',
      durationMs: 3000,
      skipped: false,
    });
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <p className="text-lg mb-4">Let&apos;s think about what you just learned...</p>
      <button
        onClick={handleContinue}
        className="px-6 py-3 bg-green-500 text-white rounded-xl text-lg min-w-[48px] min-h-[48px]"
      >
        Continue
      </button>
    </div>
  );
}

function DefaultResults({ onGoHome }: ResultsComponentProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <h2 className="text-2xl font-bold mb-4">Session Complete!</h2>
      <button
        onClick={onGoHome}
        className="px-6 py-3 bg-purple-500 text-white rounded-xl text-lg min-w-[48px] min-h-[48px]"
      >
        Done
      </button>
    </div>
  );
}

function PauseOverlay() {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 text-center">
        <p className="text-xl font-semibold">Session Paused</p>
        <p className="text-gray-500 mt-2">Waiting for you to come back...</p>
      </div>
    </div>
  );
}

function OfflineIndicator() {
  return (
    <div className="fixed top-0 left-0 right-0 bg-amber-500 text-white text-center py-1 text-sm z-40">
      Offline — your progress is saved locally
    </div>
  );
}

// ─── SESSION SHELL COMPONENT ──────────────────────────────────────────────────

/**
 * SessionShell wraps any module and provides the standard session lifecycle.
 *
 * Phase flow:
 *   idle → regulation → playing → [reflection ↔ playing] → results → idle
 */
export function SessionShell({
  children,
  sessionConfig,
  RegulationComponent = DefaultRegulation,
  ReflectionComponent = DefaultReflection,
  ResultsComponent = DefaultResults,
  onSessionEnd,
  onQuit,
}: SessionShellProps) {
  const runtime = useGameRuntime();
  const { state } = runtime;

  // Auto-start session when shell mounts with config
  React.useEffect(() => {
    if (state.phase === 'idle' && sessionConfig) {
      runtime.startSession(sessionConfig);
    }
    // Only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRegulationComplete = useCallback((result: RegulationState) => {
    runtime.completeRegulation(result);
  }, [runtime]);

  const handleReflectionComplete = useCallback((outcome: ReflectionOutcome) => {
    runtime.completeReflection(outcome);
  }, [runtime]);

  const handlePlayAgain = useCallback(() => {
    runtime.startSession(sessionConfig);
  }, [runtime, sessionConfig]);

  const handleGoHome = useCallback(() => {
    runtime.endSession();
    onSessionEnd?.();
  }, [runtime, onSessionEnd]);

  // Render based on phase
  return (
    <div className="relative min-h-screen">
      {/* Offline indicator */}
      {!state.isOnline && <OfflineIndicator />}

      {/* Pause overlay */}
      {state.isPaused && <PauseOverlay />}

      {/* Phase-based rendering */}
      {state.phase === 'regulation' && state.session && (
        <RegulationComponent
          ageGroup={state.session.ageGroup}
          playerName={state.session.playerName}
          onComplete={handleRegulationComplete}
        />
      )}

      {state.phase === 'playing' && (
        <Suspense fallback={<LoadingState />}>
          {children}
        </Suspense>
      )}

      {state.phase === 'reflection' && state.session && (
        <ReflectionComponent
          ageGroup={state.session.ageGroup}
          reason="adaptive"
          sessionContext={sessionConfig}
          onComplete={handleReflectionComplete}
        />
      )}

      {state.phase === 'results' && (
        <ResultsComponent
          sessionContext={sessionConfig}
          regulation={state.regulation}
          reflections={state.reflections}
          elapsedMs={state.elapsedMs}
          onPlayAgain={handlePlayAgain}
          onGoHome={handleGoHome}
        />
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-pulse text-gray-400 text-lg">Loading...</div>
    </div>
  );
}
