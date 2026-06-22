// @languagebee-mode
/**
 * SRRepository — Server-First SR State Persistence
 *
 * Design principles applied:
 *   - Repository Pattern (GoF): single access point for ConceptSRState persistence.
 *   - DIP (SOLID): depends on SRStoragePort interface, never on concrete adapters.
 *   - SRP (SOLID): this class owns ONLY SR state persistence — no session logic.
 *   - Adapter Factory: createSRStoragePort() bridges existing infra to the port.
 *
 * Write path (instant UI, background server):
 *   1. Write to local cache immediately — UI never waits
 *   2. Attempt server write in background (fire-and-forget)
 *   3. On failure → enqueue in existing sync queue for retry
 *
 * Read path (server-first, local fallback):
 *   1. Return local cache immediately
 *   2. Fetch server in background — merge + update cache if server is newer
 *
 * ⚠️ Decision D3 (2026-04-13):
 *   Play tab MUST NOT call this repository.
 *   SRRepository is exclusively for the Learn tab.
 *   Play tab sessions use languageBeeProgressRepository only.
 *
 * ⚠️ Decision D4 (2026-04-13):
 *   This repository replaces the planned progressSyncService.ts from Phase 4.
 *   progressSyncService.ts is REMOVED from the migration plan file inventory.
 */

import {
  createInitialSRState,
  applySessionResults,
  buildSessionQueue,
  type BuildSessionQueueOutput,
} from '../engine/SREngine';

import type {
  ConceptSRState,
  Concept,
  TargetLanguage,
  SRStoragePort,
  SRSyncMutation,
  SRConceptResult,
} from '../types/spacedRepetition';

import type { AgeBand } from '@pequemente/shared/types/languagebee';
import { SR_SESSION_CONFIG_BY_AGE_BAND } from '../types/spacedRepetition';

// ── Storage key helpers ───────────────────────────────────────────────────────

const LOCAL_KEY_PREFIX = 'languagebee_sr_v1:';

function localCacheKey(profileId: string, language: TargetLanguage): string {
  return `${LOCAL_KEY_PREFIX}${profileId}:${language}`;
}

// ── Local cache operations (synchronous, always available) ────────────────────

function readLocalCache(
  storage: SRStoragePort,
  profileId: string,
  language: TargetLanguage,
): ConceptSRState[] {
  try {
    const raw = storage.local.getItem(localCacheKey(profileId, language));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ConceptSRState[]) : [];
  } catch {
    return [];
  }
}

function writeLocalCache(
  storage: SRStoragePort,
  profileId: string,
  language: TargetLanguage,
  states: ConceptSRState[],
): void {
  storage.local.setItem(localCacheKey(profileId, language), JSON.stringify(states));
}

/**
 * Merge server and local states.
 * Rule: server wins UNLESS local is 'pending' AND more recent.
 * Handles offline practice — local has unsent updates server hasn't seen yet.
 * CC = 4.
 */
function mergeStates(
  local: ConceptSRState[],
  server: ConceptSRState[],
): ConceptSRState[] {
  const merged = new Map<string, ConceptSRState>(server.map(s => [s.conceptId, s]));

  for (const l of local) {
    const existing = merged.get(l.conceptId);
    if (!existing) {
      merged.set(l.conceptId, l);
      continue;
    }
    const localNewer   = l.lastSeenAt > (existing.lastSeenAt ?? '');
    const localPending = l._syncStatus === 'pending';
    if (localPending && localNewer) {
      merged.set(l.conceptId, { ...l, _syncStatus: 'pending' });
    }
  }

  return Array.from(merged.values());
}

// ── Repository class ──────────────────────────────────────────────────────────

/**
 * Repository (GoF) for ConceptSRState persistence.
 *
 * All public methods are async. Reads return immediately from local cache
 * and fire background syncs — UI never blocks on network.
 */
export class SRRepository {
  constructor(private readonly storage: SRStoragePort) {}

  /**
   * Load SR states for a profile + language.
   * Returns local cache immediately; syncs from server in background.
   * UI re-renders when React state is updated by the background sync callback.
   */
  async loadSRStates(
    profileId: string,
    language: TargetLanguage,
  ): Promise<ConceptSRState[]> {
    const local = readLocalCache(this.storage, profileId, language);
    void this.syncFromServer(profileId, language, local);
    return local;
  }

  /**
   * Build a session queue for the Learn tab.
   * Delegates entirely to the pure SREngine.buildSessionQueue().
   */
  async buildSession(
    profileId: string,
    ageBand: AgeBand,
    language: TargetLanguage,
    availableConcepts: Concept[],
  ): Promise<BuildSessionQueueOutput> {
    const allSRStates = await this.loadSRStates(profileId, language);
    return buildSessionQueue({ profileId, ageBand, targetLanguage: language, allSRStates, availableConcepts });
  }

  /**
   * Record Learn session results.
   *
   * ⚠️ Decision D3: ONLY the Learn tab calls this.
   *   Play tab uses languageBeeProgressRepository.recordGameSession() instead.
   *
   * Flow:
   *   1. Apply results to current SR states (pure engine call)
   *   2. Write to local cache immediately — UI updates without waiting
   *   3. Attempt server write in background
   *   4. On server failure → enqueue mutations in sync queue
   */
  async recordSessionResults(
    profileId: string,
    language: TargetLanguage,
    results: SRConceptResult[],
  ): Promise<ConceptSRState[]> {
    const now          = new Date();
    const current      = readLocalCache(this.storage, profileId, language);
    const withDefaults = this.ensureStatesExist(current, results, profileId, language, now);
    const updated      = applySessionResults(results, withDefaults, now);

    writeLocalCache(this.storage, profileId, language, updated);
    void this.persistToServer(profileId, language, updated);

    return updated;
  }

  /**
   * Get mastery stats synchronously from local cache.
   * Used by parent dashboard and teacher reports — tolerate slight staleness.
   */
  getLocalMasteryStats(
    profileId: string,
    language: TargetLanguage,
  ): ConceptSRState[] {
    return readLocalCache(this.storage, profileId, language);
  }

  /**
   * Flush all pending mutations.
   * Called by the sync worker when connectivity is restored.
   */
  async flushPendingMutations(
    profileId: string,
    language: TargetLanguage,
  ): Promise<void> {
    const states = readLocalCache(this.storage, profileId, language);
    const hasPending = states.some(s => s._syncStatus === 'pending');
    if (hasPending) await this.persistToServer(profileId, language, states);
  }

  // ── Private helpers ─────────────────────────────────────────────────────────

  /** Ensure all concepts in results have an SR state (handles first-time concepts). */
  private ensureStatesExist(
    current: ConceptSRState[],
    results: SRConceptResult[],
    profileId: string,
    language: TargetLanguage,
    now: Date,
  ): ConceptSRState[] {
    const known = new Set(current.map(s => s.conceptId));
    const missing = results
      .filter(r => !known.has(r.conceptId))
      .map(r => createInitialSRState(profileId, r.conceptId, language, now));
    return [...current, ...missing];
  }

  /** Background server sync — merges server state into local cache. */
  private async syncFromServer(
    profileId: string,
    language: TargetLanguage,
    local: ConceptSRState[],
  ): Promise<void> {
    try {
      const server = await this.storage.server.fetchSRStates(profileId, language);
      if (!server) return;

      const merged = mergeStates(local, server).map(s => ({ ...s, _syncStatus: 'synced' as const }));
      writeLocalCache(this.storage, profileId, language, merged);
    } catch {
      // Offline — local cache stands
    }
  }

  /** Background server persistence with sync-queue fallback. */
  private async persistToServer(
    profileId: string,
    language: TargetLanguage,
    states: ConceptSRState[],
  ): Promise<void> {
    const pending = states.filter(s => s._syncStatus === 'pending');
    if (pending.length === 0) return;

    try {
      const ok = await this.storage.server.persistSRStates(profileId, pending);
      if (ok) {
        this.markAsSynced(profileId, language, pending);
      } else {
        this.enqueueForSync(profileId, language, pending);
      }
    } catch {
      this.enqueueForSync(profileId, language, pending);
    }
  }

  /** Mark successfully synced states in local cache. */
  private markAsSynced(
    profileId: string,
    language: TargetLanguage,
    synced: ConceptSRState[],
  ): void {
    const syncedIds = new Set(synced.map(s => s.conceptId));
    const current   = readLocalCache(this.storage, profileId, language);
    const updated   = current.map(s =>
      syncedIds.has(s.conceptId)
        ? { ...s, _syncStatus: 'synced' as const, _lastSyncedAt: new Date().toISOString() }
        : s,
    );
    writeLocalCache(this.storage, profileId, language, updated);
  }

  /** Enqueue one mutation per concept into the existing offline sync queue. */
  private enqueueForSync(
    profileId: string,
    language: TargetLanguage,
    states: ConceptSRState[],
  ): void {
    for (const state of states) {
      const mutation: SRSyncMutation = {
        type:            'sr_state_update',
        profileId,
        targetLanguage:  language,
        conceptId:       state.conceptId,
        payload:         state,
        enqueuedAt:      new Date().toISOString(),
        attemptCount:    0,
      };
      this.storage.syncQueue.enqueueMutation(mutation);
    }
  }
}

// ── Adapter Factory (GoF) ─────────────────────────────────────────────────────
//
// Bridges existing platform infrastructure to the SRStoragePort interface.
// Wire this ONCE in the app's DI layer (e.g., bootstrap.ts or providers/index.ts).
// All SR components receive SRRepository; they never import adapters directly.

/**
 * Create an SRStoragePort from existing platform infrastructure.
 *
 * @example
 * ```typescript
 * const srStoragePort = createSRStoragePort({
 *   localAdapter: new BrowserLocalStorageAdapter(),
 *   apiClient: {
 *     getSRStates: (profileId, lang) => api.get(`/sr-states/${profileId}/${lang}`),
 *     putSRStates: (profileId, states) => api.put(`/sr-states/${profileId}`, { states }),
 *   },
 *   enqueueSyncMutation: syncQueue.enqueue,
 * });
 * export const srRepository = new SRRepository(srStoragePort);
 * ```
 *
 * Required API endpoints:
 *   GET /sr-states/:profileId/:language  → ConceptSRState[] | null
 *   PUT /sr-states/:profileId            → { ok: boolean }
 *   Upsert rule: if incoming lastSeenAt > stored lastSeenAt, replace.
 */
export function createSRStoragePort(deps: {
  localAdapter: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
  };
  apiClient: {
    getSRStates(profileId: string, language: string): Promise<ConceptSRState[] | null>;
    putSRStates(profileId: string, states: ConceptSRState[]): Promise<boolean>;
  };
  enqueueSyncMutation: (mutation: SRSyncMutation) => void;
}): SRStoragePort {
  return {
    local: deps.localAdapter,
    server: {
      fetchSRStates:   (profileId, language) => deps.apiClient.getSRStates(profileId, language),
      persistSRStates: (profileId, states)   => deps.apiClient.putSRStates(profileId, states),
    },
    syncQueue: {
      enqueueMutation: deps.enqueueSyncMutation,
    },
  };
}

// ── Re-export config for consumers that need session config ───────────────────
export { SR_SESSION_CONFIG_BY_AGE_BAND };

