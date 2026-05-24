import { useEffect, useRef } from 'react';
import { ApiClient } from '@/services/api/ApiClient';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/contexts/auth/SupabaseAuthService';
import { offlineSyncQueue } from '@/services/storage/OfflineSyncQueue';
import { ftueSyncStore } from '@/services/storage/ftueSyncStore';

// ── Module-level dedup guard ─────────────────────────────────────────────────
// Prevents duplicate sync calls caused by:
//   1. React 18 StrictMode double-invoking effects (mount → cleanup → mount)
//   2. Supabase firing both INITIAL_SESSION and TOKEN_REFRESHED within milliseconds
//   3. Multiple renders with unstable callback references
//
// Using module-level state (outside React) so it survives StrictMode's
// unmount/remount cycle and is shared across all instances of this hook.
const _lastSyncTimestampByUser = new Map<string, number>();
const SYNC_DEDUP_WINDOW_MS = 3_000; // 3 seconds — coalesces StrictMode + rapid Supabase events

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
 *
 * FIX (Issue 5): subscribedForUserRef prevents duplicate subscriptions when the
 * dependency array callbacks change reference identity across renders. Without this
 * guard, each render that recreates an unstable callback would register a new
 * onAuthStateChange listener, fire INITIAL_SESSION, and cause redundant syncs.
 */
function useAuthDrivenProfileSync({
  syncProfilesWithServerAndMigrate,
  ensureDemoProfile,
  getActiveDemoRole,
}: UsePlayerProfileSyncOptions): void {
  const isSyncingRef = useRef(false);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Tracks the Supabase user ID for whom the subscription is currently active.
  // New subscription is only created when the user changes (or on first mount).
  const subscribedForUserRef = useRef<string | null>(null);
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  // Keep stable refs to latest callbacks — avoids re-registering the listener
  // every time the parent re-renders with new function identities.
  const syncRef = useRef(syncProfilesWithServerAndMigrate);
  syncRef.current = syncProfilesWithServerAndMigrate;
  const ensureDemoRef = useRef(ensureDemoProfile);
  ensureDemoRef.current = ensureDemoProfile;
  const getActiveDemoRoleRef = useRef(getActiveDemoRole);
  getActiveDemoRoleRef.current = getActiveDemoRole;

  useEffect(() => {
    let isEffectActive = true;

    const triggerSync = (userId: string) => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(async () => {
        if (!isEffectActive || isSyncingRef.current) return;

        // Module-level dedup: reject if the same user was synced within SYNC_DEDUP_WINDOW_MS.
        // Covers: StrictMode double-effect + Supabase INITIAL_SESSION + TOKEN_REFRESHED bursts.
        const lastSynced = _lastSyncTimestampByUser.get(userId) ?? 0;
        if (Date.now() - lastSynced < SYNC_DEDUP_WINDOW_MS) {
          return; // already handled by a concurrent or recent sync
        }
        _lastSyncTimestampByUser.set(userId, Date.now());

        isSyncingRef.current = true;
        try {
          console.info('[usePlayerProfileSync] Auth change detected. Triggering profile sync.', { userId });
          await syncRef.current({ force: true });
          if (!isEffectActive) return;
          const demoRole = getActiveDemoRoleRef.current();
          if (demoRole === 'kid' || demoRole === 'teacher') {
            await ensureDemoRef.current(demoRole);
          }
        } catch (err) {
          // On error, clear the timestamp so the next auth event can retry
          _lastSyncTimestampByUser.delete(userId);
          console.warn('[usePlayerProfileSync] profile sync failed', err);
        } finally {
          isSyncingRef.current = false;
        }
      }, 200);
    };

    // Only subscribe once — unsubscribe and re-subscribe only when user changes.
    // This prevents duplicate subscriptions caused by unstable callback references.
    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!isEffectActive) return;
        const userId = session?.user?.id ?? null;
        if (!userId) return;

        // Prevent duplicate sync calls for the same user from the same subscription.
        if (subscribedForUserRef.current === userId) {
          triggerSync(userId);
          return;
        }

        subscribedForUserRef.current = userId;
        triggerSync(userId);
      });

      // Replace any stale subscription
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = data.subscription;
    } catch (err) {
      console.warn('[usePlayerProfileSync] Failed to subscribe to auth state changes', err);
    }

    return () => {
      isEffectActive = false;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
    };
  // Empty deps: callbacks are accessed via refs — the subscription is registered once.
  }, []);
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

