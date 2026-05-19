import { useEffect, useRef } from 'react';
import { ApiClient } from '@/services/api/ApiClient';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/contexts/auth/SupabaseAuthService';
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
 *
 * Guard design:
 * - isSyncingRef: prevents concurrent syncProfilesWithServerAndMigrate calls
 * - isSubscribedRef: prevents StrictMode double-subscription on same mount
 * - Debounce: 200ms coalesces rapid INITIAL_SESSION + SIGNED_IN back-to-back events
 */
export function usePlayerProfileSync(options: UsePlayerProfileSyncOptions): void {
  useAuthDrivenProfileSync(options);
  usePendingFtueReplay(options);
}

/**
 * Sub-hook: registers the Supabase auth listener and triggers debounced profile sync.
 * Debounce (200ms) coalesces rapid INITIAL_SESSION + TOKEN_REFRESHED events.
 * isSyncingRef prevents concurrent sync calls.
 * isEffectActive guards against StrictMode double-invocation.
 */
function useAuthDrivenProfileSync({
  syncProfilesWithServerAndMigrate,
  ensureDemoProfile,
  getActiveDemoRole,
}: UsePlayerProfileSyncOptions): void {
  const isSyncingRef = useRef(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let isEffectActive = true;

    const triggerSync = (userId: string) => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(async () => {
        if (!isEffectActive || isSyncingRef.current) return;
        isSyncingRef.current = true;
        try {
          console.info('[usePlayerProfileSync] Auth change detected. Triggering profile sync.', { userId });
          await syncProfilesWithServerAndMigrate({ force: true });
          if (!isEffectActive) return;
          const demoRole = getActiveDemoRole();
          if (demoRole === 'kid' || demoRole === 'teacher') {
            await ensureDemoProfile(demoRole);
          }
        } catch (err) {
          console.warn('[usePlayerProfileSync] profile sync failed', err);
        } finally {
          isSyncingRef.current = false;
        }
      }, 200);
    };

    let subscription: { unsubscribe: () => void } | null = null;
    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!isEffectActive || !session?.user) return;
        triggerSync(session.user.id);
      });
      subscription = data.subscription;
    } catch (err) {
      console.warn('[usePlayerProfileSync] Failed to subscribe to auth state changes', err);
    }

    return () => {
      isEffectActive = false;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      subscription?.unsubscribe();
    };
  }, [syncProfilesWithServerAndMigrate, ensureDemoProfile, getActiveDemoRole]);
}

/** Sub-hook: replays queued/pending FTUE sync once completion is confirmed. */
function usePendingFtueReplay({ ftueCompletionHydrated, ftueIsCompleted }: UsePlayerProfileSyncOptions): void {
  useEffect(() => {
    if (!ftueCompletionHydrated || !ftueIsCompleted) return;
    let cancelled = false;
    void runPendingFtueSync(() => cancelled);
    const handleOnline = () => { void runPendingFtueSync(() => cancelled); };
    window.addEventListener('online', handleOnline);
    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
    };
  }, [ftueCompletionHydrated, ftueIsCompleted]);
}

/** Replay queued FTUE completion items if a session is present. */
async function runPendingFtueSync(isCancelled: () => boolean): Promise<void> {
  const session = await getSession();
  if (!session?.user || isCancelled()) return;

  if (await replayQueuedFtueItems(isCancelled)) return;
  await replayFtueSyncStore(isCancelled);
}

async function replayQueuedFtueItems(isCancelled: () => boolean): Promise<boolean> {
  const pendingQueueItems = await offlineSyncQueue.getPendingItems();
  if (isCancelled()) return false;

  const hasQueued = pendingQueueItems.some((item) => item.type === 'ftue:complete');
  if (!hasQueued) return false;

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
  return true;
}

async function replayFtueSyncStore(isCancelled: () => boolean): Promise<void> {
  const pending = await ftueSyncStore.load();
  if (isCancelled() || !pending) return;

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

    const ok = !!response?.data && typeof response.data === 'object'
      && (response.data as { success?: boolean }).success === true;
    if (ok) {
      await ftueSyncStore.clear();
      console.info('[usePlayerProfileSync] replayed pending FTUE sync successfully');
    }
  } catch (err) {
    console.warn('[usePlayerProfileSync] pending FTUE sync replay failed', err);
  }
}

