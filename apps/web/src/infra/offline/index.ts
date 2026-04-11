/**
 * Barrel export for offline-first infrastructure adapters.
 */

export { IndexedDbProfileStoreAdapter } from './IndexedDbProfileStoreAdapter';
export { IndexedDbPendingActionsQueueAdapter } from './IndexedDbPendingActionsQueueAdapter';
export { ConnectivityAdapter } from './ConnectivityAdapter';
export { SyncEngineAdapter, DefaultSyncActionHandler } from './SyncEngineAdapter';
export type { SyncActionHandler } from './SyncEngineAdapter';

