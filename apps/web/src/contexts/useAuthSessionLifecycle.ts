import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';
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
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isOfflineSession: boolean;
  isAuthenticated: boolean;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  setFirebaseUser: React.Dispatch<React.SetStateAction<FirebaseUser | null>>;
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
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOfflineSession, setIsOfflineSession] = useState(false);

  const syncAttemptsRef = useRef<Map<string, number>>(new Map());
  const syncingRef = useRef<Set<string>>(new Set());
  const loginTrackedRef = useRef<Set<string>>(new Set());
  const lastFbUidRef = useRef<string | null>(null);
  const refreshSubscriptionStatusRef = useRef<SubscriptionRefreshFn | null>(null);

  const stateSetters = useMemo(
    () => buildSessionStateSetters(setUser, setFirebaseUser, setIsOfflineSession),
    [setFirebaseUser, setIsOfflineSession, setUser],
  );
  const trackingRefs = useMemo(
    () => buildSessionTrackingRefs(
      syncAttemptsRef,
      syncingRef,
      loginTrackedRef,
      lastFbUidRef,
      refreshSubscriptionStatusRef,
    ),
    [],
  );

  const refreshSubscriptionStatus = useCallback<SubscriptionRefreshFn>(
    (opts) => refreshSubscriptionStatusForUser(user, setUser, opts),
    [user],
  );

  const processAuthenticatedUser = useCallback(
    (fbUser: FirebaseUser) => processAuthenticatedSession(fbUser, stateSetters, trackingRefs),
    [stateSetters, trackingRefs],
  );

  const processSignedOutUser = useCallback(
    () => processSignedOutSession(stateSetters, trackingRefs),
    [stateSetters, trackingRefs],
  );

  useRefreshSubscriptionStatusRef(refreshSubscriptionStatusRef, refreshSubscriptionStatus);
  useAuthStateListener(processAuthenticatedUser, processSignedOutUser, setIsLoading);
  useOfflineRecovery(isOfflineSession, setIsOfflineSession, lastFbUidRef);
  usePersistedAuthenticatedUser(user);

  return {
    user,
    firebaseUser,
    isLoading,
    isOfflineSession,
    isAuthenticated: user.role !== AuthRole.Anonymous && (!!firebaseUser || isOfflineSession),
    setUser,
    setFirebaseUser,
    setIsOfflineSession,
    refreshSubscriptionStatus,
  };
}

function buildSessionStateSetters(
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>,
  setFirebaseUser: React.Dispatch<React.SetStateAction<FirebaseUser | null>>,
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>,
): SessionStateSetters {
  return {
    setUser,
    setFirebaseUser,
    setIsOfflineSession,
  };
}

function buildSessionTrackingRefs(
  syncAttemptsRef: React.MutableRefObject<Map<string, number>>,
  syncingRef: React.MutableRefObject<Set<string>>,
  loginTrackedRef: React.MutableRefObject<Set<string>>,
  lastFbUidRef: React.MutableRefObject<string | null>,
  refreshSubscriptionStatusRef: React.MutableRefObject<SubscriptionRefreshFn | null>,
): SessionTrackingRefs {
  return {
    syncAttemptsRef,
    syncingRef,
    loginTrackedRef,
    lastFbUidRef,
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
  processAuthenticatedUser: (fbUser: FirebaseUser) => Promise<void>,
  processSignedOutUser: () => void,
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
): void {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setIsLoading(true);
      if (fbUser) {
        await processAuthenticatedUser(fbUser);
      } else {
        processSignedOutUser();
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [processAuthenticatedUser, processSignedOutUser, setIsLoading]);
}

function useOfflineRecovery(
  isOfflineSession: boolean,
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>,
  lastFbUidRef: React.MutableRefObject<string | null>,
): void {
  useEffect(() => {
    if (!isOfflineSession) {
      return;
    }

    const handleOnline = () => {
      setIsOfflineSession(false);
      lastFbUidRef.current = null;
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [isOfflineSession, lastFbUidRef, setIsOfflineSession]);
}

function usePersistedAuthenticatedUser(user: UserProfile): void {
  useEffect(() => {
    if (user.role !== AuthRole.Anonymous) {
      saveUserToStorage(user);
    }
  }, [user]);
}
