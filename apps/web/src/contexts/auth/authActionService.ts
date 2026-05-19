import type { User } from '@supabase/supabase-js';
import { toast } from '@/hooks/use-toast';
import { buildAuthCallbackUrl } from '@/constants/authRoutes';
import { clearExistingAuthenticatedSession } from '@/services/auth/authNavigation';
import { AnalyticsService } from '@/services/AnalyticsService';
import { userMetadataService } from '@/services/UserMetadataService';
import {
  getCountryFromLocale,
  getTrialDaysRemaining as calcTrialDaysRemaining,
  getTrialEndDate,
  isTrialExpired,
} from '@/config/pricing';
import {
  AdminRole,
  AuthRole,
  AuthSubscriptionStatus,
  AuthUserType,
  type SubscriptionStatus,
  type UserProfile,
} from '../AuthCore';
import {
  signInWithEmail as supabaseSignInWithEmail,
  signInWithEmailAndPin as supabaseSignInWithEmailAndPin,
  signInWithGoogle as supabaseSignInWithGoogle,
  signInWithPhone as supabaseSignInWithPhone,
  signOut as supabaseSignOut,
  signUpWithEmail as supabaseSignUpWithEmail,
} from './SupabaseAuthService';
import {
  saveUserProfileRow,
  resolveSupabaseProfile,
} from './SupabaseProfileService';
import { supabase } from '@/lib/supabase';
import { normalizePaymentDetails } from './paymentDetailsService';
import {
  activateStripePremium,
  markManualPremiumPaymentPending,
} from './subscriptionPaymentService';
import {
  completePremiumUpgrade,
  logPremiumUpgradeFailure,
} from './premiumUpgradeService';
import {
  cacheSubscriptionStatus,
  clearDemoSessionStorageIfNeeded,
  enqueueOfflineAction,
  generateFallbackId,
  getStoragePort,
  SUBSCRIPTION_STATUS_KEY,
} from './authRuntimeService';
import { createAnonymousProfile } from './authSessionPolicy';
import { clearUserFromStorage, saveUserToStorage } from './StorageService';

type TrialStartDetails = {
  updatedUser: UserProfile;
  subDocId: string;
  trialSubPayload: Record<string, unknown>;
  countryCode: string | undefined;
};

export interface AuthActionStateSetters {
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  setSupabaseUser: React.Dispatch<React.SetStateAction<User | null>>;
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface AuthActionContext extends AuthActionStateSetters {
  user: UserProfile;
  refreshSubscriptionStatus: (
    opts?: { force?: boolean },
  ) => Promise<SubscriptionStatus>;
}

/**
 * Log in as a local admin profile.
 */
export async function loginAdminUser(
  username: string,
  setUser: AuthActionStateSetters['setUser'],
): Promise<void> {
  const newUser: UserProfile = {
    id: `admin_${username}_${Date.now()}`,
    emailOrPhone: `${username}@admin.com`,
    displayName: username,
    role: AuthRole.Admin,
    userType: AuthUserType.Player,
    subscriptionStatus: AuthSubscriptionStatus.Inactive,
  };

  setUser(newUser);
  saveUserToStorage(newUser);
  cacheSubscriptionStatus(newUser.id, 'inactive');
  AnalyticsService.trackEvent('ADMIN_LOGIN', { details: { username } });
}

/**
 * Sign the user out and reset local auth state.
 */
export async function logoutUser(state: AuthActionStateSetters): Promise<void> {
  try {
    await supabaseSignOut();
  } catch (error) {
    console.warn('[AuthContext] Supabase sign out failed', error);
  }

  state.setIsOfflineSession(false);
  clearExistingAuthenticatedSession();
  clearUserFromStorage();
  getStoragePort().removeItem(SUBSCRIPTION_STATUS_KEY);
  clearDemoSessionStorageIfNeeded();
  state.setSupabaseUser(null);
  state.setUser(createAnonymousProfile(generateFallbackId()));
}

/**
 * Sign in with email credentials and hydrate the resolved user profile.
 */
export async function signInWithEmailUser(
  email: string,
  password: string,
  setUser: AuthActionStateSetters['setUser'],
): Promise<void> {
  const supaUser = await supabaseSignInWithEmail(email, password);
  const profile = await resolveSupabaseProfile(supaUser);
  setUser(profile);
  saveUserToStorage(profile);
  AnalyticsService.trackEvent('LOGIN', {
    userId: profile.id,
    emailOrPhone: email,
    details: { method: 'email' },
  });
}

/**
 * Sign in with email + 4-digit PIN (parent-friendly login).
 * Derives the Supabase password from PIN — see `derivePasswordFromPin` in SupabaseAuthService.
 */
export async function signInWithEmailAndPinUser(
  email: string,
  pin: string,
  setUser: AuthActionStateSetters['setUser'],
): Promise<void> {
  const supaUser = await supabaseSignInWithEmailAndPin(email, pin);
  const profile = await resolveSupabaseProfile(supaUser);
  setUser(profile);
  saveUserToStorage(profile);
  AnalyticsService.trackEvent('LOGIN', {
    userId: profile.id,
    emailOrPhone: email,
    details: { method: 'email_pin' },
  });
}

/**
 * Sign up with email credentials and persist the initial free profile.
 */
export async function signUpWithEmailUser(
  email: string,
  password: string,
  displayName: string,
  setUser: AuthActionStateSetters['setUser'],
  skipEmailVerification?: boolean,
): Promise<void> {
  const supaUser = await supabaseSignUpWithEmail(
    email,
    password,
    displayName,
    skipEmailVerification,
  );
  const profile: UserProfile = {
    id: supaUser.id,
    emailOrPhone: email,
    displayName,
    role: AuthRole.Parent,
    roles: [AuthRole.Parent],
    activeRole: AuthRole.Parent,
    subscriptionStatus: AuthSubscriptionStatus.Free,
  };

  await saveUserProfileRow(profile, true);
  setUser(profile);
  saveUserToStorage(profile);
  AnalyticsService.trackEvent('SIGNUP', {
    userId: profile.id,
    emailOrPhone: email,
    displayName,
    details: { method: 'email' },
  });
}

/**
 * Sign in with Google and track whether the user is new.
 */
export async function signInWithGoogleUser(
  _setUser: AuthActionStateSetters['setUser'],
): Promise<void> {
  // Google OAuth is a redirect flow — Supabase handles the callback.
  // Call signInWithGoogle and the onAuthStateChange listener will pick up the session.
  await supabaseSignInWithGoogle();
  // Profile resolution happens in processAuthenticatedSession via onAuthStateChange.
  AnalyticsService.trackEvent('LOGIN', {
    details: { method: 'google' },
  });
}

/**
 * Start a phone sign-in flow.
 */
export async function signInWithPhoneUser(
  phoneNumber: string,
): Promise<string | null> {
  return supabaseSignInWithPhone(phoneNumber);
}

/**
 * Request a server-generated verification link.
 */
export async function requestServerVerificationLink(
  email?: string,
): Promise<{ link?: string } | null> {
  try {
    const targetEmail = email?.trim();
    if (!targetEmail) {
      return null;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: targetEmail,
      options: {
        emailRedirectTo: buildAuthCallbackUrl(),
        shouldCreateUser: false,
      },
    });

    if (error) {
      console.warn('[AuthContext] requestServerVerification failed', error.message);
      return null;
    }

    return { link: buildAuthCallbackUrl() };
  } catch (error) {
    console.warn('[AuthContext] requestServerVerification failed', error);
    return null;
  }
}

/**
 * Upgrade the current user to premium based on payment details.
 */
export async function upgradeToPremiumForUser(
  context: AuthActionContext,
  paymentDetails?: Record<string, unknown>,
): Promise<void> {
  if (context.user.role === AuthRole.Anonymous) {
    console.error('User must be logged in to upgrade');
    return;
  }

  const payment = normalizePaymentDetails(paymentDetails);
  try {
    const metadata = await userMetadataService.getCompleteMetadata();
    await applyPremiumPayment(context.user, payment, context.refreshSubscriptionStatus);
    await completePremiumUpgrade(context.user, payment, metadata, context.setUser);
  } catch (error) {
    await handlePremiumUpgradeFailure(context.user, payment, error);
  }
}

/**
 * Upgrade the user's admin role.
 */
export async function upgradeAdminRoleForUser(
  user: UserProfile,
  setUser: AuthActionStateSetters['setUser'],
  newRole: AdminRole,
): Promise<void> {
  if (user.role === AuthRole.Anonymous) {
    console.error('User must be logged in to upgrade role');
    return;
  }

  const updatedUser: UserProfile = {
    ...user,
    role: newRole,
    userType: resolveAdminUserType(newRole),
    subscriptionStatus: AuthSubscriptionStatus.Active,
  };
  setUser(updatedUser);
  if (updatedUser.id) {
    await saveUserProfileRow(updatedUser);
  }
}

/**
 * Start a premium trial for the current user.
 */
export async function startTrialForUser(
  user: UserProfile,
  setUser: AuthActionStateSetters['setUser'],
  trialDays: number,
): Promise<void> {
  if (user.role === AuthRole.Anonymous) {
    console.error('User must be logged in to start trial');
    return;
  }
  if (user.trialStartedAt) {
    showTrialAlreadyUsedToast();
    return;
  }

  try {
    const metadata = await userMetadataService.getCompleteMetadata();
    const details = buildTrialStartDetails(
      user,
      trialDays,
      metadata.countryCode || getCountryFromLocale(),
    );
    await completeTrialStart(details, trialDays, setUser, user.id, user.emailOrPhone);
  } catch (error) {
    console.error('[AuthContext] startTrial failed', error);
    toast({
      title: 'Trial Start Failed',
      description: 'Something went wrong. Please try again.',
      variant: 'destructive',
    });
  }
}

/**
 * Compute whether the current trial is still active.
 */
export function isTrialActiveForUser(user: UserProfile): boolean {
  return user.subscriptionStatus === AuthSubscriptionStatus.Trial
    && Boolean(user.trialEndsAt)
    && !isTrialExpired(user.trialEndsAt as string);
}

/**
 * Compute the remaining trial days.
 */
export function getTrialDaysRemainingForUser(user: UserProfile): number {
  return user.trialEndsAt ? calcTrialDaysRemaining(user.trialEndsAt) : 0;
}

/**
 * Resolve the effective country code for the current user.
 */
export function getUserCountryCodeValue(user: UserProfile): string {
  return user.countryCode || getCountryFromLocale();
}

/**
 * Mark the current authenticated user as a parent profile.
 */
export async function markUserAsParentProfile(
  user: UserProfile,
  setUser: AuthActionStateSetters['setUser'],
  email?: string,
): Promise<void> {
  if (user.role === AuthRole.Anonymous || user.role === AuthRole.Parent) {
    return;
  }

  const updatedUser: UserProfile = {
    ...user,
    role: AuthRole.Parent,
    userType: AuthUserType.Player,
    emailOrPhone: email || user.emailOrPhone,
    subscriptionStatus: user.subscriptionStatus || AuthSubscriptionStatus.Inactive,
  };
  setUser(updatedUser);
  saveUserToStorage(updatedUser);

  if (!updatedUser.id) return;
  await saveUserProfileRow(updatedUser, false);
  await syncParentEmailToBackend(updatedUser, email);
}

function resolveAdminUserType(newRole: AdminRole): UserProfile['userType'] {
  if (newRole === AdminRole.ParentAdmin) return AuthUserType.ParentAdmin;
  if (newRole === AdminRole.TeacherAdmin) return AuthUserType.TeacherAdmin;
  return AuthUserType.CollegeAdmin;
}

async function applyPremiumPayment(
  user: UserProfile,
  payment: ReturnType<typeof normalizePaymentDetails>,
  refreshSubscriptionStatus: AuthActionContext['refreshSubscriptionStatus'],
): Promise<void> {
  if (payment.method === 'stripe') {
    await activateStripePremium(
      user,
      payment,
      refreshSubscriptionStatus,
      enqueueOfflineAction,
    );
    return;
  }

  await markManualPremiumPaymentPending(user, payment);
  throw new ManualPremiumVerificationPendingError();
}

async function handlePremiumUpgradeFailure(
  user: UserProfile,
  payment: ReturnType<typeof normalizePaymentDetails>,
  error: unknown,
): Promise<void> {
  if (error instanceof ManualPremiumVerificationPendingError) {
    return;
  }

  console.error('[AuthContext] upgradeToPremium failed', error);
  try {
    await logPremiumUpgradeFailure(user, payment, error);
  } catch (logError) {
    console.warn('[AuthContext] failed to log payment failure', logError);
  }

  toast({
    title: 'Payment failed',
    description: 'We could not complete the upgrade.',
  });
}

function buildTrialStartDetails(
  user: UserProfile,
  trialDays: number,
  countryCode: string,
): TrialStartDetails {
  const now = new Date();
  const trialEndsAt = getTrialEndDate(trialDays);
  const userId = user.id;

  return {
    updatedUser: {
      ...user,
      subscriptionStatus: AuthSubscriptionStatus.Trial,
      trialStartedAt: now.toISOString(),
      trialEndsAt: trialEndsAt.toISOString(),
      countryCode,
    },
    subDocId: userId,
    trialSubPayload: {
      userId,
      status: 'trial',
      trialStartedAt: now.toISOString(),
      trialEndsAt: trialEndsAt.toISOString(),
    },
    countryCode,
  };
}

async function completeTrialStart(
  details: TrialStartDetails,
  trialDays: number,
  setUserState: AuthActionStateSetters['setUser'],
  userId: string,
  emailOrPhone?: string,
): Promise<void> {
  setUserState(details.updatedUser);
  if (details.updatedUser.id) {
    await saveUserProfileRow(details.updatedUser);
  }

  cacheSubscriptionStatus(userId, 'trial');
  toast({
    title: '🎉 Trial Started!',
    description: `Enjoy ${trialDays} days of premium access.`,
  });
  AnalyticsService.trackEvent('TRIAL_STARTED', {
    userId,
    emailOrPhone,
    details: { trialDays, countryCode: details.countryCode },
  });
}

async function syncParentEmailToBackend(user: UserProfile, email?: string): Promise<void> {
  try {
    if (email && user.id) {
      await saveUserProfileRow({
        ...user,
        emailOrPhone: email,
      });
    }
  } catch (error) {
    console.warn(
      '[AuthContext] Failed to refresh Supabase profile after marking as parent',
      error,
    );
  }
}

function showTrialAlreadyUsedToast(): void {
  toast({
    title: 'Trial Already Used',
    description: 'You have already used your free trial.',
    variant: 'destructive',
  });
}

class ManualPremiumVerificationPendingError extends Error {}

