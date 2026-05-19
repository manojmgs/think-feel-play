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
import type { ProfileIdentityActions } from './useProfileIdentity';

/** Minimum ms between sync calls */
const SYNC_COOLDOWN_MS = 10_000;

export interface UseProfileSyncOptions {
  identity: ProfileIdentityActions;
  setProfiles: (p: PlayerProfile[]) => void;
  setCurrentProfile: (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void;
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
    if (inFlightRef.current) return { skipped: true } as const;
    if (!opts?.force && now - lastSyncAtRef.current < SYNC_COOLDOWN_MS) return { skipped: true } as const;
    inFlightRef.current = true;
    lastSyncAtRef.current = now;

    try {
      // Skip if last sync was recent (7 days) unless forced
      const lastSync = playerRepository.getLastProfilesSync();
      if (!opts?.force && lastSync) {
        const diffDays = Math.floor((Date.now() - new Date(lastSync).getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays < 7) return { skipped: true } as const;
      }

      // 1) Flush pending queue
      const pendingQueue = (() => { try { return playerRepository.getPendingSyncs(); } catch { return []; } })();
      let createdCount = 0;
      let updatedCount = 0;
      let deletedCount = 0;

      for (const item of pendingQueue) {
        try {
          if (item.type === 'create') {
            const payload = (item.payload ?? {}) as { name?: string; avatar?: string; age?: number };
            if (!payload.name || !payload.avatar || typeof payload.age !== 'number') {
              playerRepository.removePendingSync(item.id);
              continue;
            }
            const resp = await ApiClient.profiles.create(payload as { name: string; avatar: string; age: number });
            if (resp.status === 201 && resp.data) {
              const serverId = (resp.data as Record<string, unknown>)?.id;
              if (serverId && item.localId) {
                const merged = playerRepository.getProfiles().map(p => {
                  const pp = toPlayerProfile(p);
                  if (String(pp.id) !== String(item.localId)) return pp;
                  return { ...pp, synced: true, serverId: String(serverId) };
                });
                playerRepository.saveProfiles(merged.map(fromPlayerProfile) as unknown as { id: string; synced?: boolean; [key: string]: unknown }[]);
              }
              createdCount += 1;
              playerRepository.removePendingSync(item.id);
            } else if (resp.status === 401 || resp.status === 403) {
              break;
            }
          }

          if (item.type === 'update') {
            const payload = (item.payload ?? {}) as { name?: string; avatar?: string; age?: number };
            const serverId = item.serverId || (() => {
              if (!item.localId) return null;
              const p = playerRepository.getProfiles().find(pp => String((pp as { id?: unknown }).id) === String(item.localId));
              return p ? (p as { serverId?: string }).serverId : null;
            })();
            if (!serverId) continue;
            const resp = await ApiClient.profiles.update(Number(serverId), payload as { name?: string; avatar?: string; age?: number });
            if (resp.status === 200) { updatedCount += 1; playerRepository.removePendingSync(item.id); }
            else if (resp.status === 401 || resp.status === 403) break;
          }

          if (item.type === 'delete') {
            const serverId = item.serverId || (() => {
              if (!item.localId) return null;
              const p = playerRepository.getProfiles().find(pp => String((pp as { id?: unknown }).id) === String(item.localId));
              return p ? (p as { serverId?: string }).serverId : null;
            })();
            if (!serverId) { playerRepository.removePendingSync(item.id); continue; }
            const resp = await ApiClient.profiles.delete(Number(serverId));
            if (resp.status === 200) { deletedCount += 1; playerRepository.removePendingSync(item.id); }
            else if (resp.status === 401 || resp.status === 403) break;
          }
        } catch (err) {
          console.warn('[useProfileSync] Pending item failed', item.id, err);
        }
      }

      // Enqueue unsynced local profiles not already queued
      const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);
      for (const p of localProfiles) {
        if (p.synced) continue;
        const alreadyQueued = pendingQueue.some(q => q.type === 'create' && String(q.localId) === String(p.id));
        if (alreadyQueued) continue;
        playerRepository.addPendingSync({ type: 'create', localId: p.id, payload: { name: p.name, avatar: p.avatar, age: p.age ?? 6 } });
      }

      // 2) Fetch authoritative server profiles
      const resp = await ApiClient.profiles.list();
      if (!resp || resp.status >= 400 || !resp.data) {
        return { success: false, error: resp?.error || 'No data' } as const;
      }

      const converted = (resp.data as unknown[]).map((sp) => {
        const s = (sp ?? {}) as Record<string, unknown>;
        return {
          id: String(s.id),
          name: (s.name as string) || 'Child',
          avatar: (s.avatar as string) || '🦁',
          createdAt: (s.created_at as string) || new Date().toISOString(),
          deviceId: getDeviceId(),
          serverId: String(s.id),
          synced: true,
          age: typeof s.age === 'number' ? s.age : undefined,
        } as PlayerProfile;
      });

      const local = playerRepository.getProfiles().map(toPlayerProfile);
      const reconciled = identity.reconcileLocalTempWithServer(local, converted);
      identity.commitProfiles(reconciled.map(toPlayerProfile), setProfiles, setCurrentProfile);
      playerRepository.setLastProfilesSync(new Date().toISOString());

      return { success: true, mergedCount: createdCount + updatedCount + deletedCount } as const;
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

