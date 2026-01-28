import React, { createContext, useState, useEffect, ReactNode } from 'react';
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
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

// --- Types ---

export type UserRole = 'anonymous' | 'freePlayer' | 'premiumPlayer' | 'admin' | 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin';
export type SubscriptionStatus = 'active' | 'trial' | 'inactive' | 'expired';
export type UserType = 'player' | 'parent-admin' | 'teacher-admin' | 'college-admin';
export type BillingInterval = 'month' | 'year';

export interface UserProfile {
  id: string;
  emailOrPhone?: string;
  role: UserRole;
  userType: UserType;
  subscriptionStatus?: SubscriptionStatus;
  displayName?: string | null;
  photoURL?: string | null;
  firebaseUid?: string; // Firebase Auth UID
  // Trial & Subscription fields
  trialStartedAt?: string | null;
  trialEndsAt?: string | null;
  billingInterval?: BillingInterval;
  subscriptionExpiresAt?: string | null;
  countryCode?: string;
}

interface AuthContextType {
  user: UserProfile;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  // Legacy method removed in strict mode
  loginAdmin: (username: string) => Promise<void>;
  logout: () => Promise<void>;
  // New Firebase Auth methods
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phoneNumber: string) => Promise<string | null>;
  // Verification helpers
  resendClientVerification: () => Promise<boolean>;
  requestServerVerification: (email?: string) => Promise<{ link?: string } | null>;
  // Premium & Admin
  upgradeToPremium: (paymentDetails?: Record<string, unknown>) => Promise<void>;
  upgradeAdminRole: (newRole: 'parentAdmin' | 'teacherAdmin' | 'collegeAdmin') => Promise<void>;
  refreshSubscriptionStatus: (opts?: { force?: boolean }) => Promise<SubscriptionStatus>;
  // Trial methods
  startTrial: (trialDays: number) => Promise<void>;
  isTrialActive: () => boolean;
  getTrialDaysRemaining: () => number;
  getUserCountryCode: () => string;
}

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

// --- Context Definition ---

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'userProfile';
const SUB_STATUS_KEY = 'subscriptionStatusCache_v1';

// Simple ID generator for fallback
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
};

// Validation helpers (legacy local-login removed in strict mode)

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

  const isAuthenticated = user.role !== 'anonymous' && !!firebaseUser;

  // --- Subscription Status Helpers ---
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

  const fetchSubscriptionStatusOnce = async (userId: string): Promise<SubscriptionStatus> => {
    try {
      const snap = await getDoc(doc(db, 'subscriptions', userId));
      if (!snap.exists()) return 'inactive';
      const data = snap.data() as { status?: string };
      return (data?.status === 'active' ? 'active' : 'inactive');
    } catch (e) {
      console.warn('[AuthContext] fetchSubscriptionStatusOnce failed', e);
      return loadCachedSubscriptionStatus(userId) || 'inactive';
    }
  };

  const refreshSubscriptionStatus = async (opts?: { force?: boolean }): Promise<SubscriptionStatus> => {
    if (!user || user.role === 'anonymous') return 'inactive';

    const cached = loadCachedSubscriptionStatus(user.id);
    if (!opts?.force && cached) {
      return cached;
    }

    const status = await fetchSubscriptionStatusOnce(user.id);
    cacheSubscriptionStatus(user.id, status);
    setUser((prev) => ({ ...prev, subscriptionStatus: status }));
    return status;
  };

  // --- Firebase User to UserProfile Conversion ---
  const firebaseUserToProfile = async (fbUser: FirebaseUser): Promise<UserProfile> => {
    const userId = fbUser.uid;

    // Try to get existing user data from Firestore
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        return {
          id: userId,
          firebaseUid: fbUser.uid,
          emailOrPhone: fbUser.email || fbUser.phoneNumber || undefined,
          displayName: fbUser.displayName || userData.displayName || null,
          photoURL: fbUser.photoURL || userData.photoURL || null,
          role: userData.role || 'freePlayer',
          userType: userData.userType || 'player',
          subscriptionStatus: userData.subscriptionStatus || 'inactive',
        };
      }
    } catch (e) {
      console.warn('[AuthContext] Failed to fetch user from Firestore', e);
    }

    // Default profile for new users
    return {
      id: userId,
      firebaseUid: fbUser.uid,
      emailOrPhone: fbUser.email || fbUser.phoneNumber || undefined,
      displayName: fbUser.displayName || null,
      photoURL: fbUser.photoURL || null,
      role: 'freePlayer',
      userType: 'player',
      subscriptionStatus: 'inactive',
    };
  };

  // --- Sync User with Backend MariaDB ---
  // This ensures the user exists in the backend database (auto-creates on first call)
  const syncUserWithBackend = async (fbUser: FirebaseUser) => {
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
        return true;
      } else {
        console.warn('[AuthContext] Backend sync returned:', response.status);
        return false;
      }
    } catch (e) {
      console.warn('[AuthContext] Failed to sync user with backend:', e);
      return false;
    }
  };

  // --- Save User to Firestore ---
  const saveUserToFirestore = async (profile: UserProfile, isNewUser = false) => {
    if (!profile.firebaseUid) return;

    try {
      const userRef = doc(db, 'users', profile.firebaseUid);

      // Base data that always updates
      const baseData = {
        id: profile.id,
        emailOrPhone: profile.emailOrPhone || null,
        displayName: profile.displayName || null,
        photoURL: profile.photoURL || null,
        role: profile.role,
        userType: profile.userType,
        subscriptionStatus: profile.subscriptionStatus || 'inactive',
        hasFirebaseAuth: true,
        updatedAt: serverTimestamp(),
      };

      if (isNewUser) {
        // For new users, collect full metadata including geolocation
        console.log('[AuthContext] 🆕 New user detected - collecting metadata...');
        const metadata = await userMetadataService.getCompleteMetadata();

        console.log('[AuthContext] 📊 Metadata collected:', {
          deviceType: metadata.deviceType,
          platform: metadata.platform,
          ip: metadata.ip,
          city: metadata.city,
          country: metadata.country,
          countryCode: metadata.countryCode,
          timezone: metadata.timezone
        });

        const fullData = {
          ...baseData,
          // Metadata (only saved once on creation)
          deviceType: metadata.deviceType,
          platform: metadata.platform,
          language: metadata.language,
          screen: metadata.screen,
          userAgent: metadata.userAgent,
          ip: metadata.ip,
          city: metadata.city,
          country: metadata.country,
          countryCode: metadata.countryCode,
          timezone: metadata.timezone,
          firstLoginTimestamp: metadata.timestamp,
          createdAt: serverTimestamp(),
        };

        console.log('[AuthContext] 💾 Saving to Firestore:', fullData);

        await setDoc(userRef, fullData, { merge: true });

        console.log('[AuthContext] ✅ New user saved with metadata:', profile.firebaseUid);
      } else {
        // For existing users, only update essential data (minimize writes)
        await setDoc(userRef, baseData, { merge: true });
        console.log('[AuthContext] Existing user updated:', profile.firebaseUid);
      }
    } catch (e) {
      console.warn('[AuthContext] Failed to save user to Firestore', e);
    }
  };

  // --- Firebase Auth State Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setIsLoading(true);

      if (fbUser) {
        // User is signed in
        setFirebaseUser(fbUser);
        const profile = await firebaseUserToProfile(fbUser);
        setUser(profile);

        // Cache locally
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));

        // Sync user with backend MariaDB (auto-creates user record if needed)
        void syncUserWithBackend(fbUser);

        // Refresh subscription status
        const cached = loadCachedSubscriptionStatus(profile.id);
        if (cached) {
          setUser(prev => ({ ...prev, subscriptionStatus: cached }));
        }
        // NOTE: refreshSubscriptionStatus is defined in this component; keeping this call in-place is safe.
        void refreshSubscriptionStatus({ force: true });

        // Track session
        AnalyticsService.trackEvent('SESSION_RESTORE', {
          userId: profile.id,
          emailOrPhone: profile.emailOrPhone,
          details: { role: profile.role, method: 'firebase' }
        });
      } else {
        // User is signed out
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
  }, [refreshSubscriptionStatus]);

  // Persist user changes to localStorage
  useEffect(() => {
    if (user.role !== 'anonymous') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }
  }, [user]);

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
  const signUpWithEmail = async (email: string, password: string, displayName: string): Promise<void> => {
    const result = await createUserWithEmailAndPassword(auth, email, password);

    // Update display name
    await updateProfile(result.user, { displayName });

    // Send verification email (emulator will accept this and production sends real email)
    try {
      await sendEmailVerification(result.user);
    } catch (e) {
      console.warn('[AuthContext] sendEmailVerification failed', e);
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

      // Log payment attempt with metadata
      try {
        const paymentLogId = `${user.id}_${Date.now()}`;
        const paymentRef = doc(db, 'payment_logs', paymentLogId);

        // Generate internal reference if transaction ID not provided
        const txnId = pd?.transactionId || pd?.transaction_id || pd?.paymentIntentId || `TFP_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

        await setDoc(paymentRef, {
          userId: user.id,
          firebaseUid: user.firebaseUid || null,
          emailOrPhone: user.emailOrPhone || null,
          roleAtPurchase: user.role,
          userType: user.userType,
          status: pd?.method === 'stripe' ? 'success' : 'pending_manual_verification',
          method: pd?.method || 'unknown',
          amount: pd?.amount || 0,
          currency: pd?.currency || 'USD',
          transactionId: txnId,
          billingInterval: pd?.billingInterval || 'year',
          sku: pd?.sku || 'premium_player_yearly',
          // Fraud prevention metadata (REQUIRED)
          ip: metadata.ip || 'unknown',
          city: metadata.city || 'unknown',
          country: metadata.country || 'unknown',
          countryCode: metadata.countryCode || 'XX',
          deviceType: metadata.deviceType,
          platform: metadata.platform,
          language: metadata.language,
          timezone: metadata.timezone,
          userAgent: metadata.userAgent,
          screen: metadata.screen,
          paymentTimestamp: metadata.timestamp,
          createdAt: serverTimestamp(),
          meta: { source: 'client', path: 'upgradeToPremium' }
        }, { merge: true });

        console.log('[upgradeToPremium] ✅ Payment log saved with fraud prevention data');
      } catch (e) {
        console.warn('[upgradeToPremium] payment log write failed', e);
      }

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

          await setDoc(doc(db, 'subscriptions', user.id), {
            userId: user.id,
            status: 'active',
            tier: 'premium_player',
            billingInterval: pd?.billingInterval || 'year',
            expiresAt: expiresAt.toISOString(),
            lastPaymentMethod: pd?.method,
            lastPaymentAmount: pd?.amount,
            lastPaymentCurrency: pd?.currency,
            updatedAt: serverTimestamp()
          }, { merge: true });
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

    if (updatedUser.firebaseUid) {
      await saveUserToFirestore(updatedUser);
    } else {
      try {
        await setDoc(
          doc(db, 'users', user.id),
          {
            role: newRole,
            userType: updatedUser.userType,
            subscriptionStatus: 'active',
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );
      } catch (e) {
        console.warn('[upgradeAdminRole] failed to persist', e);
      }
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

      // Log trial start to Firebase
      const trialLogId = `trial_${user.id}_${Date.now()}`;
      await setDoc(doc(db, 'trial_logs', trialLogId), {
        userId: user.id,
        firebaseUid: user.firebaseUid || null,
        emailOrPhone: user.emailOrPhone || null,
        trialDays,
        trialStartedAt: now.toISOString(),
        trialEndsAt: trialEndsAt.toISOString(),
        // Fraud prevention metadata
        ip: metadata.ip,
        city: metadata.city,
        country: metadata.country,
        countryCode: metadata.countryCode,
        deviceType: metadata.deviceType,
        platform: metadata.platform,
        language: metadata.language,
        timezone: metadata.timezone,
        userAgent: metadata.userAgent,
        createdAt: serverTimestamp()
      });

      // Update user in Firestore
      if (updatedUser.firebaseUid) {
        await saveUserToFirestore(updatedUser);
      } else {
        await setDoc(doc(db, 'users', user.id), {
          subscriptionStatus: 'trial',
          trialStartedAt: now.toISOString(),
          trialEndsAt: trialEndsAt.toISOString(),
          countryCode: metadata.countryCode,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      // Update subscription document
      await setDoc(doc(db, 'subscriptions', user.id), {
        userId: user.id,
        status: 'trial',
        trialStartedAt: now.toISOString(),
        trialEndsAt: trialEndsAt.toISOString(),
        createdAt: serverTimestamp()
      }, { merge: true });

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

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoading,
        isAuthenticated,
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// NOTE: useAuth hook moved to its own file for react-refresh compliance.
