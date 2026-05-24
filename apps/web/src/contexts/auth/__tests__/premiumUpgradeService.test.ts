import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserProfile } from '../../AuthCore';

const { trackEventMock, toastMock } = vi.hoisted(() => ({
  trackEventMock: vi.fn(),
  toastMock: vi.fn(),
}));

// Supabase client mock — premiumUpgradeService uses Supabase, not Firebase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      insert: vi.fn().mockResolvedValue({ error: null }),
      upsert: vi.fn().mockResolvedValue({ error: null }),
      update: vi.fn().mockResolvedValue({ error: null }),
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
    })),
  },
}));

vi.mock('@/services/AnalyticsService', () => ({
  AnalyticsService: {
    trackEvent: trackEventMock,
  },
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: toastMock,
}));

import {
  buildPremiumUserUpdate,
  completePremiumUpgrade,
} from '../premiumUpgradeService';

const BASE_USER: UserProfile = {
  id: 'user-1',
  emailOrPhone: 'parent@example.com',
  displayName: 'Parent',
  role: 'freePlayer',
  userType: 'player',
  subscriptionStatus: 'inactive',
};

describe('premiumUpgradeService', () => {
  beforeEach(() => {
    trackEventMock.mockClear();
    toastMock.mockClear();
  });

  it('promotes a free player to premium while preserving the billing interval', () => {
    expect(buildPremiumUserUpdate(BASE_USER, 'month')).toEqual({
      ...BASE_USER,
      role: 'premiumPlayer',
      subscriptionStatus: 'active',
      billingInterval: 'month',
    });
  });

  it('completes the premium upgrade side effects for local-only users', async () => {
    const setUserState = vi.fn();

    await completePremiumUpgrade(
      BASE_USER,
      {
        method: 'stripe',
        amount: 499,
        currency: 'USD',
        billingInterval: 'year',
        transactionId: 'pi_456',
      },
      { countryCode: 'US' },
      setUserState,
    );

    expect(setUserState).toHaveBeenCalledWith({
      ...BASE_USER,
      role: 'premiumPlayer',
      subscriptionStatus: 'active',
      billingInterval: 'year',
    });
    expect(trackEventMock).toHaveBeenCalledWith('PAYMENT_SUCCESS', {
      userId: 'user-1',
      emailOrPhone: 'parent@example.com',
      displayName: 'Parent',
      details: {
        tier: 'premiumPlayer',
        method: 'stripe',
        amount: 499,
        currency: 'USD',
        billingInterval: 'year',
        transactionId: 'pi_456',
      },
    });
    expect(toastMock).toHaveBeenCalledWith({
      title: 'Payment successful',
      description: 'Premium is now unlocked!',
    });
  });
});

