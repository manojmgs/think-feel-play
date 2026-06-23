/**
 * useProfileSync — Pending queue flush + weekly full-sync with server.
 *
 * Handles:
 * - Flushing pending create/update/delete operations from the queue
 * - Pulling server-authoritative profile list
 * - Reconciling with local state and writing back
 * - Rate-limiting to prevent 429 storms
 *
 * @module profile/useProfileSync
 */

import { useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { ApiClient } from '@/services/api/ApiClient';
import { playerRepository } from '@/services/storage/playerRepository';
import { UnifiedSessionService } from '@/services/game/UnifiedSessionService';
import type { PlayerProfile } from './types';
import { toPlayerProfile, fromPlayerProfile, getDeviceId } from './utils';
import { toCloudProfilePayload } from './cloudProfilePayload';
import type { ProfileIdentityActions } from './useProfileIdentity';

/** Minimum ms between sync calls */
const SYNC_COOLDOWN_MS = 10_000;

export interface UseProfileSyncOptions {
  identity: ProfileIdentityActions;
  setProfiles: (p: PlayerProfile[]) => void;
  setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void;
}

type PendingSyncItem = {
  id: string;
  type: 'create' | 'update' | 'delete';
  localId?: string;
  payload?: Record<string, unknown>;
  serverId?: string;
};

type SyncCounts = {
  createdCount: number;
  updatedCount: number;
  deletedCount: number;
};

type RawStoredProfile = {
  id: string;
  name?: string;
  avatar?: string;
  age?: number;
  synced?: boolean;
};

function getPendingSyncQueue(): PendingSyncItem[] {
  try {
    return playerRepository.getPendingSyncs() as PendingSyncItem[];
  } catch {
    return [];
  }
}

function getPendingCreateIds(queue: PendingSyncItem[]): Set<string> {
  return new Set(queue.filter((item) => item.type === 'create' && item.localId).map((item) => String(item.localId)));
}

function getServerIdForLocalProfile(localId?: string, fallbackProfiles?: PlayerProfile[]): string | null {
  if (!localId) return null;
  const directMatch = playerRepository.getProfiles().find((profile) => String((profile as { id?: unknown }).id) === String(localId));
  if (directMatch) return (directMatch as { serverId?: string }).serverId ?? null;

  const fallbackMatch = fallbackProfiles?.find((profile) => String(profile.id) === String(localId));
  return fallbackMatch?.serverId ?? null;
}

function buildServerProfiles(data: unknown[]): PlayerProfile[] {
  // Drop rows that are tombstoned (deleted locally, pending server-delete) so a
  // deleted child never resurrects from the cloud before the delete confirms.
  const rows = playerRepository.filterTombstonedServerRows(
    data.map((sp) => (sp ?? {}) as Record<string, unknown>),
  );
  return rows.map((s) => {
    const dob = typeof s.dob === 'string' && s.dob ? s.dob : (typeof s.date_of_birth === 'string' && s.date_of_birth ? s.date_of_birth : undefined);
    return {
      id: String(s.id),
      name: typeof s.name === 'string' ? s.name : '',
      avatar: typeof s.avatar === 'string' ? s.avatar : '',
      createdAt: (s.created_at as string) || new Date().toISOString(),
      deviceId: getDeviceId(),
      serverId: String(s.id),
      synced: true,
      dob,
      age: typeof s.age === 'number' ? s.age : undefined,
    } as PlayerProfile;
  }).filter((profile) => profile.name.trim().length > 0 && profile.avatar.trim().length > 0);
}

function enqueueUnsyncedProfiles(localProfiles: RawStoredProfile[], pendingCreateIds: Set<string>): void {
  for (const profile of localProfiles) {
    if (profile.synced) continue;
    const profileId = String(profile.id);
    if (pendingCreateIds.has(profileId)) continue;
    const payload = toCloudProfilePayload(profile);
    if (!payload) {
      console.warn('[useProfileSync] Skipping unsynced profile without explicit name', profileId);
      continue;
    }
    playerRepository.addPendingSync({ type: 'create', localId: profileId, payload });
    pendingCreateIds.add(profileId);
  }
}

function markCreatedProfileSynced(localId: string | undefined, data: unknown): void {
  const serverId = (data as Record<string, unknown> | null)?.id;
  if (!serverId || !localId) {
    return;
  }

  const merged = playerRepository.getProfiles().map((profile) => {
    const converted = toPlayerProfile(profile);
    return String(converted.id) === String(localId)
      ? { ...converted, synced: true, serverId: String(serverId), id: String(serverId) }
      : converted;
  });

  playerRepository.saveProfiles(
    merged.map(fromPlayerProfile) as unknown as { id: string; synced?: boolean; [key: string]: unknown }[],
  );
}

async function flushPendingSyncQueue(queue: PendingSyncItem[]): Promise<SyncCounts> {
  const counts: SyncCounts = { createdCount: 0, updatedCount: 0, deletedCount: 0 };

  for (const item of queue) {
    const payload = (item.payload ?? {}) as { name?: string; avatar?: string; age?: number; dob?: string };

    try {
      if (item.type === 'create') {
        const processed = await syncCreatePendingItem(item, payload);
        if (processed === 'break') break;
        if (processed === 'counted') counts.createdCount += 1;
        continue;
      }

      if (item.type === 'update') {
        const processed = await syncUpdatePendingItem(item, payload);
        if (processed === 'break') break;
        if (processed === 'counted') counts.updatedCount += 1;
        continue;
      }

      if (item.type === 'delete') {
        const processed = await syncDeletePendingItem(item);
        if (processed === 'break') break;
        if (processed === 'counted') counts.deletedCount += 1;
      }
    } catch (err) {
      console.warn('[useProfileSync] Pending item failed', item.id, err);
    }
  }

  return counts;
}

async function syncCreatePendingItem(
  item: PendingSyncItem,
  payload: { name?: string; avatar?: string; age?: number; dob?: string },
): Promise<'counted' | 'break' | 'skip'> {
  const cloudPayload = toCloudProfilePayload(payload);
  if (!cloudPayload) {
    console.warn('[useProfileSync] Skipping pending create without explicit name', String(item.localId ?? item.id));
    return 'skip';
  }

  const resp = await ApiClient.profiles.create(cloudPayload);
  if ((resp.status === 200 || resp.status === 201) && resp.data) {
    markCreatedProfileSynced(item.localId, resp.data);
    playerRepository.removePendingSync(item.id);
    return 'counted';
  }

  if (resp.status === 400 || resp.status === 409) {
    const message = String(resp.error ?? '').toLowerCase();
    if (message.includes('already exists') || message.includes('duplicate') || message.includes('maximum') || message.includes('limit')) {
      playerRepository.removePendingSync(item.id);
      return 'counted';
    }
  }

  if (resp.status === 401 || resp.status === 403) return 'break';
  return 'skip';
}

async function syncUpdatePendingItem(
  item: PendingSyncItem,
  payload: { name?: string; avatar?: string; age?: number; dob?: string },
): Promise<'counted' | 'break' | 'skip'> {
  const serverId = item.serverId || getServerIdForLocalProfile(item.localId);
  if (!serverId) return 'skip';

  const cloudPayload = toCloudProfilePayload(payload);
  if (!cloudPayload) {
    console.warn('[useProfileSync] Skipping pending update without explicit name', String(item.localId ?? item.id));
    return 'skip';
  }

  const resp = await ApiClient.profiles.update(String(serverId), cloudPayload);
  if (resp.status === 200) {
    playerRepository.removePendingSync(item.id);
    return 'counted';
  }

  if (resp.status === 401 || resp.status === 403) return 'break';
  return 'skip';
}

async function syncDeletePendingItem(item: PendingSyncItem): Promise<'counted' | 'break' | 'skip'> {
  const serverId = item.serverId || getServerIdForLocalProfile(item.localId);
  if (!serverId) {
    playerRepository.removePendingSync(item.id);
    return 'skip';
  }

  const resp = await ApiClient.profiles.delete(String(serverId));
  if (resp.status === 200 || resp.status === 404) {
    // Confirmed gone on the server — clear the retry item and the tombstone.
    playerRepository.removePendingSync(item.id);
    playerRepository.removeDeletedTombstone(String(serverId));
    return 'counted';
  }

  if (resp.status === 401 || resp.status === 403) return 'break';
  return 'skip';
}

async function runProfileSyncCycle(
  identity: ProfileIdentityActions,
  setProfiles: (p: PlayerProfile[]) => void,
  setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void,
  opts?: { force?: boolean },
): Promise<{ success: boolean; mergedCount?: number; skipped?: boolean; error?: string }> {
  const lastSync = playerRepository.getLastProfilesSync();
  if (!opts?.force && lastSync) {
    const diffDays = Math.floor((Date.now() - new Date(lastSync).getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) return { success: true, skipped: true };
  }

  const pendingQueue = getPendingSyncQueue();
  const pendingCreateLocalIds = getPendingCreateIds(pendingQueue);
  const counts = await flushPendingSyncQueue(pendingQueue);
  enqueueUnsyncedProfiles(playerRepository.getProfiles(), pendingCreateLocalIds);

  const resp = await ApiClient.profiles.list();
  if (!resp || resp.status >= 400 || !resp.data) {
    return { success: false, error: resp?.error || 'No data' };
  }

  const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);
  const reconciled = identity.reconcileLocalTempWithServer(localProfiles, buildServerProfiles(resp.data as unknown[]));
  identity.commitProfiles(reconciled, setProfiles, setCurrentProfile);
  playerRepository.setLastProfilesSync(new Date().toISOString());

  return { success: true, mergedCount: counts.createdCount + counts.updatedCount + counts.deletedCount };
}

/**
 * Returns a stable `syncProfilesWithServer` function that flushes
 * the pending queue and reconciles with the server.
 */
export function useProfileSync({ identity, setProfiles, setCurrentProfile }: UseProfileSyncOptions) {
  const { isAuthenticated } = useAuth();
  const inFlightRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  const syncProfilesWithServer = useCallback(async (opts?: { force?: boolean }) => {
    if (!isAuthenticated) return { skipped: true } as const;

    const now = Date.now();
    if (inFlightRef.current || (!opts?.force && now - lastSyncAtRef.current < SYNC_COOLDOWN_MS)) {
      return { skipped: true } as const;
    }
    inFlightRef.current = true;
    lastSyncAtRef.current = now;

    try {
      return await runProfileSyncCycle(identity, setProfiles, setCurrentProfile, opts);
    } catch (err) {
      console.warn('[useProfileSync] sync failed', err);
      return { success: false, error: (err as Error)?.message || 'Unknown' } as const;
    } finally {
      inFlightRef.current = false;
    }
  }, [identity, isAuthenticated, setProfiles, setCurrentProfile]);

  /** Sync + migrate legacy profile IDs in session records */
  const syncAndMigrate = useCallback(async (opts?: { force?: boolean }) => {
    const result = await syncProfilesWithServer(opts);
    try {
      UnifiedSessionService.migrateProfileIdsToServerIds(playerRepository.getProfiles());
    } catch { /* ignore */ }
    return result;
  }, [syncProfilesWithServer]);

  return { syncProfilesWithServer: syncAndMigrate };
}

