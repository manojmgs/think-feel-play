/**
 * useSessionSyncLifecycle — Manages SessionEngine parallel sync lifecycle.
 *
 * Phase 3 migration: runs SessionEngine IN PARALLEL with legacy game flow.
 * Automatically starts a session when entering a playing phase and ends it
 * when leaving. Idempotent — will not start twice.
 *
 * SRP: ONLY manages session start/end lifecycle. No answer handling.
 */
import { useEffect, useRef } from 'react';
import type { UseSessionEngineSyncReturn } from '@/hooks/useSessionEngineSync';
import type { GameModeId, DifficultyLevel } from '@/data/contentTemplates';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';
import { getCurrentProfileId } from '@/services/game/UnifiedSessionService';

/** Phases considered "active gameplay" for session tracking. */
const PLAYING_PHASES = new Set([
  'playing', 'consequence-playing', 'scenario-playing',
]);

/** Phases that signal a session has ended. */
const ENDING_PHASES = new Set([
  'review', 'results', 'mode-select', 'profile',
]);

export interface SessionSyncConfig {
  readonly gamePhase: string;
  readonly gameMode: GameModeId;
  readonly profileId: string;
  readonly age: number;
  readonly language: string;
  readonly maxQuestions: number;
  readonly difficulty: DifficultyLevel;
}

/**
 * Binds SessionEngine lifecycle to the game phase.
 *
 * @param sessionSync - The SessionEngine sync hook instance
 * @param config - Current game configuration
 */
export function useSessionSyncLifecycle(
  sessionSync: UseSessionEngineSyncReturn,
  config: SessionSyncConfig,
): void {
  const startedRef = useRef(false);

  useEffect(() => {
    const isPlaying = PLAYING_PHASES.has(config.gamePhase);
    const isEnding = ENDING_PHASES.has(config.gamePhase);

    if (isPlaying && !startedRef.current) {
      startedRef.current = true;
      void sessionSync.onGameStart({
        moduleId: config.gameMode,
        profileId: getCurrentProfileId(config.profileId),
        age: config.age,
        ageGroup: resolveAgeGroup(config.age),
        language: config.language,
        maxQuestions: config.maxQuestions,
        initialDifficulty: config.difficulty,
      });
    }

    if (isEnding && startedRef.current) {
      startedRef.current = false;
      void sessionSync.onGameEnd();
    }
  }, [
    config.gamePhase,
    config.gameMode,
    config.profileId,
    config.age,
    config.language,
    config.maxQuestions,
    config.difficulty,
    sessionSync,
  ]);
}

