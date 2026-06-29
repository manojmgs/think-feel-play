/**
 * @pequemente/reflection — shared core abstraction for the Reflection Gate.
 *
 * Pure domain: types, age strategy, persistence port, Facade service, and a
 * consent-guard decorator + Null Object metadata store. Durable adapters
 * (IndexedDB, cloud) live in the app layer and implement {@link IReflectionStore}.
 */

export * from './types';
export * from './port';
export * from './strategy';
export * from './idempotency';
export { ReflectionService } from './service';
export { ConsentGuardedStore } from './consentGuard';
export type { RetentionPolicy } from './consentGuard';
export { MetadataOnlyStore } from './stores/metadataOnly';
