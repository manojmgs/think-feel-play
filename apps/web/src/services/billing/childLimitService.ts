/**
 * Child Limit Service — Subscription-based child profile limits
 *
 * Business Rules:
 * - Free tier: 3 children max
 * - Trial tier: 3 children max
 * - Active (paid): Unlimited (999)
 * - Expired: 1 child (view-only)
 *
 * @module services/billing/childLimitService
 */

import { AuthSubscriptionStatus } from '@/contexts/AuthCore';

/**
 * Determine max children allowed based on subscription status
 */
export function getMaxChildrenForSubscription(subscriptionStatus?: string): number {
  switch (subscriptionStatus) {
    case AuthSubscriptionStatus.Active:
    case 'active':
      return 999; // Unlimited (store as high number in practice)

    case AuthSubscriptionStatus.Trial:
    case 'trial':
      return 3; // Trial gets limited access

    case AuthSubscriptionStatus.Free:
    case 'free':
    case undefined:
      return 3; // Default limit

    case AuthSubscriptionStatus.Expired:
    case 'expired':
      return 1; // View-only

    default:
      return 3; // Safe default
  }
}

/**
 * Check if user can add another child
 */
export function canAddAnotherChild(
  currentChildCount: number,
  subscriptionStatus?: string,
): boolean {
  const max = getMaxChildrenForSubscription(subscriptionStatus);
  return currentChildCount < max;
}

/**
 * Get remaining children quota
 */
export function getRemainingChildQuota(
  currentChildCount: number,
  subscriptionStatus?: string,
): number {
  const max = getMaxChildrenForSubscription(subscriptionStatus);
  const remaining = max - currentChildCount;
  return Math.max(0, remaining);
}

/**
 * Format message for UI display
 */
export function getChildLimitMessage(
  current: number,
  max: number,
  isSubscribed: boolean,
): {
  title: string;
  message: string;
  cta?: string;
} {
  if (current >= max) {
    return {
      title: isSubscribed ? '🎉 Unlimited account' : '🔒 Free plan limit reached',
      message: isSubscribed
        ? `You have unlimited child profiles. Current: ${current}`
        : `Free plan includes ${max} child profiles. Current: ${current}. Upgrade for more.`,
      cta: isSubscribed ? undefined : 'Upgrade to Premium',
    };
  }

  const remaining = max - current;
  return {
    title: `${remaining} spot${remaining === 1 ? '' : 's'} available`,
    message: `You can add ${remaining} more child profile${remaining === 1 ? '' : 's'} on your current plan.`,
  };
}

/**
 * Get warning level based on how close to limit
 */
export function getChildLimitWarningLevel(
  current: number,
  max: number,
): 'none' | 'warning' | 'critical' {
  if (current >= max) return 'critical';
  if (current >= max - 1) return 'warning';
  return 'none';
}

