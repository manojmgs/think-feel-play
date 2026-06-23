import { storageService } from './storageService';
import { ApiClient } from '@/services/api/ApiClient';
import { toCloudProfilePayload } from '@/hooks/profile/cloudProfilePayload';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';
import { TOKENS } from '@/tokens';
// avoid circular import by not importing PlayerProfile from hooks
// lightweight profile shape used by the repository
type PlayerProfile = {
  id: string;
  synced?: boolean;
  serverId?: string;
  name?: string;
  avatar?: string;
  age?: number;
  createdAt?: string;
};

type PendingSyncItem = {
  id: string;
  type: 'create' | 'delete' | 'update';
  localId?: string; // for create/update
  payload?: Record<string, unknown>; // for create/update: { name, avatar, age } or update fields
  serverId?: string; // for delete/update (optional)
  createdAt: string;
};

// Pending record for profile-sync retry queue
type PendingProfileSync = {
  profileId: string;
  attemptCount: number;
  lastAttemptAt?: string;
  nextAttemptAt?: string;
  createdAt: string;
  lastError?: string | null;
  payloadHash?: string | null;
};

type BatchSyncResultItem = {
  profileId: string;
  success: boolean;
  permanent?: boolean;
  errorMessage?: string;
  serverProfile?: Record<string, unknown>;
};

type BatchSyncResult = {
  results: BatchSyncResultItem[];
};

// Network sync handler should be registered by network layer; repository stays agnostic of networking
type NetworkSyncHandler = {
  syncBatch: (profiles: PlayerProfile[]) => Promise<BatchSyncResult>;
};

const STORAGE_KEY = 'thinkfeel_profiles';
const SESSIONS_KEY = 'thinkfeel_sessions';
const DEVICE_KEY = 'thinkfeel_device_id';
const LAST_SYNC_KEY = 'thinkfeel_profiles_last_sync';
const PENDING_SYNC_KEY = 'thinkfeel_profiles_pending_sync';
const OFFLINE_PROFILE_MIRROR_IDS_KEY = 'thinkfeel_profiles_offline_mirror_ids';

// Server ids deleted locally but awaiting confirmed server deletion.
const DELETED_TOMBSTONES_KEY = 'thinkfeel_profiles_deleted_tombstones';

// separate persisted queue for profile retry records
const PENDING_PROFILES_RETRY_KEY = 'thinkfeel_profiles_pending_retry';

// Retry defaults
const DEFAULT_AUTO_RETRY_MS = 60_000; // 1 minute
const MAX_BATCH_SIZE = 25;
const MAX_ATTEMPTS = 5;
const BASE_BACKOFF_MS = 1000; // base for exponential backoff

// In-memory runtime state
let networkSyncHandler: NetworkSyncHandler | null = null;
let autoRetryTimer: ReturnType<typeof setInterval> | null = null;
let isProcessing = false;
let offlineProfileMirrorQueue: Promise<void> = Promise.resolve();

function normalizeStoredProfiles(value: PlayerProfile[] | null): PlayerProfile[] {
  return (value || []).filter(isPersistableProfile);
}

function isPersistableProfile(profile: PlayerProfile): boolean {
  return hasText(profile.id) && hasText(profile.name) && hasText(profile.avatar);
}

function hasText(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

function queueOfflineProfileMirror(profiles: PlayerProfile[]): void {
  const snapshot = profiles.map((profile) => ({ ...profile }));
  offlineProfileMirrorQueue = offlineProfileMirrorQueue
    .catch(() => undefined)
    .then(async () => {
      await syncProfilesToOfflineStore(snapshot);
    });
}

async function syncProfilesToOfflineStore(profiles: PlayerProfile[]): Promise<void> {
  if (!ServiceContainer.has(TOKENS.OfflineProfileStore)) {
    return;
  }

  let store: IOfflineProfileStore;
  try {
    store = ServiceContainer.resolve<IOfflineProfileStore>(TOKENS.OfflineProfileStore);
  } catch {
    return;
  }

  if (!store.isAvailable()) {
    return;
  }

  const existingProfiles = await store.getAll();
  const existingByUid = new Map(existingProfiles.map((profile) => [profile.uid, profile] as const));
  const previousMirroredIds = new Set(storageService.getItem<string[]>(OFFLINE_PROFILE_MIRROR_IDS_KEY) || []);
  const fallbackByFingerprint = buildOfflineFallbackMap(existingProfiles, previousMirroredIds);
  const nextMirroredIds: string[] = [];

  for (const profile of normalizeStoredProfiles(profiles)) {
    const uid = String(profile.id);
    nextMirroredIds.push(uid);

    const existing = existingByUid.get(uid) ?? fallbackByFingerprint.get(getPlayerProfileFingerprint(profile));
    await store.upsert(buildOfflineProfile(profile, existing));
  }

  const nextMirroredIdSet = new Set(nextMirroredIds);
  for (const previousId of previousMirroredIds) {
    if (!nextMirroredIdSet.has(previousId)) {
      await store.delete(previousId);
    }
  }

  storageService.setItem(OFFLINE_PROFILE_MIRROR_IDS_KEY, nextMirroredIds);
}

function buildOfflineFallbackMap(
  profiles: OfflineProfile[],
  mirroredIds: Set<string>,
): Map<string, OfflineProfile> {
  const map = new Map<string, OfflineProfile>();

  for (const profile of profiles) {
    if (!mirroredIds.has(profile.uid)) {
      continue;
    }

    map.set(getOfflineProfileFingerprint(profile), profile);
  }

  return map;
}

function buildOfflineProfile(profile: PlayerProfile, existing?: OfflineProfile): OfflineProfile {
  const now = Date.now();

  return {
    uid: String(profile.id),
    profile: {
      name: readRequiredText(profile.name, existing?.profile.name),
      avatar: readRequiredText(profile.avatar, existing?.profile.avatar),
      age: typeof profile.age === 'number' ? profile.age : existing?.profile.age ?? 6,
      language: existing?.profile.language ?? 'en',
      role: existing?.profile.role ?? 'kid',
    },
    parentEmail: existing?.parentEmail ?? null,
    consent: existing?.consent ?? false,
    ftueCompleted: existing?.ftueCompleted ?? true,
    createdAt: existing?.createdAt ?? readCreatedAt(profile.createdAt, now),
    updatedAt: now,
  };
}

function getPlayerProfileFingerprint(profile: PlayerProfile): string {
  return [
    normalizeLowerText(profile.name),
    normalizeText(profile.avatar),
    typeof profile.age === 'number' ? String(profile.age) : '',
  ].join('|');
}

function getOfflineProfileFingerprint(profile: OfflineProfile): string {
  return [
    normalizeLowerText(profile.profile.name),
    normalizeText(profile.profile.avatar),
    String(profile.profile.age),
  ].join('|');
}

function normalizeLowerText(value: unknown): string {
  return normalizeText(value).toLowerCase();
}

function normalizeText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function readRequiredText(value: unknown, fallback: string | undefined): string {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }

  if (typeof fallback === 'string' && fallback.trim().length > 0) {
    return fallback;
  }

  return '';
}

function readCreatedAt(value: string | undefined, fallback: number): number {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return fallback;
  }

  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const playerRepository = {
  getProfiles: (): PlayerProfile[] => {
    return normalizeStoredProfiles(storageService.getItem<PlayerProfile[]>(STORAGE_KEY));
  },

  saveProfiles: (profiles: PlayerProfile[]): void => {
    const normalized = normalizeStoredProfiles(profiles);
    storageService.setItem(STORAGE_KEY, normalized);
    queueOfflineProfileMirror(normalized);
  },

  getSessions: (): unknown[] => {
    return storageService.getItem<unknown[]>(SESSIONS_KEY) || [];
  },

  saveSessions: (sessions: unknown[]): void => {
    storageService.setItem(SESSIONS_KEY, sessions);
  },

  getDeviceId: (): string | null => {
    // Device ID is a simple string, not JSON
    return localStorage.getItem(DEVICE_KEY);
  },

  setDeviceId: (deviceId: string): void => {
    localStorage.setItem(DEVICE_KEY, deviceId);
  },

  // Last profiles sync timestamp (ISO string)
  getLastProfilesSync: (): string | null => {
    return localStorage.getItem(LAST_SYNC_KEY);
  },

  setLastProfilesSync: (iso: string): void => {
    localStorage.setItem(LAST_SYNC_KEY, iso);
  },

  // Return locally unsynced profiles (profiles with synced === false)
  getUnsyncedProfiles: (): PlayerProfile[] => {
    const profiles = normalizeStoredProfiles(storageService.getItem<PlayerProfile[]>(STORAGE_KEY));
    return profiles.filter(p => !(p as PlayerProfile).synced);
  },

  // Pending sync queue helpers
  getPendingSyncs: (): PendingSyncItem[] => {
    return storageService.getItem<PendingSyncItem[]>(PENDING_SYNC_KEY) || [];
  },

  savePendingSyncs: (items: PendingSyncItem[]): void => {
    storageService.setItem(PENDING_SYNC_KEY, items);
  },

  addPendingSync: (item: Omit<PendingSyncItem, 'id' | 'createdAt'>) : PendingSyncItem => {
    const list = storageService.getItem<PendingSyncItem[]>(PENDING_SYNC_KEY) || [];

    if (item.type === 'create' && item.localId) {
      const existingCreate = list.find((queued) => (
        queued.type === 'create' && String(queued.localId ?? '') === String(item.localId)
      ));
      if (existingCreate) {
        existingCreate.payload = item.payload;
        storageService.setItem(PENDING_SYNC_KEY, list);
        return existingCreate;
      }
    }

    const newItem: PendingSyncItem = {
      id: `pending_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
      ...item,
      createdAt: new Date().toISOString(),
    };
    list.push(newItem);
    storageService.setItem(PENDING_SYNC_KEY, list);
    return newItem;
  },

  removePendingSync: (id: string): void => {
    const list = storageService.getItem<PendingSyncItem[]>(PENDING_SYNC_KEY) || [];
    const filtered = list.filter(i => i.id !== id);
    storageService.setItem(PENDING_SYNC_KEY, filtered);
  },

  // Drop any queued create/update items for a given local profile id.
  // Used when a profile is deleted before its create/update ever reached the server,
  // so the sync queue cannot resurrect it.
  removePendingSyncByLocalId: (localId: string): void => {
    const list = storageService.getItem<PendingSyncItem[]>(PENDING_SYNC_KEY) || [];
    const filtered = list.filter(i => String(i.localId ?? '') !== String(localId));
    storageService.setItem(PENDING_SYNC_KEY, filtered);
  },

  // ----------------------
  // Deletion tombstones
  // ----------------------
  // Server ids of profiles that have been deleted locally but whose server
  // deletion has not yet been confirmed. Hydration filters these out so a
  // deleted child never resurrects from the cloud before the delete syncs.
  getDeletedTombstones: (): string[] => {
    return storageService.getItem<string[]>(DELETED_TOMBSTONES_KEY) || [];
  },

  addDeletedTombstone: (serverId: string): void => {
    if (!serverId) return;
    const list = storageService.getItem<string[]>(DELETED_TOMBSTONES_KEY) || [];
    if (!list.includes(serverId)) {
      list.push(serverId);
      storageService.setItem(DELETED_TOMBSTONES_KEY, list);
    }
  },

  removeDeletedTombstone: (serverId: string): void => {
    const list = storageService.getItem<string[]>(DELETED_TOMBSTONES_KEY) || [];
    storageService.setItem(DELETED_TOMBSTONES_KEY, list.filter((id) => id !== serverId));
  },

  // Cancel an in-flight/queued deletion (used by Undo): clears the tombstone and
  // drops any queued delete item for the server id so the profile can be restored.
  cancelPendingDeletion: (serverId: string): void => {
    if (!serverId) return;
    const tombstones = storageService.getItem<string[]>(DELETED_TOMBSTONES_KEY) || [];
    storageService.setItem(DELETED_TOMBSTONES_KEY, tombstones.filter((id) => id !== serverId));
    const pending = storageService.getItem<PendingSyncItem[]>(PENDING_SYNC_KEY) || [];
    storageService.setItem(
      PENDING_SYNC_KEY,
      pending.filter((i) => !(i.type === 'delete' && String(i.serverId ?? '') === String(serverId))),
    );
  },

  // Filter raw server rows, dropping any whose id is tombstoned (pending deletion).
  // Single chokepoint shared by every hydration/reconciliation path.
  filterTombstonedServerRows: <T extends Record<string, unknown>>(rows: T[]): T[] => {
    const tombstones = new Set(storageService.getItem<string[]>(DELETED_TOMBSTONES_KEY) || []);
    if (tombstones.size === 0) return rows;
    return rows.filter((row) => !tombstones.has(String(row.id)));
  },

  // ----------------------
  // Profile retry queue
  // ----------------------

  // low-level pending profile helpers
  getPendingProfileSyncs: (): PendingProfileSync[] => {
    return storageService.getItem<PendingProfileSync[]>(PENDING_PROFILES_RETRY_KEY) || [];
  },

  savePendingProfileSyncs: (items: PendingProfileSync[]): void => {
    storageService.setItem(PENDING_PROFILES_RETRY_KEY, items);
  },

  // compute a compact hash for a profile payload to detect unchanged payloads
  _computePayloadHash: (payload: unknown): string => {
    try {
      const s = JSON.stringify(payload || {});
      // djb2
      let h = 5381;
      for (let i = 0; i < s.length; i++) {
        h = ((h << 5) + h) + s.charCodeAt(i);
        h = h & h; // force 32bit
      }
      return (h >>> 0).toString(36);
    } catch {
      return '';
    }
  },

  // Enqueue a single profile for retry sync. Deduplicates by profileId. If force is true, resets attempts.
  enqueueProfileForSync: (profileId: string, force: boolean = false): void => {
    const queue = storageService.getItem<PendingProfileSync[]>(PENDING_PROFILES_RETRY_KEY) || [];
    const existing = queue.find(q => q.profileId === profileId);
    const profiles = normalizeStoredProfiles(storageService.getItem<PlayerProfile[]>(STORAGE_KEY));
    const profile = profiles.find(p => (p as PlayerProfile).id === profileId) as PlayerProfile | undefined;
    const payloadHash = profile ? (playerRepository._computePayloadHash(profile)) : null;

    if (existing) {
      // update payload hash and optionally reset attempts
      existing.payloadHash = payloadHash;
      if (force) {
        existing.attemptCount = 0;
        existing.nextAttemptAt = undefined;
        existing.lastError = null;
      }
    } else {
      const rec: PendingProfileSync = {
        profileId,
        attemptCount: 0,
        createdAt: new Date().toISOString(),
        payloadHash,
        lastError: null
      };
      queue.push(rec);
    }

    storageService.setItem(PENDING_PROFILES_RETRY_KEY, queue);
  },

  // Returns count of pending profile syncs
  getPendingProfileSyncCount: (): number => {
    const queue = storageService.getItem<PendingProfileSync[]>(PENDING_PROFILES_RETRY_KEY) || [];
    return queue.length;
  },

  // Register the network sync handler (network layer should provide an implementation)
  registerNetworkSyncHandler: (handler: NetworkSyncHandler): void => {
    networkSyncHandler = handler;
  },

  // Attempt to sync a single batch of pending profiles (up to MAX_BATCH_SIZE)
  syncPendingBatch: async (): Promise<BatchSyncResult> => {
    if (isProcessing) {
      return { results: [] };
    }
    isProcessing = true;
    try {
      const now = Date.now();
      let queue = storageService.getItem<PendingProfileSync[]>(PENDING_PROFILES_RETRY_KEY) || [];
      // select ready items
      const ready = queue
        .filter(q => !q.nextAttemptAt || new Date(q.nextAttemptAt).getTime() <= now)
        .sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        .slice(0, MAX_BATCH_SIZE);

      if (ready.length === 0) {
        return { results: [] };
      }

      // resolve profiles
      const profiles = normalizeStoredProfiles(storageService.getItem<PlayerProfile[]>(STORAGE_KEY));
      const batchProfiles: PlayerProfile[] = [];
      const idToRecord = new Map<string, PendingProfileSync>();

      for (const rec of ready) {
        const p = profiles.find(pp => (pp as PlayerProfile).id === rec.profileId);
        if (p) {
          batchProfiles.push(p);
          idToRecord.set(rec.profileId, rec);
        } else {
          // profile missing - treat as permanent failure and remove record
          queue = queue.filter(x => x.profileId !== rec.profileId);
        }
      }

      if (batchProfiles.length === 0) {
        // persist potential removals
        storageService.setItem(PENDING_PROFILES_RETRY_KEY, queue);
        return { results: [] };
      }

      if (!networkSyncHandler) {
        // no handler registered - bail
        return { results: batchProfiles.map(p => ({ profileId: (p as PlayerProfile).id, success: false, errorMessage: 'no_network_handler' })) };
      }

      // call handler
      let result: BatchSyncResult;
      try {
        result = await networkSyncHandler.syncBatch(batchProfiles);
      } catch (err) {
        // treat as transient batch failure - increment attempts and schedule backoff for all ready records
        const errMsg = err instanceof Error ? err.message : String(err);
        for (const rec of ready) {
          const q = queue.find(x => x.profileId === rec.profileId);
          if (q) {
            q.attemptCount = (q.attemptCount || 0) + 1;
            q.lastAttemptAt = new Date().toISOString();
            q.lastError = errMsg;
            const backoff = BASE_BACKOFF_MS * Math.pow(2, q.attemptCount - 1);
            q.nextAttemptAt = new Date(Date.now() + backoff).toISOString();
          }
        }
        storageService.setItem(PENDING_PROFILES_RETRY_KEY, queue);
        return { results: ready.map(r => ({ profileId: r.profileId, success: false, errorMessage: errMsg })) };
      }

      // process result items
      const resultsOut: BatchSyncResultItem[] = [];
      // update profiles copy
      const profilesCopy = profiles.slice();

      for (const res of result.results) {
        const rec = idToRecord.get(res.profileId);
        if (!rec) continue;

        if (res.success) {
          // mark profile as synced
          const idx = profilesCopy.findIndex(pp => (pp as PlayerProfile).id === res.profileId);
          if (idx !== -1) {
            const updated: PlayerProfile = { ...(profilesCopy[idx] as PlayerProfile), synced: true };
            // merge serverProfile if provided
            if (res.serverProfile) {
              Object.assign(updated, res.serverProfile);
            }
            profilesCopy[idx] = updated;
          }
          // remove pending record
          queue = queue.filter(x => x.profileId !== res.profileId);
          resultsOut.push({ profileId: res.profileId, success: true, serverProfile: res.serverProfile });
        } else {
          // failure
          const q = queue.find(x => x.profileId === res.profileId);
          if (q) {
            q.attemptCount = (q.attemptCount || 0) + 1;
            q.lastAttemptAt = new Date().toISOString();
            q.lastError = res.errorMessage || null;
            if (res.permanent || q.attemptCount >= MAX_ATTEMPTS) {
              // give up - remove
              queue = queue.filter(x => x.profileId !== res.profileId);
              resultsOut.push({ profileId: res.profileId, success: false, permanent: true, errorMessage: res.errorMessage });
            } else {
              const backoff = BASE_BACKOFF_MS * Math.pow(2, q.attemptCount - 1);
              q.nextAttemptAt = new Date(Date.now() + backoff).toISOString();
              resultsOut.push({ profileId: res.profileId, success: false, errorMessage: res.errorMessage });
            }
          }
        }
      }

      // persist updated profiles and queue
      storageService.setItem(STORAGE_KEY, profilesCopy);
      storageService.setItem(PENDING_PROFILES_RETRY_KEY, queue);

      return { results: resultsOut };
    } finally {
      isProcessing = false;
    }
  },

  // Sync all unsynced profiles at once: enqueue them and trigger a batch sync
  syncAllProfiles: async (): Promise<BatchSyncResult> => {
    const unsynced = playerRepository.getUnsyncedProfiles();
    for (const p of unsynced) {
      playerRepository.enqueueProfileForSync((p as PlayerProfile).id);
    }
    // process repeatedly until queue drains or no progress - but to avoid long blocking, we run one batch
    return await playerRepository.syncPendingBatch();
  },

  // Start periodic automatic retry. Idempotent.
  startAutoRetry: (intervalMs: number = DEFAULT_AUTO_RETRY_MS): void => {
    if (autoRetryTimer) return;
    autoRetryTimer = setInterval(() => {
      if (!isProcessing) {
        // fire and forget
        playerRepository.syncPendingBatch().catch(() => {});
      }
    }, intervalMs);
  },

  stopAutoRetry: (): void => {
    if (autoRetryTimer) {
      clearInterval(autoRetryTimer);
      autoRetryTimer = null;
    }
  },

  // utility: enqueue any unsynced profiles on startup
  enqueueUnsyncedOnStartup: (): void => {
    const unsynced = playerRepository.getUnsyncedProfiles();
    for (const p of unsynced) {
      playerRepository.enqueueProfileForSync((p as PlayerProfile).id, false);
    }
  }

};

// Define a type for the API response
interface ApiResponseItem {
  profileId: string;
  success: boolean;
  permanent?: boolean;
  errorMessage?: string;
  serverProfile?: Record<string, unknown>;
}

// Example network handler implementation
const realNetworkSyncHandler: NetworkSyncHandler = {
  syncBatch: async (profiles: PlayerProfile[]): Promise<BatchSyncResult> => {
    try {
      const result: ApiResponseItem[] = [];

      for (const profile of profiles) {
        const payload = toCloudProfilePayload(profile);
        if (!payload) {
          console.warn('[playerRepository] Skipping cloud profile sync for profile', String(profile.id));
          continue;
        }

        try {
          const response = profile.serverId
            ? await ApiClient.profiles.update(String(profile.serverId), payload)
            : await ApiClient.profiles.create(payload);

          result.push({
            profileId: String(profile.id),
            success: !response.error,
            permanent: response.status >= 400 && response.status < 500,
            errorMessage: response.error ?? undefined,
            serverProfile: response.data
              ? { synced: true, serverId: String((response.data as Record<string, unknown>).id ?? profile.serverId ?? '') }
              : undefined,
          });
        } catch (error) {
          console.warn('[playerRepository] Cloud profile sync failed for profile', String(profile.id), error);
          result.push({
            profileId: String(profile.id),
            success: false,
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      return {
        results: result.map((item: ApiResponseItem) => ({
          profileId: item.profileId,
          success: item.success,
          permanent: item.permanent,
          errorMessage: item.errorMessage,
          serverProfile: item.serverProfile,
        })),
      };
    } catch (error) {
      console.error('Failed to sync batch:', error);
      throw error;
    }
  },
};

// Register the real network handler
playerRepository.registerNetworkSyncHandler(realNetworkSyncHandler);
