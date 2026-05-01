/**
 * AuthContext - Simplified & Refactored
 *
 * Clean architecture with separated concerns:
 * - FirebaseAuthService: Firebase authentication
 * - FirestoreSyncService: Firestore data sync
 * - BackendSyncService: MariaDB API sync
 * - StorageService: localStorage operations
 *
 * Total lines: ~400 (was 1013)
 */

import React, { useState, useEffect, useRef, ReactNode, useCallback } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/config/firebase';
import { toast } from '@/hooks/use-toast';
import { AnalyticsService } from '@/services/AnalyticsService';
import { getTrialEndDate, isTrialExpired, getTrialDaysRemaining as calcTrialDaysRemaining, getCountryFromLocale } from '@/config/pricing';

// Core types
import {
  AuthContext as CoreAuthContext,
  AuthContextType,
  UserProfile,
  UserRole,
  UserType,
  SubscriptionStatus
} from './AuthCore';

// Service modules
import {
  signInWithEmail as firebaseSignInWithEmail,
  signUpWithEmail as firebaseSignUpWithEmail,
  signInWithGoogle as firebaseSignInWithGoogle,
  signInWithPhone as firebaseSignInWithPhone,
  signOut as firebaseSignOut,
  resendEmailVerification,
  firebaseUserToProfile,
  getIdToken
} from './auth/FirebaseAuthService';

import {
  saveUserToFirestore,
  loadUserFromFirestore
} from './auth/FirestoreSyncService';

import {
  syncUserWithBackend,
  updateUserOnBackend
} from './auth/BackendSyncService';

import {
  saveUserToStorage,
  loadUserFromStorage,
  clearUserFromStorage,
  generateUserId
} from './auth/StorageService';

// Re-export types
export type { UserProfile, UserRole, UserType, SubscriptionStatus } from './AuthCore';
export const AuthContext = CoreAuthContext as React.Context<AuthContextType | undefined>;

// Constants
const SUB_STATUS_KEY = 'subscriptionStatusCache_v1';
const MAX_SYNC_ATTEMPTS = 1;

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>({
    id: generateUserId(),
    role: 'anonymous',
    userType: 'player',
  });
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = user.role !== 'anonymous' && !!firebaseUser;

  // Refs for guards
  const syncAttemptsRef = useRef<Map<string, number>>(new Map());
  const syncingRef = useRef<Set<string>>(new Set());
  const loginTrackedRef = useRef<Set<string>>(new Set());
  const lastFbUidRef = useRef<string | null>(null);

  // --- Firebase Auth State Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setIsLoading(true);

      if (fbUser) {
        // Skip if already processed
        if (lastFbUidRef.current === fbUser.uid) {
          setFirebaseUser(fbUser);
          setIsLoading(false);
          return;
        }

        lastFbUidRef.current = fbUser.uid;
        setFirebaseUser(fbUser);

        try {
          // Try to load from Firestore first
          let profile = await loadUserFromFirestore(fbUser.uid);

          if (!profile) {
            // Fallback: convert Firebase user to profile
            profile = firebaseUserToProfile(fbUser);
            await saveUserToFirestore(profile, true);
          }

          // Update state
          setUser(profile);
          saveUserToStorage(profile);

          // Background sync with backend
          const token = await getIdToken();
          if (token) {
            void syncUserWithBackend(profile, token);
          }

          // Track analytics
          AnalyticsService.trackEvent('LOGIN', {
            userId: profile.id,
            emailOrPhone: profile.emailOrPhone,
            displayName: profile.displayName,
          });

        } catch (error) {
          console.error('[AuthContext] Error processing authenticated user:', error);
        }

      } else {
        // User signed out
        lastFbUidRef.current = null;
        setFirebaseUser(null);
        setUser({
          id: generateUserId(),
          role: 'anonymous',
          userType: 'player',
        });
        clearUserFromStorage();
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // --- Login Methods ---
  const loginAdmin = async (username: string) => {
    // Admin login stub (implement based on your requirements)
    console.info('[AuthContext] Admin login:', username);
  };

  const logout = async () => {
    try {
      await firebaseSignOut();
      clearUserFromStorage();
      loginTrackedRef.current.clear();
      syncAttemptsRef.current.clear();
      syncingRef.current.clear();

      toast({
        title: 'Signed out',
        description: 'You have been signed out successfully.',
      });
    } catch (error) {
      console.error('[AuthContext] Logout error:', error);
      toast({
        title: 'Error',
        description: 'Failed to sign out.',
        variant: 'destructive',
      });
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const fbUser = await firebaseSignInWithEmail(email, password);
    const profile = firebaseUserToProfile(fbUser);

    await saveUserToFirestore(profile, false);
    setUser(profile);
    saveUserToStorage(profile);

    AnalyticsService.trackEvent('LOGIN', {
      userId: profile.id,
      emailOrPhone: email,
      details: { method: 'email' }
    });
  };

  const signUpWithEmail = async (email: string, password: string, displayName: string, skipEmailVerification?: boolean) => {
    const fbUser = await firebaseSignUpWithEmail(email, password, displayName, skipEmailVerification);

    const profile: UserProfile = {
      id: fbUser.uid,
      firebaseUid: fbUser.uid,
      emailOrPhone: email,
      displayName,
      role: 'freePlayer',
      userType: 'player',
      subscriptionStatus: 'inactive',
    };

    await saveUserToFirestore(profile, true);
    setUser(profile);
    saveUserToStorage(profile);

    AnalyticsService.trackEvent('SIGNUP', {
      userId: profile.id,
      emailOrPhone: email,
      displayName,
      details: { method: 'email' }
    });
  };

  const signInWithGoogle = async () => {
    const fbUser = await firebaseSignInWithGoogle();

    const isNewUser = !(await loadUserFromFirestore(fbUser.uid));
    const profile = firebaseUserToProfile(fbUser);

    await saveUserToFirestore(profile, isNewUser);
    setUser(profile);
    saveUserToStorage(profile);

    AnalyticsService.trackEvent(isNewUser ? 'SIGNUP' : 'LOGIN', {
      userId: profile.id,
      emailOrPhone: profile.emailOrPhone,
      displayName: profile.displayName,
      details: { method: 'google', isNewUser }
    });
  };

  const signInWithPhone = async (phoneNumber: string) => {
    return await firebaseSignInWithPhone(phoneNumber);
  };

  const resendClientVerification = async () => {
    return await resendEmailVerification();
  };

  const requestServerVerification = async (email?: string) => {
    try {
      const token = await getIdToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const body = email ? JSON.stringify({ email }) : JSON.stringify({});
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1'}/users/send-verification`, {
        method: 'POST',
        headers,
        body
      });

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

  // --- Subscription Management ---
  const upgradeToPremium = async (paymentDetails?: Record<string, unknown>) => {
    console.info('[AuthContext] upgradeToPremium called', paymentDetails);
    // Implement based on your payment flow
  };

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
    }
  };

  const refreshSubscriptionStatus = useCallback(async (opts?: { force?: boolean }): Promise<SubscriptionStatus> => {
    if (!isAuthenticated) return 'inactive';

    // Implement subscription status refresh logic
    return user.subscriptionStatus || 'inactive';
  }, [isAuthenticated, user.subscriptionStatus]);

  const startTrial = async (trialDays: number) => {
    if (!user || user.role === 'anonymous') {
      console.error('User must be logged in to start trial');
      return;
    }

    const trialEndsAt = getTrialEndDate(trialDays);
    const updatedUser: UserProfile = {
      ...user,
      subscriptionStatus: 'trial',
      trialStartedAt: new Date().toISOString(),
      trialEndsAt: trialEndsAt.toISOString(),
    };

    setUser(updatedUser);
    saveUserToStorage(updatedUser);

    if (updatedUser.firebaseUid) {
      await saveUserToFirestore(updatedUser);
    }
  };

  const isTrialActiveCheck = (): boolean => {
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

  const markUserAsParent = useCallback(async (email?: string) => {
    if (!user || user.role === 'anonymous' || user.role === 'parent') return;

    const updatedUser: UserProfile = {
      ...user,
      role: 'parent',
      userType: 'player',
      emailOrPhone: email || user.emailOrPhone,
      subscriptionStatus: user.subscriptionStatus || 'inactive',
    };

    setUser(updatedUser);
    saveUserToStorage(updatedUser);

    if (updatedUser.firebaseUid) {
      await saveUserToFirestore(updatedUser);

      const token = await getIdToken();
      if (token && email) {
        await updateUserOnBackend({ email }, token);
      }
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoading,
        isAuthenticated,
        isOfflineSession: false,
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

