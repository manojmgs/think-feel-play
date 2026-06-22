/**
 * billingService.ts
 *
 * Typed wrapper around billing actions.
 *
 * The legacy Express billing transport has been removed. Until the
 * Supabase-native checkout flow is finalized, paid-plan selection routes the
 * user to a manual billing contact channel instead of a dead backend endpoint.
 */

const BILLING_CONTACT_EMAIL = 'mailto:billing@pequemente.com';

function buildManualCheckoutUrl(plan: string, billingInterval: 'month' | 'year'): string {
  const subject = encodeURIComponent(`PequeMente ${plan} plan enquiry`);
  const body = encodeURIComponent(
    `Hello PequeMente team,%0D%0A%0D%0AI would like to activate the ${plan} plan (${billingInterval}).%0D%0A%0D%0AThank you.`,
  );
  return `${BILLING_CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

export interface CheckoutResult { checkoutUrl: string }
export interface SubscriptionResult { status: string; plan: string; expiresAt: string | null; billingInterval?: string; addons?: object }

export const billingService = {
  /** Create a Stripe Checkout session. Returns { checkoutUrl }. */
  createCheckoutSession: async (plan: string, billingInterval: 'month' | 'year' = 'year') =>
    ({ checkoutUrl: buildManualCheckoutUrl(plan, billingInterval) }),

  getSubscription: async () =>
    ({ status: 'free', plan: 'free', expiresAt: null }),

  cancelSubscription: async () =>
    ({ success: false }),

  addParentAddon: async () =>
    ({ success: false, childSlots: 0 }),
};

