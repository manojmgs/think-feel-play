/**
 * Platform Kernel — public API.
 *
 * This is the single import point for all platform-level types, interfaces,
 * ports, registry, and infrastructure adapters.
 *
 * Modules should import from here:
 *   import { type IEvaluator, type ModuleManifest, ModuleRegistry } from '../_platform';
 */

// ── Ports (interface-only) ──────────────────────────────────────────────────
export type {
  IStoragePort,
  IAnalyticsPort,
  IClockPort,
  ICloudSyncPort,
  ISessionPort,
  ISoundPort,
  IEventBusPort,
} from './ports';

// ── Module contract interfaces ──────────────────────────────────────────────
export type {
  IQuestionEngine,
  IEvaluator,
  IReflectionGate,
  IMasteryTracker,
  IGameModule,
} from './interfaces';

// ── Shared value types ──────────────────────────────────────────────────────
export type {
  AgeGroup,
  SkillPillar,
  CorePhase,
  ModulePhase,
  GamePhase,
  EvaluationResult,
  UnifiedSession,
  SessionOutcome,
  MasteryLevel,
  MasteryRecord,
} from './types';

export { resolveAgeGroup, ALL_AGE_GROUPS } from './types';
export { ALL_SKILL_PILLARS } from './types';

// ── Registry (Factory) ─────────────────────────────────────────────────────
export type { ModuleManifest, GameModuleProps } from './registry';
export { ModuleRegistry } from './registry';

// ── Base class (Template Method) ────────────────────────────────────────────
export { BaseGameModule } from './BaseGameModule';
export type { GameContext } from './BaseGameModule';

// ── Infrastructure adapters ─────────────────────────────────────────────────
export {
  BrowserLocalStorageAdapter,
  browserStorage,
  SystemClockAdapter,
  systemClock,
  AnalyticsAdapter,
  analyticsAdapter,
  InMemoryEventBus,
  eventBus,
} from './infra';

// ── Test doubles (only import in test files) ────────────────────────────────
// import { InMemoryStorageAdapter, FakeClockAdapter, SpyAnalyticsAdapter } from './_platform/infra/testDoubles';
