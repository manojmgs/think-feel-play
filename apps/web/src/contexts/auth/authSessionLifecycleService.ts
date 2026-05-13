import type { MutableRefObject } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { AnalyticsService } from '@/services/AnalyticsService';
import { AuthRole, AuthSubscriptionStatus, type SubscriptionStatus, type UserProfile } from '../AuthCore';
import { getIdToken } from './FirebaseAuthService';
import { syncUserWithBackend as backendSyncUser } from './BackendSyncService';
import {
  cacheSubscriptionStatus,
  clearDemoSessionStorageIfNeeded,
  enqueueOfflineAction,
  generateFallbackId,
  isDemoSessionActive,
  isFtueCompleted,
  loadCachedSubscriptionStatus,
  loadStoredUserProfile,
  readDemoMetadata,
} from './authRuntimeService';
import {
  createAnonymousProfile,
  shouldClearDemoMetadataForCurrentUser,
  shouldPreserveLocalDemoSession,
} from './authSessionPolicy';
import { loadFirestoreSubscriptionStatus } from './subscriptionPaymentService';
import { resolveFirebaseProfile } from './firebaseProfileService';
import { clearUserFromStorage, saveUserToStorage } from './StorageService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';
const MAX_SYNC_ATTEMPTS = 1;

export type SubscriptionRefreshFn = (
  opts?: { force?: boolean },
) => Promise<SubscriptionStatus>;

export interface SessionStateSetters {
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  setFirebaseUser: React.Dispatch<React.SetStateAction<FirebaseUser | null>>;
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface SessionTrackingRefs {
  syncAttemptsRef: MutableRefObject<Map<string, number>>;
  syncingRef: MutableRefObject<Set<string>>;
  loginTrackedRef: MutableRefObject<Set<string>>;
  lastFbUidRef: MutableRefObject<string | null>;
  refreshSubscriptionStatusRef: MutableRefObject<SubscriptionRefreshFn | null>;
}

/**
 * Refresh subscription state for the active user with cache-aware behavior.
 */
export async function refreshSubscriptionStatusForUser(
  user: UserProfile,
  setUser: SessionStateSetters['setUser'],
  opts?: { force?: boolean },
): Promise<SubscriptionStatus> {
  if (user.role === AuthRole.Anonymous) {
    return AuthSubscriptionStatus.Inactive;
  }

  const cached = loadCachedSubscriptionStatus(user.id);
  if (!opts?.force && cached) {
    return cached;
  }

  const status = await loadFirestoreSubscriptionStatus(
    user.id,
    loadCachedSubscriptionStatus,
  );
  cacheSubscriptionStatus(user.id, status);
  setUser((prev) => ({ ...prev, subscriptionStatus: status }));
  return status;
}

/**
 * Process a Firebase-authenticated user and hydrate the app profile/session state.
 */
export async function processAuthenticatedSession(
  fbUser: FirebaseUser,
  state: SessionStateSetters,
  refs: SessionTrackingRefs,
): Promise<void> {
  clearDemoStateForCurrentSession(fbUser);

  if (refs.lastFbUidRef.current === fbUser.uid) {
    state.setFirebaseUser(fbUser);
    return;
  }

  refs.lastFbUidRef.current = fbUser.uid;
  state.setFirebaseUser(fbUser);

  try {
    const profile = await resolveFirebaseProfile(fbUser);
    state.setUser(profile);
    saveUserToStorage(profile);

    void trackLogin(profile, refs.loginTrackedRef);
    void syncResolvedUserWithBackend(profile, refs);
    applyCachedSubscriptionStatus(profile, state.setUser);
    void refs.refreshSubscriptionStatusRef.current?.({ force: true });
    trackSessionRestore(profile);
  } catch (error) {
    console.error('[AuthContext] Error processing authenticated user:', error);
  }
}

/**
 * Process a signed-out auth event, including offline restore and demo preservation.
 */
export function processSignedOutSession(
  state: SessionStateSetters,
  refs: Pick<
    SessionTrackingRefs,
    'syncAttemptsRef' | 'syncingRef' | 'loginTrackedRef' | 'lastFbUidRef'
  >,
): void {
  const cachedProfile = loadStoredUserProfile();
  if (shouldRestoreOfflineSession(cachedProfile)) {
    state.setFirebaseUser(null);
    state.setUser(cachedProfile as UserProfile);
    state.setIsOfflineSession(true);
    return;
  }

  state.setIsOfflineSession(false);
  resetTrackingRefs(refs);

  if (!shouldPreserveLocalDemoOnSignOut()) {
    clearDemoSessionStorageIfNeeded();
  }

  state.setFirebaseUser(null);
  clearUserFromStorage();
  state.setUser(createAnonymousProfile(generateFallbackId()));
}

/**
 * Reset session-scoped tracking refs after sign-out or reconnect.
 */
export function resetTrackingRefs(
  refs: Pick<
    SessionTrackingRefs,
    'syncAttemptsRef' | 'syncingRef' | 'loginTrackedRef' | 'lastFbUidRef'
  >,
): void {
  refs.lastFbUidRef.current = null;
  refs.loginTrackedRef.current.clear();
  refs.syncAttemptsRef.current.clear();
  refs.syncingRef.current.clear();
}

function clearDemoStateForCurrentSession(fbUser: FirebaseUser | null): void {
  const currentEmail = fbUser?.email || null;
  if (!shouldClearDemoMetadataForCurrentUser({
    metadata: readDemoMetadata(),
    currentEmail,
  })) {
    return;
  }

  clearDemoSessionStorageIfNeeded();
}

function shouldRestoreOfflineSession(
  cachedProfile: UserProfile | null,
): boolean {
  const deviceOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  return !deviceOnline && Boolean(cachedProfile?.firebaseUid);
}

function shouldPreserveLocalDemoOnSignOut(): boolean {
  return shouldPreserveLocalDemoSession({
    metadata: readDemoMetadata(),
    currentEmail: null,
    sessionActive: isDemoSessionActive(),
    ftueCompleted: isFtueCompleted(),
  });
}

function applyCachedSubscriptionStatus(
  profile: UserProfile,
  setUser: SessionStateSetters['setUser'],
): void {
  const cached = loadCachedSubscriptionStatus(profile.id);
  if (!cached) {
    return;
  }

  setUser((prev) => ({ ...prev, subscriptionStatus: cached }));
}

function trackSessionRestore(profile: UserProfile): void {
  AnalyticsService.trackEvent('SESSION_RESTORE', {
    userId: profile.id,
    emailOrPhone: profile.emailOrPhone,
    details: { role: profile.role, method: 'firebase' },
  });
}

async function trackLogin(
  profile: UserProfile,
  loginGuard: MutableRefObject<Set<string>>,
): Promise<void> {
  const uid = guardTrackedLogin(profile, loginGuard);
  if (!uid) {
    return;
  }

  await updateFirestoreLoginCount(uid);
  await notifyBackendLogin(uid);
}

function guardTrackedLogin(
  profile: UserProfile,
  loginGuard: MutableRefObject<Set<string>>,
): string | null {
  if (!profile.firebaseUid) {
    return null;
  }

  const uid = profile.firebaseUid;
  if (loginGuard.current.has(uid)) {
    return null;
  }

  loginGuard.current.add(uid);
  return uid;
}

async function updateFirestoreLoginCount(uid: string): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      await updateDoc(userRef, {
        loginCount: increment(1),
        lastLoginAt: serverTimestamp(),
      });
      return;
    }

    await setDoc(
      userRef,
      {
        id: uid,
        firebaseUid: uid,
        loginCount: 1,
        lastLoginAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    console.warn('[AuthContext] Failed to increment login count in Firestore', error);
  }
}

async function notifyBackendLogin(uid: string): Promise<void> {
  try {
    const token = auth.currentUser ? await auth.currentUser.getIdToken() : null;
    if (!token) {
      return;
    }

    void fetch(`${API_BASE_URL}/users/me/login`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-API-Version': '1.0.0',
      },
      body: JSON.stringify({ timestamp: new Date().toISOString() }),
    })
      .then((res) => handleBackendLoginResponse(res, uid))
      .catch((error) => enqueueBackendLoginRetry(uid, error));
  } catch (error) {
    console.warn('[AuthContext] Failed to call backend login increment', error);
  }
}

function handleBackendLoginResponse(res: Response, uid: string): void {
  if (res.ok) {
    return;
  }

  console.warn('[AuthContext] Backend login increment returned non-ok', res.status);
  if (res.status >= 500) {
    enqueueOfflineAction('LOGIN_TRACK', buildTimestampPayload(uid), uid);
  }
}

function enqueueBackendLoginRetry(uid: string, error: unknown): void {
  console.warn('[AuthContext] Backend login increment failed — enqueuing', error);
  enqueueOfflineAction('LOGIN_TRACK', buildTimestampPayload(uid), uid);
}

function buildTimestampPayload(uid: string): Record<string, unknown> {
  return { uid, timestamp: new Date().toISOString() };
}

async function syncResolvedUserWithBackend(
  profile: UserProfile,
  refs: Pick<SessionTrackingRefs, 'syncAttemptsRef' | 'syncingRef'>,
): Promise<boolean> {
  const userId = profile.firebaseUid || profile.id;
  if (refs.syncingRef.current.has(userId)) {
    return false;
  }

  const attempts = refs.syncAttemptsRef.current.get(userId) || 0;
  if (attempts >= MAX_SYNC_ATTEMPTS) {
    return false;
  }

  refs.syncingRef.current.add(userId);
  try {
    const token = await getIdToken();
    if (!token) {
      return false;
    }

    const ok = await backendSyncUser(profile, token);
    if (ok) {
      refs.syncAttemptsRef.current.set(userId, 0);
      return true;
    }

    markProfileSyncFailure(userId, refs.syncAttemptsRef);
    return false;
  } catch (error) {
    console.warn('[AuthContext] Failed to sync user with backend:', error);
    markProfileSyncFailure(userId, refs.syncAttemptsRef);
    return false;
  } finally {
    refs.syncingRef.current.delete(userId);
  }
}

function markProfileSyncFailure(
  userId: string,
  syncAttemptsRef: MutableRefObject<Map<string, number>>,
): void {
  syncAttemptsRef.current.set(userId, MAX_SYNC_ATTEMPTS);
  enqueueOfflineAction('UPDATE_PROFILE', { uid: userId }, userId);
}

