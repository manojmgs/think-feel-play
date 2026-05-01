/**
 * CloudSyncContext - Provides cloud sync functionality throughout the app
 *
 * This context manages:
 * - Automatic sync on user login
 * - Progress push after game completion
 * - Sync status for UI feedback
 *
 * Strategy: Keep Firebase Light - Only sync meaningful aggregated data
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { cloudSyncService, CloudProgress, CloudPlayerProfile } from '@/services/storage/cloudSyncService';
import { progressAggregator } from '@/services/storage/progressAggregator';
import { historyRepository } from '@/services/storage/historyRepository';
import { playerRepository } from '@/services/storage/playerRepository';
import { toGameSession } from '@/hooks/usePlayerProfile';
import { useOptionalService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { ISyncEngine } from '@pequemente/shared/ports/ISyncEngine';
import type { IConnectivityPort } from '@pequemente/shared/ports/IConnectivityPort';

// --- Types ---

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

interface CloudSyncContextType {
  // State
  syncStatus: SyncStatus;
  lastSyncedAt: Date | null;
  error: string | null;
  cloudProgress: CloudProgress | null;
  isOffline: boolean;

  // Actions
  pushAfterGame: () => void;
  forceSync: () => Promise<void>;
  pushPlayerProfile: (name: string, avatar: string) => Promise<void>;
}

const CloudSyncContext = createContext<CloudSyncContextType | undefined>(undefined);

// Debounce delay for push operations (3 seconds)
const PUSH_DEBOUNCE_MS = 3000;

// Storage key for last sync timestamp
const LAST_SYNC_KEY = 'cloud_sync_last_synced';

// Auto-sync interval for premium users (5 minutes)
const AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000;

// --- Provider Component ---

export const CloudSyncProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { firebaseUser, isAuthenticated, user } = useAuth();
  const subscriptionStatus = user?.subscriptionStatus || 'inactive';

  // Resolve DI services (optional — graceful fallback if provider not mounted yet)
  const syncEngine = useOptionalService<ISyncEngine>(TOKENS.SyncEngine);
  const connectivity = useOptionalService<IConnectivityPort>(TOKENS.Connectivity);

  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cloudProgress, setCloudProgress] = useState<CloudProgress | null>(null);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  // Track if we've synced for this user session
  const hasSyncedRef = useRef<string | null>(null);

  // Debounce timer ref
  const pushTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync queue for offline operations
  const syncQueueRef = useRef<Array<() => Promise<void>>>([]);

  // Load last sync timestamp on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LAST_SYNC_KEY);
      if (stored) {
        setLastSyncedAt(new Date(stored));
      }
    } catch {
      // localStorage blocked (incognito/tracking prevention) - ignore
    }
  }, []);

  /**
   * Sync on login: Pull cloud data and merge with local
   * This runs automatically when a Firebase user is authenticated
   */
  const syncOnLogin = useCallback(async (uid: string) => {
    console.log('[CloudSyncContext] Starting syncOnLogin for', uid);
    setSyncStatus('syncing');
    setError(null);

    try {
      // 1. Pull cloud progress
      const cloudData = await cloudSyncService.pullProgress(uid);

      // 2. Aggregate local data
      const historyRecords = historyRepository.getHistory();
      const sessions = playerRepository.getSessions().map(toGameSession);
      const localProgress = progressAggregator.createCloudProgressFromLocal(historyRecords, sessions);

      // 3. Merge if cloud data exists
      let finalProgress: CloudProgress;

      if (cloudData) {
        // Merge cloud + local (max-wins for scores, union for unlocks)
        finalProgress = cloudSyncService.mergeProgress(localProgress, cloudData);
        console.log('[CloudSyncContext] Merged local + cloud progress');
      } else {
        // First time sync - push local data to cloud
        finalProgress = localProgress;
        console.log('[CloudSyncContext] First sync - pushing local to cloud');
      }

      // 4. Push merged/local progress to cloud
      await cloudSyncService.pushProgress(uid, finalProgress);

      // 5. Update state
      const now = new Date();
      try {
        localStorage.setItem(LAST_SYNC_KEY, now.toISOString());
      } catch { /* ignore */ }

      setCloudProgress(finalProgress);
      setLastSyncedAt(now);
      setSyncStatus('success');

      // Reset to idle after 3 seconds
      setTimeout(() => setSyncStatus('idle'), 3000);

      console.log('[CloudSyncContext] syncOnLogin completed successfully');
    } catch (err) {
      console.error('[CloudSyncContext] syncOnLogin failed:', err);
      setError(err instanceof Error ? err.message : 'Sync failed');
      setSyncStatus('error');
    }
  }, []);

  // Auto-sync when Firebase user changes
  useEffect(() => {
    if (firebaseUser?.uid && isAuthenticated) {
      // Only sync once per user session
      if (hasSyncedRef.current !== firebaseUser.uid) {
        hasSyncedRef.current = firebaseUser.uid;
        void syncOnLogin(firebaseUser.uid);
      }
    } else {
      // Reset when logged out
      hasSyncedRef.current = null;
      setCloudProgress(null);
    }
  }, [firebaseUser?.uid, isAuthenticated, syncOnLogin]);

  /**
   * Push after game completion (debounced to avoid excessive writes)
   */
  const pushAfterGame = useCallback(() => {
    if (!firebaseUser?.uid) {
      console.warn('[CloudSyncContext] pushAfterGame: No Firebase user');
      return;
    }

    const uid = firebaseUser.uid;

    // Clear existing timer
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
    }

    // Debounce the push
    pushTimerRef.current = setTimeout(async () => {
      setSyncStatus('syncing');
      setError(null);

      try {
        // Aggregate fresh local data
        const historyRecords = historyRepository.getHistory();
        const sessions = playerRepository.getSessions().map(toGameSession);
        const localProgress = progressAggregator.createCloudProgressFromLocal(historyRecords, sessions);

        // If we have cloud progress, merge with it
        let finalProgress: CloudProgress;
        if (cloudProgress) {
          finalProgress = cloudSyncService.mergeProgress(localProgress, cloudProgress);
        } else {
          finalProgress = localProgress;
        }

        await cloudSyncService.pushProgress(uid, finalProgress);

        const now = new Date();
        try {
          localStorage.setItem(LAST_SYNC_KEY, now.toISOString());
        } catch { /* ignore */ }

        setCloudProgress(finalProgress);
        setLastSyncedAt(now);
        setSyncStatus('success');

        // Reset to idle after 3 seconds
        setTimeout(() => setSyncStatus('idle'), 3000);

        console.log('[CloudSyncContext] pushAfterGame completed');
      } catch (err) {
        console.error('[CloudSyncContext] pushAfterGame failed:', err);
        setError(err instanceof Error ? err.message : 'Push failed');
        setSyncStatus('error');
      }
    }, PUSH_DEBOUNCE_MS);
  }, [firebaseUser?.uid, cloudProgress]);

  /**
   * Force immediate sync (bypass debounce).
   * Uses the ISyncEngine (offline queue drain) when available, otherwise falls back
   * to the legacy cloudSyncService.
   */
  const forceSync = useCallback(async () => {
    setSyncStatus('syncing');
    setError(null);
    try {
      if (syncEngine) {
        await syncEngine.syncNow();
      } else if (firebaseUser?.uid) {
        // Legacy fallback for when DI not wired
        const historyRecords = historyRepository.getHistory();
        const sessions = playerRepository.getSessions().map(toGameSession);
        const localProgress = progressAggregator.createCloudProgressFromLocal(historyRecords, sessions);
        await cloudSyncService.pushProgress(firebaseUser.uid, localProgress);
      }
      const now = new Date();
      try { localStorage.setItem(LAST_SYNC_KEY, now.toISOString()); } catch { /* ignore */ }
      setLastSyncedAt(now);
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
      setSyncStatus('error');
      // Queue sync if offline
      if (isOffline) {
        syncQueueRef.current.push(forceSync);
      }
    }
  }, [syncEngine, firebaseUser?.uid, isOffline]);

  /**
   * Push player profile update
   */
  const pushPlayerProfile = useCallback(async (name: string, avatar: string) => {
    if (!firebaseUser?.uid) {
      console.warn('[CloudSyncContext] pushPlayerProfile: No Firebase user');
      return;
    }

    try {
      const profile: CloudPlayerProfile = { name, avatar };
      await cloudSyncService.pushPlayerProfile(firebaseUser.uid, profile);
      console.log('[CloudSyncContext] Player profile pushed');
    } catch (err) {
      console.error('[CloudSyncContext] pushPlayerProfile failed:', err);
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

  // Auto-sync timer for premium users
  useEffect(() => {
    if (subscriptionStatus === 'active' && firebaseUser?.uid && isAuthenticated) {
      const interval = setInterval(() => {
        forceSync();
      }, AUTO_SYNC_INTERVAL_MS);
      return () => clearInterval(interval);
    }
  }, [subscriptionStatus, firebaseUser?.uid, isAuthenticated, forceSync]);

  // Sync queue processing
  useEffect(() => {
    if (!isOffline && syncQueueRef.current.length > 0) {
      // Process queued syncs
      const processQueue = async () => {
        while (syncQueueRef.current.length > 0) {
          const syncFn = syncQueueRef.current.shift();
          if (syncFn) await syncFn();
        }
      };
      processQueue();
    }
  }, [isOffline]);

  // Offline indicator — driven by ConnectivityAdapter when available.
  // Falls back to navigator.onLine + window events.
  useEffect(() => {
    if (connectivity) {
      const unsub = connectivity.onStatusChange((status) => {
        setIsOffline(!status.online);
      });
      // Kick off an initial probe
      void connectivity.refresh().then((status) => setIsOffline(!status.online));
      return unsub;
    }

    // Fallback: browser events only
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [connectivity]);

  return (
    <CloudSyncContext.Provider value={{
      syncStatus,
      lastSyncedAt,
      error,
      cloudProgress,
      pushAfterGame,
      forceSync,
      pushPlayerProfile,
      isOffline,
    }}>
      {children}
    </CloudSyncContext.Provider>
  );
};

// --- Hook ---

export const useCloudSyncContext = () => {
  const context = useContext(CloudSyncContext);
  if (context === undefined) {
    throw new Error('useCloudSyncContext must be used within a CloudSyncProvider');
  }
  return context;
};

/**
 * Optional hook for components that may be outside the provider
 * Returns null instead of throwing
 */
export const useCloudSyncOptional = () => {
  return useContext(CloudSyncContext);
};

