import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserProfile } from '../../AuthCore';

const { trackEventMock, toastMock } = vi.hoisted(() => ({
  trackEventMock: vi.fn(),
  toastMock: vi.fn(),
}));

vi.mock('@/config/firebase', () => ({
  db: {},
}));

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  serverTimestamp: vi.fn(() => 'server-timestamp'),
  setDoc: vi.fn(),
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

