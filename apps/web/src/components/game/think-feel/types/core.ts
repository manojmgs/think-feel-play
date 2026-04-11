/**
 * Think-Feel — Module-owned types.
 *
 * Re-exports shared domain types from game/domain/ and adds module-specific types.
 * The domain/ folder remains at game/domain/ since it's the root orchestrator.
 */

// ── Re-export domain types ──────────────────────────────────────────────────
export type {
  GamePhase,
  SkillKey,
  SkillTotals,
  PlayerStats,
  PlayerAnswer,
} from '../../domain/thinkFeelTypes';

export type {
  GamePhaseEvent,
} from '../../domain/gamePhaseMachine';

export type {
  GameModeEventMode,
} from '../../domain/gameModeMapping';

export type {
  UnlockedLevels,
} from '../../domain/unlockedLevelsRepository';

// ── Re-export port interfaces ───────────────────────────────────────────────
export type {
  KeyValueStoragePort,
} from '../../domain/ports';

