/**
 * useCloudSync - React hook for cloud synchronization
 *
 * Strategy: Keep Firebase Light
 * - Sync on login (pull cloud → merge → update local)
 * - Push after game completion (debounced)
 * - Manual sync trigger available
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { cloudSyncService, CloudProgress, CloudPlayerProfile } from '@/services/storage/cloudSyncService';
import { progressAggregator } from '@/services/storage/progressAggregator';
import { historyRepository } from '@/services/storage/historyRepository';
import { playerRepository } from '@/services/storage/playerRepository';
import { toGameSession } from '@/hooks/usePlayerProfile';

// --- Types ---

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

interface SyncState {
  status: SyncStatus;
  lastSyncedAt: Date | null;
  error: string | null;
}

interface UseCloudSyncReturn {
  // State
  syncStatus: SyncStatus;
  lastSyncedAt: Date | null;
  error: string | null;

  // Actions
  syncOnLogin: () => Promise<void>;
  pushAfterGame: () => Promise<void>;
  forceSync: () => Promise<void>;
  pushPlayerProfile: (name: string, avatar: string) => Promise<void>;

  // Progress data from cloud
  cloudProgress: CloudProgress | null;
}

// Debounce delay for push operations (3 seconds)
const PUSH_DEBOUNCE_MS = 3000;

// Storage key for last sync timestamp
const LAST_SYNC_KEY = 'cloud_sync_last_synced';

export const useCloudSync = (): UseCloudSyncReturn => {
  const { firebaseUser } = useAuth();

  const [state, setState] = useState<SyncState>({
    status: 'idle',
    lastSyncedAt: null,
    error: null,
  });

  const [cloudProgress, setCloudProgress] = useState<CloudProgress | null>(null);

  // Debounce timer ref
  const pushTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load last sync timestamp on mount
  useEffect(() => {
    const stored = localStorage.getItem(LAST_SYNC_KEY);
    if (stored) {
      setState(prev => ({ ...prev, lastSyncedAt: new Date(stored) }));
    }
  }, []);

  /**
   * Sync on login: Pull cloud data and merge with local
   */
  const syncOnLogin = useCallback(async () => {
    if (!firebaseUser?.uid) {
      console.warn('[useCloudSync] syncOnLogin: No Firebase user');
      return;
    }

    setState(prev => ({ ...prev, status: 'syncing', error: null }));

    try {
      // 1. Pull cloud progress
      const cloudData = await cloudSyncService.pullProgress(firebaseUser.uid);

      // 2. Aggregate local data
      const historyRecords = historyRepository.getHistory();
      const sessions = playerRepository.getSessions().map(toGameSession);
      const localProgress = progressAggregator.createCloudProgressFromLocal(historyRecords, sessions);

      // 3. Merge if cloud data exists
      let finalProgress: CloudProgress;

      if (cloudData) {
        // Merge cloud + local
        finalProgress = cloudSyncService.mergeProgress(localProgress, cloudData);
        console.log('[useCloudSync] Merged local + cloud progress');
      } else {
        // First time sync - push local data to cloud
        finalProgress = localProgress;
        console.log('[useCloudSync] First sync - pushing local to cloud');
      }

      // 4. Push merged/local progress to cloud
      await cloudSyncService.pushProgress(firebaseUser.uid, finalProgress);

      // 5. Update state
      const now = new Date();
      localStorage.setItem(LAST_SYNC_KEY, now.toISOString());

      setCloudProgress(finalProgress);
      setState({
        status: 'success',
        lastSyncedAt: now,
        error: null,
      });

      console.log('[useCloudSync] syncOnLogin completed successfully');
    } catch (error) {
      console.error('[useCloudSync] syncOnLogin failed:', error);
      setState(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Sync failed',
      }));
    }
  }, [firebaseUser?.uid]);

  /**
   * Push after game completion (debounced to avoid excessive writes)
   */
  const pushAfterGame = useCallback(async () => {
    if (!firebaseUser?.uid) {
      console.warn('[useCloudSync] pushAfterGame: No Firebase user');
      return;
    }

    // Clear existing timer
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
    }

    // Debounce the push
    pushTimerRef.current = setTimeout(async () => {
      setState(prev => ({ ...prev, status: 'syncing', error: null }));

      try {
        // Aggregate fresh local data
        const historyRecords = historyRepository.getHistory();
        const sessions = playerRepository.getSessions().map(toGameSession);
        const localProgress = progressAggregator.createCloudProgressFromLocal(historyRecords, sessions);

        // If we have cloud progress, merge with it
        if (cloudProgress) {
          const mergedProgress = cloudSyncService.mergeProgress(localProgress, cloudProgress);
          await cloudSyncService.pushProgress(firebaseUser.uid, mergedProgress);
          setCloudProgress(mergedProgress);
        } else {
          await cloudSyncService.pushProgress(firebaseUser.uid, localProgress);
          setCloudProgress(localProgress);
        }

        const now = new Date();
        localStorage.setItem(LAST_SYNC_KEY, now.toISOString());

        setState({
          status: 'success',
          lastSyncedAt: now,
          error: null,
        });

        console.log('[useCloudSync] pushAfterGame completed');
      } catch (error) {
        console.error('[useCloudSync] pushAfterGame failed:', error);
        setState(prev => ({
          ...prev,
          status: 'error',
          error: error instanceof Error ? error.message : 'Push failed',
        }));
      }
    }, PUSH_DEBOUNCE_MS);
  }, [firebaseUser?.uid, cloudProgress]);

  /**
   * Force immediate sync (bypass debounce)
   */
  const forceSync = useCallback(async () => {
    if (!firebaseUser?.uid) {
      console.warn('[useCloudSync] forceSync: No Firebase user');
      return;
    }

    // Clear debounce timer
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }

    setState(prev => ({ ...prev, status: 'syncing', error: null }));

    try {
      // Pull latest from cloud
      const cloudData = await cloudSyncService.pullProgress(firebaseUser.uid);

      // Aggregate local
      const historyRecords = historyRepository.getHistory();
      const sessions = playerRepository.getSessions().map(toGameSession);
      const localProgress = progressAggregator.createCloudProgressFromLocal(historyRecords, sessions);

      // Merge and push
      const finalProgress = cloudData
        ? cloudSyncService.mergeProgress(localProgress, cloudData)
        : localProgress;

      await cloudSyncService.pushProgress(firebaseUser.uid, finalProgress);

      const now = new Date();
      localStorage.setItem(LAST_SYNC_KEY, now.toISOString());

      setCloudProgress(finalProgress);
      setState({
        status: 'success',
        lastSyncedAt: now,
        error: null,
      });

      console.log('[useCloudSync] forceSync completed');
    } catch (error) {
      console.error('[useCloudSync] forceSync failed:', error);
      setState(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Sync failed',
      }));
    }
  }, [firebaseUser?.uid]);

  /**
   * Push player profile update
   */
  const pushPlayerProfile = useCallback(async (name: string, avatar: string) => {
    if (!firebaseUser?.uid) {
      console.warn('[useCloudSync] pushPlayerProfile: No Firebase user');
      return;
    }

    try {
      const profile: CloudPlayerProfile = { name, avatar };
      await cloudSyncService.pushPlayerProfile(firebaseUser.uid, profile);
      console.log('[useCloudSync] Player profile pushed');
    } catch (error) {
      console.error('[useCloudSync] pushPlayerProfile failed:', error);
    }
  }, [firebaseUser?.uid]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (pushTimerRef.current) {
        clearTimeout(pushTimerRef.current);
      }
    };
  }, []);

  return {
    syncStatus: state.status,
    lastSyncedAt: state.lastSyncedAt,
    error: state.error,
    syncOnLogin,
    pushAfterGame,
    forceSync,
    pushPlayerProfile,
    cloudProgress,
  };
};
