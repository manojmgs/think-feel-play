/**
 * Subscription persistence helpers for auth premium flows.
 */

import { supabase } from '@/lib/supabase';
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
 * Load the user's subscription status from Supabase with an optional cache fallback.
 */
export async function loadFirestoreSubscriptionStatus(
  userId: string,
  loadCachedStatus?: (userId: string) => SubscriptionStatus | null,
): Promise<SubscriptionStatus> {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('status')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return AuthSubscriptionStatus.Inactive;
    }

    return data?.status === AuthSubscriptionStatus.Active
      ? AuthSubscriptionStatus.Active
      : AuthSubscriptionStatus.Inactive;
  } catch (error) {
    console.warn('[AuthContext] loadFirestoreSubscriptionStatus failed', error);
    return loadCachedStatus?.(userId) || AuthSubscriptionStatus.Inactive;
  }
}

/**
 * Persist a Stripe premium activation and enqueue retry metadata when Supabase is unavailable.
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
    const { error } = await supabase.from('subscriptions').upsert({
      ...subPayload,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });

    if (error) {
      throw error;
    }
  } catch (error) {
    console.warn('[AuthContext] Subscription write failed — enqueuing for sync', error);
    enqueueOfflineAction('SUBSCRIPTION_UPDATE', subPayload, user.id);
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

  const { error } = await supabase.from('subscriptions').upsert({
    userId: user.id,
    user_id: user.id,
    status: 'pending_verification',
    tier: 'premium_player',
    billingInterval: payment.billingInterval,
    pendingSince: new Date().toISOString(),
    pending_since: new Date().toISOString(),
    lastPaymentMethod: payment.method,
    last_payment_method: payment.method,
    lastPaymentAmount: payment.amount,
    last_payment_amount: payment.amount,
    lastPaymentCurrency: payment.currency,
    last_payment_currency: payment.currency,
    updatedAt: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' });

  if (error) {
    console.warn('[AuthContext] Failed to save pending subscription state', error);
  }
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

/**
 * Alias kept for Supabase-migrated callers.
 * TODO: replace body with Supabase subscription table lookup.
 */
export const loadSubscriptionStatus = loadFirestoreSubscriptionStatus;
