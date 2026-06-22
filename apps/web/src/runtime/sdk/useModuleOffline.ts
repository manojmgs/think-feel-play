/**
 * useModuleOffline — Offline-first hook for modules.
 *
 * Provides:
 *   - Network state awareness
 *   - Optimistic write pipeline (localStorage → IndexedDB → sync)
 *   - Session snapshot save/restore (crash recovery)
 *   - Sync queue status
 *
 * Modules don't implement offline logic — they call these helpers.
 *
 * @example
 * function MyGame() {
 *   const offline = useModuleOffline('my-module');
 *
 *   const handleAnswer = (data) => {
 *     // Optimistic write — UI never blocks
 *     offline.saveProgress({ questionIndex: 5, answers: [...] });
 *   };
 *
 *   // On mount, check for resumable session
 *   useEffect(() => {
 *     const snapshot = offline.getSnapshot();
 *     if (snapshot) resumeFrom(snapshot);
 *   }, []);
 * }
 */

import { useCallback, useEffect, useState } from 'react';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';
import type { NetworkState } from '../types';
import {
  sessionSnapshotKey,
  isSessionResumable,
  type SessionSnapshot,
} from '../OfflineRuntime';

export interface UseModuleOfflineReturn {
  /** Current network state. */
  readonly networkState: NetworkState;
  /** Whether the device is currently online. */
  readonly isOnline: boolean;
  /** Save a session snapshot for crash recovery. */
  saveSnapshot: (snapshot: Omit<SessionSnapshot, 'lastActiveAt'>) => void;
  /** Get the last saved snapshot (if resumable). */
  getSnapshot: (profileId: string) => SessionSnapshot | null;
  /** Clear a saved snapshot (after successful session end). */
  clearSnapshot: (profileId: string) => void;
  /** Save arbitrary progress data (optimistic write). */
  saveProgress: (key: string, data: unknown) => void;
  /** Load progress data. */
  loadProgress: <T = unknown>(key: string) => T | null;
}

function enqueueDurableWrite(moduleId: string, kind: string, key: string, data: unknown): void {
  void offlineSyncQueue.enqueue('runtime:offline_write', {
    moduleId,
    kind,
    key,
    data,
    ts: Date.now(),
  }).catch((error) => {
    console.warn('[useModuleOffline] durable write enqueue failed', { moduleId, kind, key, error });
  });
}

export function useModuleOffline(moduleId: string): UseModuleOfflineReturn {
  const storage = useService<IStoragePort>(TOKENS.Storage);
  const [networkState, setNetworkState] = useState<NetworkState>(
    navigator.onLine ? 'online' : 'offline',
  );

  useEffect(() => {
    const handleOnline = () => setNetworkState('online');
    const handleOffline = () => setNetworkState('offline');
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const saveSnapshot = useCallback(
    (snapshot: Omit<SessionSnapshot, 'lastActiveAt'>) => {
      const full: SessionSnapshot = {
        ...snapshot,
        lastActiveAt: Date.now(),
      };
      const key = sessionSnapshotKey(snapshot.profileId, moduleId);
      const serialized = JSON.stringify(full);
      storage.setItem(key, serialized);
      enqueueDurableWrite(moduleId, 'snapshot', key, full);
    },
    [moduleId, storage],
  );

  const getSnapshot = useCallback(
    (profileId: string): SessionSnapshot | null => {
      const key = sessionSnapshotKey(profileId, moduleId);
      const raw = storage.getItem(key);
      if (!raw) return null;

      try {
        const snapshot = JSON.parse(raw) as SessionSnapshot;
        return isSessionResumable(snapshot) ? snapshot : null;
      } catch {
        return null;
      }
    },
    [moduleId, storage],
  );

  const clearSnapshot = useCallback(
    (profileId: string) => {
      const key = sessionSnapshotKey(profileId, moduleId);
      storage.removeItem(key);
      enqueueDurableWrite(moduleId, 'snapshot_clear', key, null);
    },
    [moduleId, storage],
  );

  const saveProgress = useCallback(
    (key: string, data: unknown) => {
      const storageKey = `pm_progress_${moduleId}_${key}`;
      const serialized = JSON.stringify(data);
      storage.setItem(storageKey, serialized);
      enqueueDurableWrite(moduleId, 'progress', storageKey, data);
    },
    [moduleId, storage],
  );

  const loadProgress = useCallback(
    <T = unknown>(key: string): T | null => {
      const storageKey = `pm_progress_${moduleId}_${key}`;
      const raw = storage.getItem(storageKey);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    [moduleId, storage],
  );

  return {
    networkState,
    isOnline: networkState === 'online',
    saveSnapshot,
    getSnapshot,
    clearSnapshot,
    saveProgress,
    loadProgress,
  };
}
