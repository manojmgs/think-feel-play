/**
 * billingService.ts
 *
 * Typed wrapper around billing API calls.
 * This file exists to provide a stable type interface while TypeScript
 * incremental build caches propagate for the ApiClient.billing namespace.
 */

import { auth } from '@/config/firebase';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

async function authFetch<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = await auth.currentUser?.getIdToken() ?? '';
  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers as Record<string, string> ?? {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export interface CheckoutResult { checkoutUrl: string }
export interface SubscriptionResult { status: string; plan: string; expiresAt: string | null; billingInterval?: string; addons?: object }

export const billingService = {
  /** Create a Stripe Checkout session. Returns { checkoutUrl }. */
  createCheckoutSession: (plan: string, billingInterval: 'month' | 'year' = 'year') =>
    authFetch<CheckoutResult>('/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan, billingInterval }),
    }),

  getSubscription: () =>
    authFetch<SubscriptionResult>('/billing/subscription'),

  cancelSubscription: () =>
    authFetch<{ success: boolean }>('/billing/cancel', { method: 'POST' }),

  addParentAddon: () =>
    authFetch<{ success: boolean; childSlots: number }>('/billing/addon/parent', { method: 'POST' }),
};

