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

// ── Session sequencing rules (Phase 1) ──────────────────────────────────────
export {
  SESSION_MAX_QUESTIONS,
  INITIAL_SESSION_STATE,
  isEligibleForSlot,
  pickNextQuestion,
  advanceSequenceState,
  isSessionComplete,
} from './sessionRules';
export type { SessionSequenceState } from './sessionRules';

// ── Reflection gate (Phase 2) ───────────────────────────────────────────────
export {
  evaluateReflectionGate,
  buildGateLanguage,
  captureReflectionEvent,
} from './reflectionGate';
export type {
  GateExit,
  ReflectionGateInput,
  ReflectionGateOutput,
  ReflectionGateLanguage,
  ReflectionEvent,
} from './reflectionGate';

// ── Gamification config (Phase 3) ───────────────────────────────────────────
export {
  GAMIFICATION_CONFIG,
} from './gamificationConfig';
export type { AgeBandGamificationConfig } from './gamificationConfig';

// ── Session continuity manager ──────────────────────────────────────────────
export {
  createInitialEQProgress,
  resumeOrStartSession,
  assignSet,
  recordAnswer,
  isSetMastered,
  getRemainingInSet,
  serializeEQProgress,
  deserializeEQProgress,
  getStorageKey,
} from './sessionContinuity';
export type { EQSessionProgress } from './sessionContinuity';

// ── Question set priority & override engine ─────────────────────────────────
export {
  resolveSetPriority,
  selectNextSet,
  mergeSystemAndCustomSets,
  validateCustomSet,
  validateChoiceCount,
  getEffectivePriority,
} from './questionSetPriority';
export type { SetValidationResult } from './questionSetPriority';
