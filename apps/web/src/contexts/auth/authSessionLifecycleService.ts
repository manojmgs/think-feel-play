import type { MutableRefObject } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AnalyticsService } from '@/services/AnalyticsService';
import { AuthRole, AuthSubscriptionStatus, type SubscriptionStatus, type UserProfile } from '../AuthCore';
import {
  cacheSubscriptionStatus,
  clearDemoSessionStorageIfNeeded,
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
import { loadSubscriptionStatus } from './subscriptionPaymentService';
import { resolveSupabaseProfile } from './SupabaseProfileService';
import { trackLoginCount } from './SupabaseProfileService';
import { clearUserFromStorage, saveUserToStorage } from './StorageService';

export type SubscriptionRefreshFn = (
  opts?: { force?: boolean },
) => Promise<SubscriptionStatus>;

export interface SessionStateSetters {
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  setSupabaseSession: React.Dispatch<React.SetStateAction<Session | null>>;
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface SessionTrackingRefs {
  syncAttemptsRef: MutableRefObject<Map<string, number>>;
  syncingRef: MutableRefObject<Set<string>>;
  loginTrackedRef: MutableRefObject<Set<string>>;
  lastUidRef: MutableRefObject<string | null>;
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
    return AuthSubscriptionStatus.Free;
  }

  const cached = loadCachedSubscriptionStatus(user.id);
  if (!opts?.force && cached) {
    return cached;
  }

  const status = await loadSubscriptionStatus(
    user.id,
    loadCachedSubscriptionStatus,
  );
  cacheSubscriptionStatus(user.id, status);
  setUser((prev) => ({ ...prev, subscriptionStatus: status }));
  return status;
}

/**
 * Process a Supabase-authenticated session and hydrate app profile/session state.
 * Replaces processAuthenticatedSession (Firebase version).
 */
export async function processAuthenticatedSession(
  session: Session,
  state: SessionStateSetters,
  refs: SessionTrackingRefs,
): Promise<void> {
  const supabaseUser = session.user;
  clearDemoStateForCurrentSession(supabaseUser.email ?? null);

  if (refs.lastUidRef.current === supabaseUser.id) {
    state.setSupabaseSession(session);
    return;
  }

  refs.lastUidRef.current = supabaseUser.id;
  state.setSupabaseSession(session);

  try {
    const profile = await resolveSupabaseProfile(supabaseUser);
    state.setUser(profile);
    saveUserToStorage(profile);

    void trackLoginGuarded(profile, refs.loginTrackedRef);
    applyCachedSubscriptionStatus(profile, state.setUser);
    void refs.refreshSubscriptionStatusRef.current?.({ force: true });
    trackSessionRestore(profile);
  } catch (error) {
    console.error('[AuthContext] Error processing authenticated user:', error);
  }
}

/**
 * Process a signed-out auth event including offline restore and demo preservation.
 */
export function processSignedOutSession(
  state: SessionStateSetters,
  refs: Pick<SessionTrackingRefs, 'syncAttemptsRef' | 'syncingRef' | 'loginTrackedRef' | 'lastUidRef'>,
): void {
  const cachedProfile = loadStoredUserProfile();
  if (shouldRestoreOfflineSession(cachedProfile)) {
    state.setSupabaseSession(null);
    state.setUser(cachedProfile as UserProfile);
    state.setIsOfflineSession(true);
    return;
  }

  state.setIsOfflineSession(false);
  resetTrackingRefs(refs);

  if (!shouldPreserveLocalDemoOnSignOut()) {
    clearDemoSessionStorageIfNeeded();
  }

  state.setSupabaseSession(null);
  clearUserFromStorage();
  state.setUser(createAnonymousProfile(generateFallbackId()));
}

/**
 * Reset session-scoped tracking refs after sign-out or reconnect.
 */
export function resetTrackingRefs(
  refs: Pick<SessionTrackingRefs, 'syncAttemptsRef' | 'syncingRef' | 'loginTrackedRef' | 'lastUidRef'>,
): void {
  refs.lastUidRef.current = null;
  refs.loginTrackedRef.current.clear();
  refs.syncAttemptsRef.current.clear();
  refs.syncingRef.current.clear();
}

function clearDemoStateForCurrentSession(currentEmail: string | null): void {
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
  return !deviceOnline && Boolean(cachedProfile?.id);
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
    details: { role: profile.role, method: 'supabase' },
  });
}

async function trackLoginGuarded(
  profile: UserProfile,
  loginGuard: MutableRefObject<Set<string>>,
): Promise<void> {
  const uid = profile.id;
  if (!uid || loginGuard.current.has(uid)) return;
  loginGuard.current.add(uid);
  await trackLoginCount(uid);
}

