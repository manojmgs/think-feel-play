/**
 * App-level composition for the Reflection bounded context.
 *
 * Wires the durable IndexedDB text adapter → consent guard → ReflectionService.
 * UI consumes the returned ReflectionService only; it never touches IndexedDB,
 * consent, or purge mechanics directly.
 *
 * Phase A policy is conservative + temporary: local IndexedDB text capture is
 * allowed; cloud + AI stay off; analytics is independent and never gates text.
 * FUTURE (Phase B): replace StaticReflectionPolicyProvider with a real
 * consent-backed provider (per-child cloud consent dual-gate, §6).
 */

import {
  ReflectionService,
  ConsentGuardedStore,
  StaticReflectionPolicyProvider,
  createDefaultPolicy,
} from '@pequemente/reflection';
import { IndexedDbReflectionTextStoreAdapter } from '@/infra/offline/IndexedDbReflectionTextStoreAdapter';

let singleton: ReflectionService | null = null;

/** Compose the shared local-only ReflectionService (one per app session). */
export function getReflectionService(): ReflectionService {
  if (!singleton) {
    const policy = new StaticReflectionPolicyProvider(createDefaultPolicy(true));
    const store = new ConsentGuardedStore(new IndexedDbReflectionTextStoreAdapter(), policy);
    singleton = new ReflectionService(store);
  }
  return singleton;
}
