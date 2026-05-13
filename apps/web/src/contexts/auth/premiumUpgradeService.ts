/**
 * Premium upgrade side-effect helpers for auth flows.
 */

import React from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { toast } from '@/hooks/use-toast';
import { AnalyticsService } from '@/services/AnalyticsService';
import { userMetadataService } from '@/services/UserMetadataService';
import { AuthRole, AuthSubscriptionStatus, type UserProfile } from '../AuthCore';
import { saveUserToFirestore } from './FirestoreSyncService';
import type { NormalizedPaymentDetails } from './paymentDetailsService';

/**
 * Metadata snapshot captured during premium upgrade orchestration.
 */
export type PremiumUpgradeMetadata = Awaited<
  ReturnType<typeof userMetadataService.getCompleteMetadata>
>;

/**
 * Build the updated user shape once premium access becomes active.
 */
export function buildPremiumUserUpdate(
  user: UserProfile,
  billingInterval: 'month' | 'year',
): UserProfile {
  return {
    ...user,
    role: user.role === AuthRole.FreePlayer ? AuthRole.PremiumPlayer : user.role,
    subscriptionStatus: AuthSubscriptionStatus.Active,
    billingInterval,
  };
}

/**
 * Apply premium upgrade side effects after payment persistence succeeds.
 */
export async function completePremiumUpgrade(
  user: UserProfile,
  payment: NormalizedPaymentDetails,
  metadata: PremiumUpgradeMetadata,
  setUserState: React.Dispatch<React.SetStateAction<UserProfile>>,
): Promise<void> {
  const updatedUser = buildPremiumUserUpdate(user, payment.billingInterval);
  setUserState(updatedUser);

  if (updatedUser.firebaseUid) {
    await saveUserToFirestore(updatedUser, false);
  }

  trackPremiumUpgradeSuccess(updatedUser, payment);
  showPremiumUpgradeSuccessToast();
  console.log('[AuthContext] upgradeToPremium metadata snapshot', metadata);
}

/**
 * Persist the premium upgrade failure payload for later investigation.
 */
export async function logPremiumUpgradeFailure(
  user: UserProfile,
  payment: NormalizedPaymentDetails,
  error: unknown,
): Promise<void> {
  const failureLogId = `failure_${user.id}_${Date.now()}`;

  await setDoc(doc(db, 'payment_logs', failureLogId), {
    userId: user.id,
    firebaseUid: user.firebaseUid || null,
    status: 'failed',
    method: payment.method || 'unknown',
    amount: payment.amount || 0,
    currency: payment.currency,
    errorMessage: error instanceof Error ? error.message : String(error),
    createdAt: serverTimestamp(),
  });
}

function trackPremiumUpgradeSuccess(
  updatedUser: UserProfile,
  payment: NormalizedPaymentDetails,
): void {
  AnalyticsService.trackEvent('PAYMENT_SUCCESS', {
    userId: updatedUser.id,
    emailOrPhone: updatedUser.emailOrPhone,
    displayName: updatedUser.displayName,
    details: {
      tier: 'premiumPlayer',
      method: payment.method || 'unknown',
      amount: payment.amount || 0,
      currency: payment.currency,
      billingInterval: payment.billingInterval,
      transactionId: payment.transactionId,
    },
  });
}

function showPremiumUpgradeSuccessToast(): void {
  toast({
    title: 'Payment successful',
    description: 'Premium is now unlocked!',
  });
}

