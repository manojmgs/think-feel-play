import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { AuthRole, type UserProfile } from './AuthCore';
import { generateFallbackId } from './auth/authRuntimeService';
import { createAnonymousProfile } from './auth/authSessionPolicy';
import { saveUserToStorage } from './auth/StorageService';
import {
  processAuthenticatedSession,
  processSignedOutSession,
  refreshSubscriptionStatusForUser,
  type SessionTrackingRefs,
  type SessionStateSetters,
  type SubscriptionRefreshFn,
} from './auth/authSessionLifecycleService';

export interface UseAuthSessionLifecycleResult {
  user: UserProfile;
  supabaseUser: User | null;
  session: Session | null;
  isLoading: boolean;
  isOfflineSession: boolean;
  isAuthenticated: boolean;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  /** Setter wired to AuthActionStateSetters.setSupabaseUser (clears session on null). */
  setSupabaseUser: React.Dispatch<React.SetStateAction<User | null>>;
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>;
  refreshSubscriptionStatus: SubscriptionRefreshFn;
}

/**
 * Own and orchestrate auth session state, listener registration, and offline restore.
 */
export function useAuthSessionLifecycle(): UseAuthSessionLifecycleResult {
  const [user, setUser] = useState<UserProfile>(
    createAnonymousProfile(generateFallbackId()),
  );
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
  useAuthStateListener(processAuthenticatedUser, processSignedOutUser, setIsLoading);
  useOfflineRecovery(isOfflineSession, setIsOfflineSession, lastUidRef);
  usePersistedAuthenticatedUser(user);

  return {
    user,
    supabaseUser: supabaseSession?.user ?? null,
    session: supabaseSession,
    isLoading,
    isOfflineSession,
    isAuthenticated: user.role !== AuthRole.Anonymous && (!!supabaseSession || isOfflineSession),
    setUser,
    setSupabaseUser,
    setIsOfflineSession,
    refreshSubscriptionStatus,
  };
}

function buildSessionStateSetters(
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>,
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
): void {
  useEffect(() => {
    // Get initial session
    void supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoading(true);
      if (session) {
        void processAuthenticatedUser(session).finally(() => setIsLoading(false));
      } else {
        processSignedOutUser();
        setIsLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setIsLoading(true);
        if (session) {
          await processAuthenticatedUser(session);
        } else {
          processSignedOutUser();
        }
        setIsLoading(false);
      },
    );

    return () => subscription.unsubscribe();
  }, [processAuthenticatedUser, processSignedOutUser, setIsLoading]);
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

function usePersistedAuthenticatedUser(user: UserProfile): void {
  useEffect(() => {
    if (user.role !== AuthRole.Anonymous) {
      saveUserToStorage(user);
    }
  }, [user]);
}
