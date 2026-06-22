import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { type UserProfile } from './AuthCore';
import { saveUserToStorage } from './auth/StorageService';
import { loadStoredUserProfile } from './auth/authRuntimeService';
import { resolveInitialSession } from './auth/sessionBootstrap';
import { rememberSession } from './auth/sessionAccess';
import {
  processAuthenticatedSession,
  processSignedOutSession,
  refreshSubscriptionStatusForUser,
  type SessionTrackingRefs,
  type SessionStateSetters,
  type SubscriptionRefreshFn,
} from './auth/authSessionLifecycleService';

export interface UseAuthSessionLifecycleResult {
  user: UserProfile | null;
  supabaseUser: User | null;
  session: Session | null;
  isLoading: boolean;
  isOfflineSession: boolean;
  isAuthenticated: boolean;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  /** Setter wired to AuthActionStateSetters.setSupabaseUser (clears session on null). */
  setSupabaseUser: React.Dispatch<React.SetStateAction<User | null>>;
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>;
  refreshSubscriptionStatus: SubscriptionRefreshFn;
}

/**
 * Own and orchestrate auth session state, listener registration, and offline restore.
 */
export function useAuthSessionLifecycle(): UseAuthSessionLifecycleResult {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [supabaseSession, setSupabaseSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOfflineSession, setIsOfflineSession] = useState(false);

  const syncAttemptsRef = useRef<Map<string, number>>(new Map());
  const syncingRef = useRef<Set<string>>(new Set());
  const loginTrackedRef = useRef<Set<string>>(new Set());
  const lastUidRef = useRef<string | null>(null);
  const refreshSubscriptionStatusRef = useRef<SubscriptionRefreshFn | null>(null);

  const stateSetters = useMemo(
    () => buildSessionStateSetters(setUser, setSupabaseSession, setIsOfflineSession),
    [setSupabaseSession, setIsOfflineSession, setUser],
  );
  const trackingRefs = useMemo(
    () => buildSessionTrackingRefs(
      syncAttemptsRef,
      syncingRef,
      loginTrackedRef,
      lastUidRef,
      refreshSubscriptionStatusRef,
    ),
    [],
  );

  const refreshSubscriptionStatus = useCallback<SubscriptionRefreshFn>(
    (opts) => refreshSubscriptionStatusForUser(user, setUser, opts),
    [user],
  );

  /** Adapter: logoutUser calls setSupabaseUser(null) to clear session. */
  const setSupabaseUser = useCallback(
    (userOrUpdater: React.SetStateAction<User | null>) => {
      const next =
        typeof userOrUpdater === 'function'
          ? userOrUpdater(supabaseSession?.user ?? null)
          : userOrUpdater;
      if (next === null) setSupabaseSession(null);
    },
    [supabaseSession],
  );

  const processAuthenticatedUser = useCallback(
    (session: Session) => processAuthenticatedSession(session, stateSetters, trackingRefs),
    [stateSetters, trackingRefs],
  );

  const processSignedOutUser = useCallback(
    () => processSignedOutSession(stateSetters, trackingRefs),
    [stateSetters, trackingRefs],
  );

  useRefreshSubscriptionStatusRef(refreshSubscriptionStatusRef, refreshSubscriptionStatus);
  useAuthStateListener(processAuthenticatedUser, processSignedOutUser, setIsLoading, setUser);
  useOfflineRecovery(isOfflineSession, setIsOfflineSession, lastUidRef);
  usePersistedAuthenticatedUser(user);

  return {
    user,
    supabaseUser: supabaseSession?.user ?? null,
    session: supabaseSession,
    isLoading,
    isOfflineSession,
    isAuthenticated: user != null && (!!supabaseSession || isOfflineSession),
    setUser,
    setSupabaseUser,
    setIsOfflineSession,
    refreshSubscriptionStatus,
  };
}

function buildSessionStateSetters(
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>,
  setSupabaseSession: React.Dispatch<React.SetStateAction<Session | null>>,
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>,
): SessionStateSetters {
  return {
    setUser,
    setSupabaseSession,
    setIsOfflineSession,
  };
}

function buildSessionTrackingRefs(
  syncAttemptsRef: React.MutableRefObject<Map<string, number>>,
  syncingRef: React.MutableRefObject<Set<string>>,
  loginTrackedRef: React.MutableRefObject<Set<string>>,
  lastUidRef: React.MutableRefObject<string | null>,
  refreshSubscriptionStatusRef: React.MutableRefObject<SubscriptionRefreshFn | null>,
): SessionTrackingRefs {
  return {
    syncAttemptsRef,
    syncingRef,
    loginTrackedRef,
    lastUidRef,
    refreshSubscriptionStatusRef,
  };
}

function useRefreshSubscriptionStatusRef(
  refreshSubscriptionStatusRef: React.MutableRefObject<SubscriptionRefreshFn | null>,
  refreshSubscriptionStatus: SubscriptionRefreshFn,
): void {
  useEffect(() => {
    refreshSubscriptionStatusRef.current = refreshSubscriptionStatus;
  }, [refreshSubscriptionStatus, refreshSubscriptionStatusRef]);
}

function useAuthStateListener(
  processAuthenticatedUser: (session: Session) => Promise<void>,
  processSignedOutUser: () => void,
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>,
): void {
  useEffect(() => {
    let cancelled = false;

    // Bounded initial read: never block first paint on a cross-tab/cross-device
    // Supabase auth lock. On timeout we optimistically restore the cached profile
    // (offline-first) and let onAuthStateChange reconcile the real session.
    void resolveInitialSession({
      getSession: () => supabase.auth.getSession(),
    }).then(async ({ session, timedOut }) => {
      if (cancelled) return;

      rememberSession(session);
      if (session) {
        await processAuthenticatedUser(session);
      } else if (timedOut) {
        const cached = loadStoredUserProfile();
        if (cached) {
          setUser(cached);
        }
      } else {
        processSignedOutUser();
      }

      if (!cancelled) setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // supabase-js invokes this callback while holding its auth Web Lock.
        // Any nested supabase call (e.g. getSession via profile sync) made
        // synchronously here would deadlock against that lock. Record the
        // session synchronously, then defer all heavy work to a later tick so
        // the callback returns immediately and the lock is released first.
        rememberSession(session);
        setTimeout(() => {
          if (cancelled) return;
          void (async () => {
            setIsLoading(true);
            if (session) {
              await processAuthenticatedUser(session);
            } else {
              processSignedOutUser();
            }
            if (!cancelled) setIsLoading(false);
          })();
        }, 0);
      },
    );

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [processAuthenticatedUser, processSignedOutUser, setIsLoading, setUser]);
}

function useOfflineRecovery(
  isOfflineSession: boolean,
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>,
  lastUidRef: React.MutableRefObject<string | null>,
): void {
  useEffect(() => {
    if (!isOfflineSession) {
      return;
    }

    const handleOnline = () => {
      setIsOfflineSession(false);
      lastUidRef.current = null;
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [isOfflineSession, lastUidRef, setIsOfflineSession]);
}

function usePersistedAuthenticatedUser(user: UserProfile | null): void {
  useEffect(() => {
    if (user) {
      saveUserToStorage(user);
    }
  }, [user]);
}
