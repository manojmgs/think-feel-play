import { useEffect } from 'react';
import { auth } from '@/config/firebase';
import { ApiClient } from '@/services/api/ApiClient';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';
import { ftueSyncStore } from '@/services/storage/ftueSyncStore';

export interface UsePlayerProfileSyncOptions {
  ftueCompletionHydrated: boolean;
  ftueIsCompleted: boolean;
  getActiveDemoRole: () => 'kid' | 'parent' | 'teacher' | null;
  ensureDemoProfile: (role: 'kid' | 'parent' | 'teacher') => Promise<unknown>;
  syncProfilesWithServerAndMigrate: (options?: { force?: boolean }) => Promise<unknown>;
}

/**
 * Runs the auth-driven profile sync and pending FTUE replay side effects.
 */
export function usePlayerProfileSync({
  ftueCompletionHydrated,
  ftueIsCompleted,
  getActiveDemoRole,
  ensureDemoProfile,
  syncProfilesWithServerAndMigrate,
}: UsePlayerProfileSyncOptions): void {
  useEffect(() => {
    try {
      const unsub = auth.onAuthStateChanged((u) => {
        if (!u) {
          console.info('[usePlayerProfileSync] Firebase auth signed out or not present');
          return;
        }

        console.info('[usePlayerProfileSync] Firebase auth detected (onAuthStateChanged). Triggering profile sync. uid=', u.uid);
        void syncProfilesWithServerAndMigrate({ force: true }).then((res) => console.info('[usePlayerProfileSync] syncProfilesWithServerAndMigrate result', res));

        const demoRole = getActiveDemoRole();
        if (demoRole === 'kid' || demoRole === 'teacher') {
          console.info('[usePlayerProfileSync] Demo role detected after auth change, ensuring demo profile for:', demoRole);
          void ensureDemoProfile(demoRole);
        }
      });

      return () => unsub();
    } catch (err) {
      console.warn('[usePlayerProfileSync] Failed to subscribe to auth state changes', err);
    }

    return undefined;
  }, [ensureDemoProfile, getActiveDemoRole, syncProfilesWithServerAndMigrate]);

  useEffect(() => {
    if (!ftueCompletionHydrated || !ftueIsCompleted) return;
    if (!auth.currentUser) return;

    let cancelled = false;

    const syncPendingFtue = async () => {
      const pendingQueueItems = await offlineSyncQueue.getPendingItems();
      if (cancelled) return;

      const hasQueuedFtueCompletion = pendingQueueItems.some((item) => item.type === 'ftue:complete');
      if (hasQueuedFtueCompletion) {
        try {
          await offlineSyncQueue.flush();

          const remaining = await offlineSyncQueue.getPendingItems();
          if (!remaining.some((item) => item.type === 'ftue:complete')) {
            await ftueSyncStore.clear();
            console.info('[usePlayerProfileSync] replayed queued FTUE sync successfully');
          }
        } catch (err) {
          console.warn('[usePlayerProfileSync] queued FTUE sync replay failed', err);
        }

        return;
      }

      const pending = await ftueSyncStore.load();
      if (cancelled || !pending) return;

      try {
        const response = await ApiClient.ftue.complete({
          role: pending.role,
          parentName: pending.parentName,
          parentEmail: pending.parentEmail,
          teacherEmail: pending.teacherEmail,
          language: pending.language,
          consentSettings: pending.consentSettings,
          parentSettings: pending.parentSettings,
          childProfile: pending.childProfile,
        });

        const success = !!response?.data && typeof response.data === 'object' && (response.data as { success?: boolean }).success === true;
        if (success) {
          await ftueSyncStore.clear();
          console.info('[usePlayerProfileSync] replayed pending FTUE sync successfully');
        }
      } catch (err) {
        console.warn('[usePlayerProfileSync] pending FTUE sync replay failed', err);
      }
    };

    void syncPendingFtue();

    const handleOnline = () => {
      void syncPendingFtue();
    };

    window.addEventListener('online', handleOnline);

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
    };
  }, [ftueCompletionHydrated, ftueIsCompleted]);
}

