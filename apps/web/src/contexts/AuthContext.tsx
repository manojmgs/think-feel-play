import React, { useState, useEffect, useRef, ReactNode, useCallback } from 'react';
import { AnalyticsService } from '@/services/AnalyticsService';
import { userMetadataService } from '@/services/UserMetadataService';
import { getTrialEndDate, isTrialExpired, getTrialDaysRemaining as calcTrialDaysRemaining, getCountryFromLocale } from '@/config/pricing';
import { auth, db } from '@/config/firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
  sendEmailVerification,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, increment, updateDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { AuthContext as CoreAuthContext, AuthContextType, UserProfile, UserRole, UserType, SubscriptionStatus } from './AuthCore';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from '@/tokens';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';

// Re-export types for backward compatibility
export type { UserProfile, UserRole, UserType, SubscriptionStatus } from './AuthCore';

// Export the actual context so other modules importing from '@/contexts/AuthContext' get it
export const AuthContext = CoreAuthContext as React.Context<AuthContextType | undefined>;

// Storage keys and helpers
const STORAGE_KEY = 'userProfile';
const SUB_STATUS_KEY = 'subscriptionStatusCache_v1';

// Simple ID generator for fallback
const generateId = () => {
  if (typeof crypto !== 'undefined') {
    try {
      const c = crypto as unknown as { randomUUID?: () => string };
      if (typeof c.randomUUID === 'function') return c.randomUUID();
    } catch {
      // ignore
    }
  }
  return Math.random().toString(36).substring(2, 15);
};

// Payment details type
type PaymentDetails = {
  method?: string;
  amount?: number;
  currency?: string;
  transactionId?: string;
  transaction_id?: string;
  paymentIntentId?: string;
  billingInterval?: 'month' | 'year';
  sku?: string;
};

/** Enqueue an action in the offline-first pending queue (fire-and-forget). */
function enqueueOfflineAction(
  type: PendingAction['type'],
  payload: Record<string, unknown>,
  originUid?: string,
): void {
  try {
    const queue = ServiceContainer.resolve<IPendingActionsQueue>(TOKENS.PendingActionsQueue);
    if (!queue.isAvailable()) return;
    void queue.enqueue({
      id: generateId(),
      type,
      payload,
      createdAt: Date.now(),
      retryCount: 0,
      originUid,
    });
  } catch {
    // DI not yet initialised at module load — safe to skip
  }
}

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// --- Provider Component ---

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>({
    id: generateId(),
    role: 'anonymous',
    userType: 'player',
  });
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOfflineSession, setIsOfflineSession] = useState(false);

  const isAuthenticated = user.role !== 'anonymous' && (!!firebaseUser || isOfflineSession);

  // --- Refs/guards (single canonical definitions) ---
  // Sync guards
  const syncAttemptsRef = useRef<Map<string, number>>(new Map());
  const syncingRef = useRef<Set<string>>(new Set()); // Prevent simultaneous syncs for same user
  const MAX_SYNC_ATTEMPTS = 1; // Only try once, then give up (avoid loops/rate limit)

  // Login tracking guard
  const loginTrackedRef = useRef<Set<string>>(new Set()); // Ensure we only increment once per session

  // Auth callback guard
  const lastFbUidRef = useRef<string | null>(null); // Avoid re-processing same FB user repeatedly
  // Keep a ref for refreshSubscriptionStatus to avoid re-subscribing auth listener
  const refreshSubscriptionStatusRef = useRef<typeof refreshSubscriptionStatus | null>(null);

  // --- Track login in Firestore and backend ---
  const trackLogin = async (profile: UserProfile) => {
    if (!profile || !profile.firebaseUid) return;
    const uid = profile.firebaseUid;

    // Avoid duplicate tracking in same session
    if (loginTrackedRef.current.has(uid)) {
      console.debug('[AuthContext] Login already tracked for user, skipping:', uid);
      return;
    }
    loginTrackedRef.current.add(uid);

    // Fire-and-forget: update Firestore login count and last login
    try {
      const userRef = doc(db, 'users', uid);
      // Use updateDoc if document exists, otherwise setDoc with merge
      const snap = await getDoc(userRef);
      if (snap.exists()) {
         await updateDoc(userRef, {
           loginCount: increment(1),
           lastLoginAt: serverTimestamp(),
         });
       } else {
         await setDoc(userRef, {
           id: uid, // Use firebaseUid as canonical id
           firebaseUid: uid,
           // Keep Firestore minimal; DB is source of truth for identity fields.
           // Firebase Auth already stores email/displayName; MariaDB stores authoritative user profile.
           // Firestore here is only for lightweight analytics/login tracking.
           loginCount: 1,
           lastLoginAt: serverTimestamp(),
           createdAt: serverTimestamp(),
         }, { merge: true });
       }
       console.log('[AuthContext] ✅ Login count incremented in Firestore for', uid);
    } catch (e) {
      console.warn('[AuthContext] Failed to increment login count in Firestore', e);
    }

    // Try backend increment endpoint (non-blocking, guarded)
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken() : null;
      if (token) {
        // Respect backend rate limiting: only attempt once per session (loginTrackedRef)
        void fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1'}/users/me/login`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-API-Version': '1.0.0',
          },
          body: JSON.stringify({ timestamp: new Date().toISOString() }),
        }).then(res => {
          if (!res.ok) {
            console.warn('[AuthContext] Backend login increment returned non-ok', res.status);
            if (res.status >= 500) {
              // Server error — enqueue for retry
              enqueueOfflineAction('LOGIN_TRACK', { uid, timestamp: new Date().toISOString() }, uid);
            }
          } else {
            console.log('[AuthContext] ✅ Backend login incremented');
          }
        }).catch(err => {
          console.warn('[AuthContext] Backend login increment failed — enqueuing', err);
          enqueueOfflineAction('LOGIN_TRACK', { uid, timestamp: new Date().toISOString() }, uid);
        });
      }
    } catch (e) {
      console.warn('[AuthContext] Failed to call backend login increment', e);
    }
  };

  // --- Subscription Status Helpers (canonical implementations) ---
  const loadCachedSubscriptionStatus = (userId: string): SubscriptionStatus | null => {
    try {
      const raw = localStorage.getItem(SUB_STATUS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { userId: string; status: SubscriptionStatus; ts: number };
      if (!parsed || parsed.userId !== userId) return null;
      return parsed.status;
    } catch {
      return null;
    }
  };

  const cacheSubscriptionStatus = (userId: string, status: SubscriptionStatus) => {
    try {
      localStorage.setItem(SUB_STATUS_KEY, JSON.stringify({ userId, status, ts: Date.now() }));
    } catch {
      // ignore
    }
  };

  const fetchSubscriptionStatusOnce = useCallback(async (userId: string): Promise<SubscriptionStatus> => {
    try {
      const snap = await getDoc(doc(db, 'subscriptions', userId));
      if (!snap.exists()) return 'inactive';
      const data = snap.data() as { status?: string };
      return (data?.status === 'active' ? 'active' : 'inactive');
    } catch (e) {
      console.warn('[AuthContext] fetchSubscriptionStatusOnce failed', e);
      return loadCachedSubscriptionStatus(userId) || 'inactive';
    }
  }, []);

  const refreshSubscriptionStatus = useCallback(async (opts?: { force?: boolean }): Promise<SubscriptionStatus> => {
    if (!user || user.role === 'anonymous') return 'inactive';

    const cached = loadCachedSubscriptionStatus(user.id);
    if (!opts?.force && cached) {
      return cached;
    }

    const status = await fetchSubscriptionStatusOnce(user.id);
    cacheSubscriptionStatus(user.id, status);
    setUser((prev) => ({ ...prev, subscriptionStatus: status }));
    return status;
  }, [user, fetchSubscriptionStatusOnce]);

  // Keep ref to refreshSubscriptionStatus up-to-date so the auth listener can call it
  useEffect(() => { refreshSubscriptionStatusRef.current = refreshSubscriptionStatus; }, [refreshSubscriptionStatus]);

  // --- Firebase User to UserProfile Conversion ---
  const firebaseUserToProfile = async (fbUser: FirebaseUser): Promise<UserProfile> => {
    const userId = fbUser.uid;

    // CRITICAL: Read custom claims from Firebase Auth token (where Admin SDK sets them)
    let customClaims: Record<string, unknown> = {};
    try {
      const idTokenResult = await fbUser.getIdTokenResult();
      customClaims = idTokenResult.claims;
      console.log('[AuthContext] Custom claims from token:', customClaims);
    } catch (e) {
      console.warn('[AuthContext] Failed to get custom claims from token', e);
    }

    // Try to get existing user data from Firestore
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        const userData = userDoc.data();

        // Priority: custom claims from token > Firestore data > defaults
        const role = (customClaims.role as UserRole) || userData.role || 'freePlayer';
        const userType = (customClaims.userType as UserType) || userData.userType || 'player';

        console.log('[AuthContext] User profile resolved:', { role, userType, fromClaims: !!customClaims.role });

        return {
          id: userId,
          firebaseUid: fbUser.uid,
          emailOrPhone: fbUser.email || fbUser.phoneNumber || undefined,
          displayName: fbUser.displayName || userData.displayName || null,
          photoURL: fbUser.photoURL || userData.photoURL || null,
          role,
          userType,
          subscriptionStatus: userData.subscriptionStatus || 'inactive',
        };
      }
    } catch (e) {
      console.warn('[AuthContext] Failed to fetch user from Firestore', e);
    }

    // Default profile for new users (also check custom claims)
    const role = (customClaims.role as UserRole) || 'freePlayer';
    const userType = (customClaims.userType as UserType) || 'player';

    console.log('[AuthContext] New user profile with custom claims:', { role, userType });

    return {
      id: userId,
      firebaseUid: fbUser.uid,
      emailOrPhone: fbUser.email || fbUser.phoneNumber || undefined,
      displayName: fbUser.displayName || null,
      photoURL: fbUser.photoURL || null,
      role,
      userType,
      subscriptionStatus: 'inactive',
    };
  };


  // --- Sync User with Backend MariaDB ---
  // This ensures the user exists in the backend database (auto-creates on first call)
  const syncUserWithBackend = async (fbUser: FirebaseUser) => {
    const userId = fbUser.uid;

    // Skip if already syncing for this user
    if (syncingRef.current.has(userId)) {
      console.warn('[AuthContext] ⚠️ Sync already in progress for user:', userId);
      return false;
    }

    // Skip if we've already tried too many times
    const attempts = syncAttemptsRef.current.get(userId) || 0;
    if (attempts >= MAX_SYNC_ATTEMPTS) {
      console.warn('[AuthContext] ⚠️ Max sync attempts reached for user:', userId);
      return false;
    }

    syncingRef.current.add(userId); // Mark as syncing
    try {
      const token = await fbUser.getIdToken();
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1'}/users/me`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-API-Version': '1.0.0',
          },
        }
      );

      if (response.ok) {
        console.log('[AuthContext] ✅ User synced with backend database');
        syncAttemptsRef.current.set(userId, 0); // Reset counter on success
        syncingRef.current.delete(userId);
        return true;
      } else if (response.status === 429) {
        // Rate limited - give up immediately (don't retry)
        console.warn('[AuthContext] Backend rate limited (429). Skipping sync.');
        syncAttemptsRef.current.set(userId, MAX_SYNC_ATTEMPTS);
        syncingRef.current.delete(userId);
        return false;
      } else {
        console.warn('[AuthContext] Backend sync returned:', response.status);
        syncAttemptsRef.current.set(userId, MAX_SYNC_ATTEMPTS);
        syncingRef.current.delete(userId);
        return false;
      }
    } catch (e) {
      console.warn('[AuthContext] Failed to sync user with backend:', e);
      syncAttemptsRef.current.set(userId, MAX_SYNC_ATTEMPTS);
      syncingRef.current.delete(userId);
      // Enqueue so the sync retries when service is back
      enqueueOfflineAction('UPDATE_PROFILE', { uid: userId }, userId);
      return false;
    }
  };

  // --- Save User to Firestore ---
  // CRITICAL: Always use firebaseUid as document key (single source of truth)
  // Backend handles MariaDB sync, this is just for Firestore consistency
  const saveUserToFirestore = async (profile: UserProfile, _isNewUser = false) => {
    if (!profile.firebaseUid) {
      console.warn('[AuthContext] Cannot save to Firestore - missing firebaseUid');
      return;
    }
    const minimalData = {
      id: profile.firebaseUid,
      firebaseUid: profile.firebaseUid,
      emailOrPhone: profile.emailOrPhone || null,
      displayName: profile.displayName || null,
      role: profile.role,
      userType: profile.userType,
      loginCount: 1,
      updatedAt: serverTimestamp(),
    };
    try {
      const userRef = doc(db, 'users', profile.firebaseUid);
      await setDoc(userRef, minimalData, { merge: true });
      console.log('[AuthContext] ✅ Firestore user doc saved (single entry)', profile.firebaseUid);
    } catch (e) {
      console.warn('[AuthContext] Firestore write failed — enqueuing for later sync', e);
      // Enqueue for offline sync so data is not lost
      enqueueOfflineAction('UPDATE_PROFILE', minimalData as unknown as Record<string, unknown>, profile.firebaseUid);
    }
  };

  const clearDemoLocalStateIfNotMatchingUser = (fbUser: FirebaseUser | null) => {
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      if (!raw) return;
      const meta = JSON.parse(raw) as { demoEmail?: string; isDemo?: boolean; localOnly?: boolean };
      const currentEmail = fbUser?.email || null;
      // If a real user signs in (or different email), demo state must not apply.
      if (meta?.isDemo && meta?.localOnly === true && !currentEmail) {
        return;
      }
      if (!meta?.isDemo || !meta?.demoEmail || !currentEmail || currentEmail !== meta.demoEmail) {
        localStorage.removeItem('pequemente_demo_metadata');
        localStorage.removeItem('pequemente_demo_verified');
        localStorage.removeItem('pequemente_demo_policy_accepted');
        try {
          sessionStorage.removeItem('pequemente_demo_session_active');
          sessionStorage.removeItem('pequemente_demo_local_only');
        } catch {
          // ignore
        }
      }
    } catch {
      // If parsing fails, clear to be safe
      try {
        localStorage.removeItem('pequemente_demo_metadata');
        localStorage.removeItem('pequemente_demo_verified');
        localStorage.removeItem('pequemente_demo_policy_accepted');
        sessionStorage.removeItem('pequemente_demo_session_active');
        sessionStorage.removeItem('pequemente_demo_local_only');
      } catch {
        // ignore
      }
    }
  };

  // --- Firebase Auth State Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setIsLoading(true);

      if (fbUser) {
        // Ensure demo metadata can't leak into real users
        clearDemoLocalStateIfNotMatchingUser(fbUser);

        // If we've already processed this exact Firebase UID in this session, skip heavy work.
        if (lastFbUidRef.current === fbUser.uid) {
          console.debug('[AuthContext] Skipping repeated onAuthStateChanged for same UID:', fbUser.uid);
          setFirebaseUser(fbUser);
          setIsLoading(false);
          return;
        }

        // Mark this UID as processed for this session
        lastFbUidRef.current = fbUser.uid;

        // User is signed in
        setFirebaseUser(fbUser);
        const profile = await firebaseUserToProfile(fbUser);
        setUser(profile);

        // Cache locally
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));

        // Track login (Firestore + backend) - non-blocking
        void trackLogin(profile);

        // Sync user with backend MariaDB (auto-creates user record if needed)
        void syncUserWithBackend(fbUser);

        // Refresh subscription status
        const cached = loadCachedSubscriptionStatus(profile.id);
        if (cached) {
          setUser(prev => ({ ...prev, subscriptionStatus: cached }));
        }
        // Refresh subscription status (stable via useCallback)
        void refreshSubscriptionStatusRef.current?.({ force: true });

        // Track session
        AnalyticsService.trackEvent('SESSION_RESTORE', {
          userId: profile.id,
          emailOrPhone: profile.emailOrPhone,
          details: { role: profile.role, method: 'firebase' }
        });
      } else {
        // User is signed out — but check if this is a real sign-out or a network failure.
        // When the device is offline, Firebase fires null (can't verify token) even though
        // the user has an active session. We detect this and restore from localStorage cache.
        const deviceOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
        const cachedProfileRaw = (() => {
          try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
        })();
        const cachedProfile = cachedProfileRaw ? (() => {
          try { return JSON.parse(cachedProfileRaw) as UserProfile; } catch { return null; }
        })() : null;

        if (!deviceOnline && cachedProfile?.firebaseUid) {
          // Offline + cached profile → treat as offline session, do NOT clear state
          console.info('[AuthContext] Offline + cached profile → restoring as offline session');
          setFirebaseUser(null);
          setUser(cachedProfile);
          setIsOfflineSession(true);
          setIsLoading(false);
          return;
        }

        // Genuine sign-out: clear offline session flag
        setIsOfflineSession(false);

        // Clear last processed UID so future sign-ins will be processed
        lastFbUidRef.current = null;
        // Preserve local-only demo sessions so offline demo can survive auth failures / refresh.
        // BUG FIX (April 2026): sessionStorage is wiped on every page reload (it's tab-ephemeral).
        // The old check required sessionStorage.demo_session_active === 'true', which meant a valid
        // local-only demo session was deleted on EVERY page reload when Firebase was unavailable.
        // Fix: also treat a completed FTUE as proof that the local demo is a valid ongoing session.
        try {
          const raw = localStorage.getItem('pequemente_demo_metadata');
          const meta = raw ? JSON.parse(raw) as { isDemo?: boolean; localOnly?: boolean } : null;
          const ftueDone = localStorage.getItem('pequemente_ftue_completed') === 'true';
          const preserveLocalDemo = !!meta?.isDemo && meta?.localOnly === true && (
            sessionStorage.getItem('pequemente_demo_session_active') === 'true' ||
            ftueDone  // If FTUE was completed, this local demo is an active ongoing session
          );

          if (!preserveLocalDemo) {
            localStorage.removeItem('pequemente_demo_metadata');
            localStorage.removeItem('pequemente_demo_verified');
            localStorage.removeItem('pequemente_demo_policy_accepted');
            sessionStorage.removeItem('pequemente_demo_session_active');
            sessionStorage.removeItem('pequemente_demo_local_only');
          }
        } catch {
          // ignore
        }

        setFirebaseUser(null);
        // Strict mode: no legacy localStorage auth. Always reset to anonymous.
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }

        setUser({
          id: generateId(),
          role: 'anonymous',
          userType: 'player',
        });
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Persist user changes to localStorage
  useEffect(() => {
    if (user.role !== 'anonymous') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }
  }, [user]);

  // When device comes back online while in an offline session, clear the flag so
  // Firebase's onAuthStateChanged can re-fire and fully restore the session.
  useEffect(() => {
    if (!isOfflineSession) return;
    const handleOnline = () => {
      console.info('[AuthContext] Device back online — clearing offline session flag');
      setIsOfflineSession(false);
      lastFbUidRef.current = null; // Allow onAuthStateChanged to re-process
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [isOfflineSession]);

  // --- Auth Methods ---

  // Email/Password Sign In
  const signInWithEmail = async (email: string, password: string): Promise<void> => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const profile = await firebaseUserToProfile(result.user);
    setUser(profile);

    AnalyticsService.trackEvent('LOGIN', {
      userId: profile.id,
      emailOrPhone: email,
      details: { method: 'email' }
    });
  };

  // Email/Password Sign Up
  const signUpWithEmail = async (email: string, password: string, displayName: string, skipEmailVerification?: boolean): Promise<void> => {
    const result = await createUserWithEmailAndPassword(auth, email, password);

    // Update display name
    await updateProfile(result.user, { displayName });

    // Send verification email (emulator will accept this and production sends real email)
    // Skip for demo accounts to prevent screen hang
    if (!skipEmailVerification) {
      try {
        await sendEmailVerification(result.user);
      } catch (e) {
        console.warn('[AuthContext] sendEmailVerification failed', e);
      }
    }

    const profile: UserProfile = {
      id: result.user.uid,
      firebaseUid: result.user.uid,
      emailOrPhone: email,
      displayName,
      role: 'freePlayer',
      userType: 'player',
      subscriptionStatus: 'inactive',
    };

    // Save to Firestore with metadata (new user)
    await saveUserToFirestore(profile, true);
    setUser(profile);

    AnalyticsService.trackEvent('SIGNUP', {
      userId: profile.id,
      emailOrPhone: email,
      displayName,
      details: { method: 'email' }
    });
  };

  // Client-side resend (uses Firebase client SDK)
  const resendClientVerification = async (): Promise<boolean> => {
    try {
      const current = auth.currentUser as FirebaseUser | null;
      if (!current) return false;
      await sendEmailVerification(current);
      return true;
    } catch (e) {
      console.warn('[AuthContext] resendClientVerification failed', e);
      return false;
    }
  };

  // Server-side request (generate link via admin SDK) — useful for emulator
  const requestServerVerification = async (email?: string): Promise<{ link?: string } | null> => {
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken() : null;
      const headers: Record<string,string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const body = email ? JSON.stringify({ email }) : JSON.stringify({});
      const res = await fetch('/api/v1/users/send-verification', { method: 'POST', headers, body });
      if (!res.ok) {
        console.warn('[AuthContext] requestServerVerification non-ok', await res.text());
        return null;
      }
      return await res.json();
    } catch (e) {
      console.warn('[AuthContext] requestServerVerification failed', e);
      return null;
    }
  };

  // Google Sign In
  const signInWithGoogle = async (): Promise<void> => {
    const result = await signInWithPopup(auth, googleProvider);

    // Check if user exists in Firestore to determine if new
    const userDoc = await getDoc(doc(db, 'users', result.user.uid));
    const isNewUser = !userDoc.exists();

    const profile = await firebaseUserToProfile(result.user);

    // Save/update in Firestore (with metadata if new user)
    await saveUserToFirestore(profile, isNewUser);
    setUser(profile);

    AnalyticsService.trackEvent(isNewUser ? 'SIGNUP' : 'LOGIN', {
      userId: profile.id,
      emailOrPhone: profile.emailOrPhone,
      displayName: profile.displayName,
      details: { method: 'google', isNewUser }
    });
  };

  // Phone Sign In (returns verification ID for OTP)
  const signInWithPhone = async (phoneNumber: string): Promise<string | null> => {
    try {
      // Create recaptcha verifier
      const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved
        },
      });

      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);

      // Store confirmation result for verification
      (window as unknown as { confirmationResult?: unknown }).confirmationResult = confirmationResult;

      return confirmationResult.verificationId;
    } catch (error) {
      console.error('Phone sign in error:', error);
      throw error;
    }
  };

  // Admin Login
  const loginAdmin = async (username: string) => {
    const newUser: UserProfile = {
      id: `admin_${username}_${Date.now()}`,
      emailOrPhone: `${username}@admin.com`,
      displayName: username,
      role: 'admin',
      userType: 'player',
      subscriptionStatus: 'inactive'
    };

    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    cacheSubscriptionStatus(newUser.id, newUser.subscriptionStatus || 'inactive');

    AnalyticsService.trackEvent('ADMIN_LOGIN', { details: { username } });
  };

  // Logout
  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.warn('[AuthContext] Firebase sign out failed', e);
    }

    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SUB_STATUS_KEY);
    // Clear demo local state explicitly
    localStorage.removeItem('pequemente_demo_metadata');
    localStorage.removeItem('pequemente_demo_verified');
    localStorage.removeItem('pequemente_demo_policy_accepted');
    setFirebaseUser(null);
    setUser({
      id: generateId(),
      role: 'anonymous',
      userType: 'player',
    });
  };

  // Premium Upgrade
  const upgradeToPremium = async (paymentDetails?: Record<string, unknown>) => {
    if (!user || user.role === 'anonymous') {
      console.error('User must be logged in to upgrade');
      return;
    }

    const pd = paymentDetails as PaymentDetails | undefined;

    try {
      // Collect metadata for fraud prevention
      console.log('[upgradeToPremium] Collecting metadata for fraud prevention...');
      const metadata = await userMetadataService.getCompleteMetadata();
      console.log('[upgradeToPremium] Metadata collected:', {
        ip: metadata.ip,
        city: metadata.city,
        country: metadata.country,
        deviceType: metadata.deviceType
      });

      // For Stripe payments, activate immediately. For manual payments, set to pending
      const isStripePayment = pd?.method === 'stripe';

      if (isStripePayment) {
        // Stripe payments are verified server-side, activate immediately
        const status = await refreshSubscriptionStatus({ force: true });
        if (status !== 'active') {
          // Update subscription document for Stripe success
          const expiresAt = new Date();
          if (pd?.billingInterval === 'month') {
            expiresAt.setMonth(expiresAt.getMonth() + 1);
          } else {
            expiresAt.setFullYear(expiresAt.getFullYear() + 1);
          }

          const subPayload = {
            userId: user.id,
            status: 'active',
            tier: 'premium_player',
            billingInterval: pd?.billingInterval || 'year',
            expiresAt: expiresAt.toISOString(),
            lastPaymentMethod: pd?.method,
            lastPaymentAmount: pd?.amount,
            lastPaymentCurrency: pd?.currency,
          };

          try {
            await setDoc(doc(db, 'subscriptions', user.id), {
              ...subPayload,
              updatedAt: serverTimestamp()
            }, { merge: true });
          } catch (firestoreErr) {
            console.warn('[upgradeToPremium] Firestore write failed — enqueuing for sync', firestoreErr);
            enqueueOfflineAction('SUBSCRIPTION_UPDATE', subPayload as unknown as Record<string, unknown>, user.firebaseUid);
          }
        }
      } else {
        // Manual payments need verification - set status to pending
        toast({
          title: 'Payment Reported',
          description: 'We will verify your transfer and activate your account within 24 hours.'
        });

        // Log pending subscription
        await setDoc(doc(db, 'subscriptions', user.id), {
          userId: user.id,
          status: 'pending_verification',
          tier: 'premium_player',
          billingInterval: pd?.billingInterval || 'year',
          pendingSince: serverTimestamp(),
          lastPaymentMethod: pd?.method,
          lastPaymentAmount: pd?.amount,
          lastPaymentCurrency: pd?.currency,
          updatedAt: serverTimestamp()
        }, { merge: true });

        return; // Don't activate yet for manual payments
      }

      const updatedUser: UserProfile = {
        ...user,
        role: (user.role === 'freePlayer' ? 'premiumPlayer' : user.role) as UserRole,
        subscriptionStatus: 'active',
        billingInterval: pd?.billingInterval
      };
      setUser(updatedUser);

      if (updatedUser.firebaseUid) {
        await saveUserToFirestore(updatedUser, false);
      }

      AnalyticsService.trackEvent('PAYMENT_SUCCESS', {
        userId: updatedUser.id,
        emailOrPhone: updatedUser.emailOrPhone,
        displayName: updatedUser.displayName,
        details: {
          tier: 'premiumPlayer',
          method: pd?.method || 'unknown',
          amount: pd?.amount || 0,
          currency: pd?.currency || 'USD',
          billingInterval: pd?.billingInterval || 'year',
          transactionId: pd?.transactionId || pd?.transaction_id || pd?.paymentIntentId || null
        }
      });

      toast({
        title: 'Payment successful',
        description: 'Premium is now unlocked!'
      });
    } catch (error) {
      console.error('[upgradeToPremium] failed', error);

      // Log payment failure
      try {
        const failureLogId = `failure_${user.id}_${Date.now()}`;
        await setDoc(doc(db, 'payment_logs', failureLogId), {
          userId: user.id,
          firebaseUid: user.firebaseUid || null,
          status: 'failed',
          method: pd?.method || 'unknown',
          amount: pd?.amount || 0,
          currency: pd?.currency || 'USD',
          errorMessage: error instanceof Error ? error.message : String(error),
          createdAt: serverTimestamp()
        });
      } catch (e) {
        console.warn('[upgradeToPremium] failed to log payment failure', e);
      }

      toast({
        title: 'Payment failed',
        description: 'We could not complete the upgrade.'
      });
    }
  };

  // Admin Role Upgrade
  const upgradeAdminRole = async (newRole: 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin') => {
    if (!user || user.role === 'anonymous') {
      console.error('User must be logged in to upgrade role');
      return;
    }

    const updatedUser: UserProfile = {
      ...user,
      role: newRole,
      userType:
        newRole === 'parentAdmin' ? 'parent-admin' :
        newRole === 'teacherAdmin' ? 'teacher-admin' : 'college-admin',
      subscriptionStatus: 'active'
    };

    setUser(updatedUser);

    // Always use firebaseUid as document key (canonical identity)
    const docId = updatedUser.firebaseUid || user.firebaseUid;
    if (docId) {
      await saveUserToFirestore(updatedUser);
    } else {
      console.warn('[upgradeAdminRole] No firebaseUid available, skipping Firestore write');
    }
  };

  // Trial Management Methods
  const startTrial = async (trialDays: number) => {
    if (!user || user.role === 'anonymous') {
      console.error('User must be logged in to start trial');
      return;
    }

    // Check if user already had a trial
    if (user.trialStartedAt) {
      toast({
        title: 'Trial Already Used',
        description: 'You have already used your free trial.',
        variant: 'destructive'
      });
      return;
    }

    try {
      const now = new Date();
      const trialEndsAt = getTrialEndDate(trialDays);

      // Collect metadata for trial start
      const metadata = await userMetadataService.getCompleteMetadata();

      const updatedUser: UserProfile = {
        ...user,
        subscriptionStatus: 'trial',
        trialStartedAt: now.toISOString(),
        trialEndsAt: trialEndsAt.toISOString(),
        countryCode: metadata.countryCode || getCountryFromLocale()
      };

      setUser(updatedUser);

      // Update user in Firestore - always use firebaseUid as document key
      const docId = updatedUser.firebaseUid || user.firebaseUid;
      if (docId) {
        await saveUserToFirestore(updatedUser);
      } else {
        console.warn('[startTrial] No firebaseUid available, skipping Firestore user write');
      }

      // Update subscription document - use firebaseUid as canonical user identifier
      const subDocId = docId || user.id;
      const trialSubPayload = {
        userId: subDocId,
        status: 'trial',
        trialStartedAt: now.toISOString(),
        trialEndsAt: trialEndsAt.toISOString(),
      };
      try {
        await setDoc(doc(db, 'subscriptions', subDocId), {
          ...trialSubPayload,
          createdAt: serverTimestamp()
        }, { merge: true });
      } catch (firestoreErr) {
        console.warn('[startTrial] Firestore write failed — enqueuing for sync', firestoreErr);
        enqueueOfflineAction('SUBSCRIPTION_UPDATE', trialSubPayload as unknown as Record<string, unknown>, user.firebaseUid);
      }

      cacheSubscriptionStatus(user.id, 'trial');

      toast({
        title: '🎉 Trial Started!',
        description: `Enjoy ${trialDays} days of premium access.`
      });

      AnalyticsService.trackEvent('TRIAL_STARTED', {
        userId: user.id,
        emailOrPhone: user.emailOrPhone,
        details: { trialDays, countryCode: metadata.countryCode }
      });

    } catch (error) {
      console.error('[startTrial] failed', error);
      toast({
        title: 'Trial Start Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const isTrialActiveCheck = (): boolean => {
    if (user.subscriptionStatus !== 'trial') return false;
    if (!user.trialEndsAt) return false;
    return !isTrialExpired(user.trialEndsAt);
  };

  const getTrialDaysRemainingValue = (): number => {
    if (!user.trialEndsAt) return 0;
    return calcTrialDaysRemaining(user.trialEndsAt);
  };

  const getUserCountryCode = (): string => {
    return user.countryCode || getCountryFromLocale();
  };

  // Promote current session to 'parent' role
  // NOTE: This sets role to 'parent' but keeps userType as 'player' so they don't get
  // auto-redirected by TeacherEntryGuard. 'parent-admin' userType is for premium parents only.
  const markUserAsParent = useCallback(async (email?: string) => {
    if (!user || user.role === 'anonymous' || user.role === 'parent') return;

    const updatedUser: UserProfile = {
      ...user,
      role: 'parent',
      userType: 'player', // Keep as player, NOT parent-admin (to avoid auto-redirect)
      emailOrPhone: email || user.emailOrPhone, // Update email if provided
      subscriptionStatus: user.subscriptionStatus || 'inactive',
    };

    setUser(updatedUser);

    if (updatedUser.firebaseUid) {
      await saveUserToFirestore(updatedUser, false);
      try {
        const token = auth.currentUser ? await auth.currentUser.getIdToken() : null;
        if (token) {
          // Also update email in backend if provided
          await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1'}/users/me`, {
            method: email ? 'PUT' : 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
              'X-API-Version': '1.0.0'
            },
            ...(email ? { body: JSON.stringify({ email }) } : {}),
          });
        }
      } catch (err) {
        console.warn('[AuthContext] Failed to refresh backend user after marking as parent', err);
      }
    }
  }, [user, saveUserToFirestore]);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoading,
        isAuthenticated,
        isOfflineSession,
        loginAdmin,
        logout,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signInWithPhone,
        resendClientVerification,
        requestServerVerification,
        upgradeToPremium,
        upgradeAdminRole,
        refreshSubscriptionStatus,
        startTrial,
        isTrialActive: isTrialActiveCheck,
        getTrialDaysRemaining: getTrialDaysRemainingValue,
        getUserCountryCode,
        markUserAsParent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// NOTE: useAuth hook moved to its own file for react-refresh compliance.
