/**
 * Runtime barrel export.
 *
 * All runtime services and SDK hooks are accessible from here.
 *
 * @module @pequemente/runtime
 */

// Core runtime
export { gameRuntimeReducer, INITIAL_STATE } from './GameRuntime';
export type { GameRuntimeState, GameRuntimeAction, StartSessionPayload } from './GameRuntime';
export { useGameRuntime } from './useGameRuntime';
export type { UseGameRuntimeReturn } from './useGameRuntime';

// Session Shell
export { SessionShell } from './SessionShell';
export type {
  SessionShellProps,
  RegulationComponentProps,
  ReflectionComponentProps,
  ResultsComponentProps,
} from './SessionShell';

// Module Renderer
export { ModuleRenderer } from './ModuleRenderer';
export type { ModuleRendererProps } from './ModuleRenderer';

// Sub-runtimes
export {
  REGULATION_BY_AGE,
  getRegulationConfig,
  isValidRegulationResult,
  regulationToDifficultyMultiplier,
  detectRageTap,
} from './RegulationRuntime';

export {
  shouldTriggerReflection,
  selectReflectionType,
  getReflectionPrompt,
  scoreReflectionOutcome,
  REFLECTION_PROMPT_BANK,
} from './ReflectionRuntime';

export {
  PLATFORM_EVENTS,
  createTelemetryEvent,
  stripPII,
  isEventAllowed,
} from './TelemetryRuntime';

export {
  DEFAULT_OFFLINE_CONFIG,
  createWriteOperation,
  calculateRetryDelay,
  shouldRetry,
  sessionSnapshotKey,
  isSessionResumable,
  isCacheValid,
  getSyncDisplayStatus,
} from './OfflineRuntime';

export {
  detectDeviceProfile,
  getAnimationBudget,
  getLayoutContract,
  ANIMATION_BUDGETS,
  MIN_TOUCH_TARGETS,
  MAX_UI_ITEMS,
  MAX_PROMPT_LENGTH,
  FEEDBACK_TIMING,
  requestPortraitLock,
} from './MobileRuntime';

// Types
export type {
  ModulePhase,
  RegulationState,
  RegulationTechnique,
  SessionContext,
  DifficultyLevel,
  ReflectionTrigger,
  ReflectionPrompt,
  ReflectionOutcome,
  TelemetryEvent,
  NetworkState,
  PendingAction,
  DeviceProfile,
  AnimationBudget,
  ModuleContentSchema,
  ModuleRuntimeConfig,
} from './types';

// Module SDK (re-export)
export {
  useModuleSession,
  useModuleTelemetry,
  useModuleReflection,
  useModuleOffline,
  useModuleAge,
  useModuleMobile,
  useModuleTTS,
  useModuleAccessibility,
} from './sdk';
