/**
 * Subscription persistence helpers for auth premium flows.
 */

import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { toast } from '@/hooks/use-toast';
import {
  AuthSubscriptionStatus,
  type SubscriptionStatus,
  type UserProfile,
} from '../AuthCore';
import type { NormalizedPaymentDetails } from './paymentDetailsService';

/**
 * Callback used to enqueue offline auth actions when persistence fails.
 */
export type OfflineActionEnqueuer = (
  type: 'SUBSCRIPTION_UPDATE' | 'LOGIN_TRACK' | 'UPDATE_PROFILE',
  payload: Record<string, unknown>,
  originUid?: string,
) => void;

/**
 * Load the user's subscription status from Firestore with an optional cache fallback.
 */
export async function loadFirestoreSubscriptionStatus(
  userId: string,
  loadCachedStatus?: (userId: string) => SubscriptionStatus | null,
): Promise<SubscriptionStatus> {
  try {
    const snap = await getDoc(doc(db, 'subscriptions', userId));
    if (!snap.exists()) {
      return AuthSubscriptionStatus.Inactive;
    }

    const data = snap.data() as { status?: string };
    return data?.status === AuthSubscriptionStatus.Active
      ? AuthSubscriptionStatus.Active
      : AuthSubscriptionStatus.Inactive;
  } catch (error) {
    console.warn('[AuthContext] loadFirestoreSubscriptionStatus failed', error);
    return loadCachedStatus?.(userId) || AuthSubscriptionStatus.Inactive;
  }
}

/**
 * Persist a Stripe premium activation and enqueue retry metadata when Firestore is unavailable.
 */
export async function activateStripePremium(
  user: UserProfile,
  payment: NormalizedPaymentDetails,
  refreshSubscriptionStatus: (opts?: { force?: boolean }) => Promise<SubscriptionStatus>,
  enqueueOfflineAction: OfflineActionEnqueuer,
): Promise<void> {
  const status = await refreshSubscriptionStatus({ force: true });
  if (status === 'active') {
    return;
  }

  const subPayload = buildActiveSubscriptionPayload(user, payment);

  try {
    await setDoc(doc(db, 'subscriptions', user.id), {
      ...subPayload,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    console.warn('[AuthContext] Firestore write failed — enqueuing for sync', error);
    enqueueOfflineAction('SUBSCRIPTION_UPDATE', subPayload, user.firebaseUid);
  }
}

/**
 * Persist a manual-payment request that still requires verification.
 */
export async function markManualPremiumPaymentPending(
  user: UserProfile,
  payment: NormalizedPaymentDetails,
): Promise<void> {
  toast({
    title: 'Payment Reported',
    description: 'We will verify your transfer and activate your account within 24 hours.',
  });

  await setDoc(doc(db, 'subscriptions', user.id), {
    userId: user.id,
    status: 'pending_verification',
    tier: 'premium_player',
    billingInterval: payment.billingInterval,
    pendingSince: serverTimestamp(),
    lastPaymentMethod: payment.method,
    lastPaymentAmount: payment.amount,
    lastPaymentCurrency: payment.currency,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

function buildActiveSubscriptionPayload(
  user: UserProfile,
  payment: NormalizedPaymentDetails,
): Record<string, unknown> {
  const expiresAt = new Date();
  if (payment.billingInterval === 'month') {
    expiresAt.setMonth(expiresAt.getMonth() + 1);
  } else {
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);
  }

  return {
    userId: user.id,
    status: 'active',
    tier: 'premium_player',
    billingInterval: payment.billingInterval,
    expiresAt: expiresAt.toISOString(),
    lastPaymentMethod: payment.method,
    lastPaymentAmount: payment.amount,
    lastPaymentCurrency: payment.currency,
  };
}

