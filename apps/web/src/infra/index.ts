/**
 * Infra barrel — all adapter implementations.
 *
 * These implement the port interfaces from @pequemente/shared/ports/.
 * Wired in bootstrap.ts (composition root).
 */

export { SupabaseAuthAdapter } from './SupabaseAuthAdapter';
export { WebSpeechTTSAdapter } from './WebSpeechTTSAdapter';
export { TTSFallbackChainAdapter } from './TTSFallbackChainAdapter';
export { MasteryStoreAdapter } from './MasteryStoreAdapter';
export { AnalyticsSinkAdapter } from './AnalyticsSinkAdapter';

// Re-export existing _platform adapters for convenience
export {
  BrowserLocalStorageAdapter,
  browserStorage,
} from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

export {
  InMemoryEventBus,
  eventBus,
} from '@/components/game/_platform/infra/InMemoryEventBus';

export {
  AnalyticsAdapter,
  analyticsAdapter,
} from '@/components/game/_platform/infra/AnalyticsAdapter';

// Offline-first adapters (Phase 5)
export {
  IndexedDbProfileStoreAdapter,
  IndexedDbPendingActionsQueueAdapter,
  ConnectivityAdapter,
  SyncEngineAdapter,
  DefaultSyncActionHandler,
} from './offline';

