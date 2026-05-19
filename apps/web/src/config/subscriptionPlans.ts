/**
 * Subscription plan re-export from AuthCore.
 *
 * This module provides a convenience wrapper to avoid direct coupling to auth context
 * while keeping subscription plans as a single source of truth in AuthCore.ts.
 *
 * Architecture: AuthCore.ts is the canonical source for all auth-related enums.
 * Billing UI and plan gates import from here for decoupled semantics.
 */

export { AuthSubscriptionPlan as SubscriptionPlan } from '@/contexts/AuthCore';
export type { SubscriptionPlan as SubscriptionPlanType } from '@/contexts/AuthCore';

