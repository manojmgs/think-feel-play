import React, { type ReactNode, useCallback } from 'react';
import { AuthContext, AuthRole } from './AuthCore';
import type { AuthContextType, UserProfile, AdminRole } from './AuthCore';
import { useAuthSessionLifecycle } from './useAuthSessionLifecycle';
import { useAuthMembershipActions } from './useAuthMembershipActions';
import { featureFlags } from '@/config/featureFlags';
import {
  loginAdminUser,
  logoutUser,
  signInWithEmailUser,
  signInWithEmailAndPinUser,
  signUpWithEmailUser,
  signInWithGoogleUser,
  signInWithPhoneUser,
  requestServerVerificationLink,
  markUserAsParentProfile,
} from './auth/authActionService';
import { resendEmailVerification } from './auth/SupabaseAuthService';

interface Props {
  children?: ReactNode;
}

function hasRole(user: UserProfile | null | undefined, role: AuthRole): boolean {
  const roles = user?.roles ?? [];
  return roles.includes(role) || user?.role === role;
}

export function AuthProvider({ children }: Props) {
  const lifecycle = useAuthSessionLifecycle();

  const membership = useAuthMembershipActions({
    user: lifecycle.user,
    setUser: lifecycle.setUser,
    setSupabaseUser: lifecycle.setSupabaseUser,
    setIsOfflineSession: lifecycle.setIsOfflineSession,
    refreshSubscriptionStatus: lifecycle.refreshSubscriptionStatus,
  });

  const logout = useCallback(async () => {
    try {
      await logoutUser({
        setUser: lifecycle.setUser,
        setSupabaseUser: lifecycle.setSupabaseUser,
        setIsOfflineSession: lifecycle.setIsOfflineSession,
      });
    } catch (err) {
      console.warn('[AuthProvider] logout failed', err);
    }
  }, [lifecycle.setUser, lifecycle.setSupabaseUser, lifecycle.setIsOfflineSession]);

  const value = {
    user: lifecycle.user,
    supabaseUser: lifecycle.supabaseUser,
    session: lifecycle.session,
    isLoading: lifecycle.isLoading,
    isAuthenticated: lifecycle.isAuthenticated,
    isOfflineSession: lifecycle.isOfflineSession,
    loginAdmin: async (username: string) => {
      await loginAdminUser(username, lifecycle.setUser);
    },
    logout,
    signInWithEmail: async (email: string, password: string) => {
      await signInWithEmailUser(email, password, lifecycle.setUser);
    },
    signInWithEmailAndPin: async (email: string, pin: string) => {
      await signInWithEmailAndPinUser(email, pin, lifecycle.setUser);
    },
    signUpWithEmail: async (email: string, password: string, displayName: string, skipEmailVerification?: boolean) => {
      await signUpWithEmailUser(email, password, displayName, lifecycle.setUser, skipEmailVerification);
    },
    signInWithGoogle: async () => {
      await signInWithGoogleUser(lifecycle.setUser);
    },
    signInWithPhone: async (phone: string) => {
      return await signInWithPhoneUser(phone);
    },
    resendClientVerification: async () => {
      return await resendEmailVerification();
    },
    requestServerVerification: async (email?: string) => {
      return await requestServerVerificationLink(email);
    },
    // FTUE wiring: PIN-derived password is handled via Supabase service directly (not exposed in context)
    // Premium / trial flows — delegate to canonical membership actions. Guarded by feature flags and online-only.
    upgradeToPremium: (async (paymentDetails?: Record<string, unknown>) => {
      if (!featureFlags.payments) throw new Error('Payments disabled');
      if (lifecycle.isOfflineSession) throw new Error('Must be online to upgrade');
      return membership.upgradeToPremium(paymentDetails);
    }) as AuthContextType['upgradeToPremium'],

    // Strict admin upgrade guard — only SystemAdmin may perform role elevation.
    upgradeAdminRole: (async (newRole: AdminRole) => {
      if (!hasRole(lifecycle.user, AuthRole.SystemAdmin)) {
        throw new Error('Not authorized to change admin role');
      }
      if (lifecycle.isOfflineSession) throw new Error('Must be online to upgrade role');
      return membership.upgradeAdminRole(newRole);
    }) as AuthContextType['upgradeAdminRole'],

    // Mark user as parent — delegates to server-backed profile service.
    markUserAsParent: async (email?: string) => {
      await markUserAsParentProfile(lifecycle.user, lifecycle.setUser, email);
    },
    refreshSubscriptionStatus: lifecycle.refreshSubscriptionStatus,
    startTrial: (async (days: number) => {
      if (!featureFlags.payments) throw new Error('Payments disabled');
      if (lifecycle.isOfflineSession) throw new Error('Must be online to start trial');
      return membership.startTrial(days);
    }) as AuthContextType['startTrial'],

    isTrialActive: membership.isTrialActive,
    getTrialDaysRemaining: membership.getTrialDaysRemaining,
    getUserCountryCode: membership.getUserCountryCode,
  } satisfies AuthContextType;

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext };
