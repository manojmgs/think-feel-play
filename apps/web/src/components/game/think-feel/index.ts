/**
 * Think-Feel — Public API.
 *
 * Barrel export: default ThinkFeelGame component + public types + manifest.
 *
 * Note: ThinkFeelGame.tsx lives at game/ root (it's the root orchestrator).
 * This module wrapper provides the canonical import path for the registry.
 */
export { default, default as ThinkFeelGame } from '../ThinkFeelGame';
export { default as ThinkFeelGameShell } from '../ThinkFeelGameShell';
export { thinkFeelManifest } from './manifest';

export type {
  GamePhase,
  SkillKey,
  SkillTotals,
  PlayerStats,
  PlayerAnswer,
  GamePhaseEvent,
  GameModeEventMode,
  UnlockedLevels,
  KeyValueStoragePort,
} from './types';

