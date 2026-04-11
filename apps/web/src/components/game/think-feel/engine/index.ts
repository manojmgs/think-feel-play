/**
 * Think-Feel — Engine barrel.
 *
 * Re-exports pure domain logic from game/domain/.
 * State machine, defaults, mode mapping, unlocked levels persistence.
 */

// ── State machine ───────────────────────────────────────────────────────────
export {
  initialGamePhase,
  reduceGamePhase,
} from '../../domain/gamePhaseMachine';

export type {
  GamePhaseEvent,
} from '../../domain/gamePhaseMachine';

// ── Defaults ────────────────────────────────────────────────────────────────
export {
  initialSkillTotals,
  createInitialPlayerStats,
} from '../../domain/thinkFeelDefaults';

// ── Mode mapping ────────────────────────────────────────────────────────────
export {
  mapGameModeToEventMode,
} from '../../domain/gameModeMapping';

export type {
  GameModeEventMode,
} from '../../domain/gameModeMapping';

// ── Unlocked levels ─────────────────────────────────────────────────────────
export {
  defaultUnlockedLevels,
  parseUnlockedLevels,
  serializeUnlockedLevels,
  loadUnlockedLevels,
  persistUnlockedLevels,
  unlockLevelInStore,
  createUnlockedLevelsRepository,
} from '../../domain/unlockedLevelsRepository';

export type {
  UnlockedLevels,
} from '../../domain/unlockedLevelsRepository';

// ── Age-band gate (MODULE_BIBLE §4 — required export) ────────────────────────
export {
  LEVEL_MIN_AGE,
  isLevelAllowed,
} from './ageBand';

export type { DifficultyLevel } from '@/data/contentTemplates';

// ── Reflection ──────────────────────────────────────────────────────────────
export {
  persistThenReflect,
} from '../../reflection/reflectAfterPersist';

