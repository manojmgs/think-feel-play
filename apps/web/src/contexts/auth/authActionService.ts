import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import { db } from '@/config/firebase';
import { toast } from '@/hooks/use-toast';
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
  signInWithEmail as firebaseSignInWithEmail,
  signInWithGoogle as firebaseSignInWithGoogle,
  signInWithPhone as firebaseSignInWithPhone,
  signOut as firebaseSignOut,
  signUpWithEmail as firebaseSignUpWithEmail,
  getIdToken,
} from './FirebaseAuthService';
import { loadUserFromFirestore, saveUserToFirestore } from './FirestoreSyncService';
import { updateUserOnBackend } from './BackendSyncService';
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
import { resolveFirebaseProfile } from './firebaseProfileService';
import { clearUserFromStorage, saveUserToStorage } from './StorageService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

type TrialStartDetails = {
  updatedUser: UserProfile;
  subDocId: string;
  trialSubPayload: Record<string, unknown>;
  countryCode: string | undefined;
};

export interface AuthActionStateSetters {
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  setFirebaseUser: React.Dispatch<React.SetStateAction<FirebaseUser | null>>;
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
    await firebaseSignOut();
  } catch (error) {
    console.warn('[AuthContext] Firebase sign out failed', error);
  }

  state.setIsOfflineSession(false);
  clearUserFromStorage();
  getStoragePort().removeItem(SUBSCRIPTION_STATUS_KEY);
  clearDemoSessionStorageIfNeeded();
  state.setFirebaseUser(null);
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
  const fbUser = await firebaseSignInWithEmail(email, password);
  const profile = await resolveFirebaseProfile(fbUser);
  setUser(profile);
  saveUserToStorage(profile);
  AnalyticsService.trackEvent('LOGIN', {
    userId: profile.id,
    emailOrPhone: email,
    details: { method: 'email' },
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
  const fbUser = await firebaseSignUpWithEmail(
    email,
    password,
    displayName,
    skipEmailVerification,
  );
  const profile: UserProfile = {
    id: fbUser.uid,
    firebaseUid: fbUser.uid,
    emailOrPhone: email,
    displayName,
    role: AuthRole.FreePlayer,
    userType: AuthUserType.Player,
    subscriptionStatus: AuthSubscriptionStatus.Inactive,
  };

  await saveUserToFirestore(profile, true);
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
  setUser: AuthActionStateSetters['setUser'],
): Promise<void> {
  const fbUser = await firebaseSignInWithGoogle();
  const isNewUser = !(await loadUserFromFirestore(fbUser.uid));
  const profile = await resolveFirebaseProfile(fbUser);

  await saveUserToFirestore(profile, isNewUser);
  setUser(profile);
  saveUserToStorage(profile);
  AnalyticsService.trackEvent(isNewUser ? 'SIGNUP' : 'LOGIN', {
    userId: profile.id,
    emailOrPhone: profile.emailOrPhone,
    displayName: profile.displayName,
    details: { method: 'google', isNewUser },
  });
}

/**
 * Start a phone sign-in flow.
 */
export async function signInWithPhoneUser(
  phoneNumber: string,
): Promise<string | null> {
  return firebaseSignInWithPhone(phoneNumber);
}

/**
 * Request a server-generated verification link.
 */
export async function requestServerVerificationLink(
  email?: string,
): Promise<{ link?: string } | null> {
  try {
    const token = await getIdToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}/users/send-verification`, {
      method: 'POST',
      headers,
      body: email ? JSON.stringify({ email }) : JSON.stringify({}),
    });

    if (!res.ok) {
      console.warn('[AuthContext] requestServerVerification non-ok', await res.text());
      return null;
    }

    return (await res.json()) as { link?: string };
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
  if (updatedUser.firebaseUid) {
    await saveUserToFirestore(updatedUser);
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

  if (!updatedUser.firebaseUid) {
    return;
  }

  await saveUserToFirestore(updatedUser, false);
  await syncParentEmailToBackend(email);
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
  const userId = user.firebaseUid || user.id;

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
  if (details.updatedUser.firebaseUid) {
    await saveUserToFirestore(details.updatedUser);
  }

  try {
    await setDoc(
      doc(db, 'subscriptions', details.subDocId),
      { ...details.trialSubPayload, createdAt: serverTimestamp() },
      { merge: true },
    );
  } catch (error) {
    console.warn('[AuthContext] Firestore write failed — enqueuing for sync', error);
    enqueueOfflineAction(
      'SUBSCRIPTION_UPDATE',
      details.trialSubPayload,
      details.updatedUser.firebaseUid,
    );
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

async function syncParentEmailToBackend(email?: string): Promise<void> {
  try {
    const token = await getIdToken();
    if (token && email) {
      await updateUserOnBackend({ email }, token);
    }
  } catch (error) {
    console.warn(
      '[AuthContext] Failed to refresh backend user after marking as parent',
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

