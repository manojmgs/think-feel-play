// @languagebee-mode
/**
 * SR bootstrap — the single, app-wide SRRepository instance for the Learn tab.
 *
 * Offline-first wiring (Decision D3: Learn tab ONLY — never Play):
 *   - local  → BrowserLocalStorageAdapter (sync, instant UI, canonical for now)
 *   - server → STUB. No `/sr-states` endpoint exists yet (deferred per §27).
 *       fetch  → resolves null  (no server snapshot → local cache stands)
 *       persist→ resolves false (→ SRRepository keeps states _syncStatus:'pending'
 *                in local cache; flushPendingMutations retries when a backend lands)
 *   - syncQueue → no-op. Pending states already live durably in local cache,
 *       so nothing is lost; real queue wiring arrives with the backend slice.
 *
 * When the backend lands, replace the two stub methods with real API calls and
 * the syncQueue no-op with the platform queue — no consumer changes required.
 */
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { SRRepository, createSRStoragePort } from './SRRepository';

const srStoragePort = createSRStoragePort({
  localAdapter: browserStorage,
  apiClient: {
    getSRStates: async () => null,
    putSRStates: async () => false,
  },
  enqueueSyncMutation: () => {
    // No-op: pending SR states persist in local cache until a backend exists.
  },
});

/** App-wide Learn-tab SR repository. Import this; never construct your own. */
export const srRepository = new SRRepository(srStoragePort);
