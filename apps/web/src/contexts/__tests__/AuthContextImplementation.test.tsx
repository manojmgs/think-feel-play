import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mocks
const {
  mockUpgradeToPremiumForUser,
  mockStartTrialForUser,
  mockUpgradeAdminRoleForUser,
  mockMarkUserAsParentProfile,
  mockSetUser,
  mockSetSupabaseUser,
  mockSetIsOfflineSession,
  mockRefresh,
} = vi.hoisted(() => ({
  mockUpgradeToPremiumForUser: vi.fn(),
  mockStartTrialForUser: vi.fn(),
  mockUpgradeAdminRoleForUser: vi.fn(),
  mockMarkUserAsParentProfile: vi.fn(),
  mockSetUser: vi.fn(),
  mockSetSupabaseUser: vi.fn(),
  mockSetIsOfflineSession: vi.fn(),
  mockRefresh: vi.fn(),
}));

vi.mock('../auth/authActionService', async () => {
  const mod = await vi.importActual('../auth/authActionService');
  return {
    ...(mod as any),
    upgradeToPremiumForUser: mockUpgradeToPremiumForUser,
    startTrialForUser: mockStartTrialForUser,
    upgradeAdminRoleForUser: mockUpgradeAdminRoleForUser,
    markUserAsParentProfile: mockMarkUserAsParentProfile,
    loginAdminUser: vi.fn(),
    logoutUser: vi.fn(),
    signInWithEmailUser: vi.fn(),
    signInWithEmailAndPinUser: vi.fn(),
    signUpWithEmailUser: vi.fn(),
    signInWithGoogleUser: vi.fn(),
    signInWithPhoneUser: vi.fn(),
    requestServerVerificationLink: vi.fn(),
  };
});

vi.mock('../SupabaseAuthService', () => ({
  resendEmailVerification: vi.fn(),
  setPinDerivedPassword: vi.fn(),
}));

// Mock feature flags
vi.mock('@/config/featureFlags', () => ({ featureFlags: { payments: true } }));

// Mock lifecycle hook
vi.mock('../useAuthSessionLifecycle', () => ({
  useAuthSessionLifecycle: () => ({
    user: { id: 'u1', roles: ['systemAdmin'], subscriptionStatus: 'free' },
    supabaseUser: null,
    session: null,
    isLoading: false,
    isOfflineSession: false,
    isAuthenticated: true,
    setUser: mockSetUser,
    setSupabaseUser: mockSetSupabaseUser,
    setIsOfflineSession: mockSetIsOfflineSession,
    refreshSubscriptionStatus: mockRefresh,
  }),
}));

import { AuthProvider } from '../AuthContextImplementation';
import { useAuth } from '../useAuth';

function wrapper({ children }: any) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe('AuthProvider delegates', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls upgradeToPremium when payments enabled', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.upgradeToPremium({ method: 'stripe' });
    });
    expect(mockUpgradeToPremiumForUser).toHaveBeenCalled();
  });

  it('calls startTrial when payments enabled', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.startTrial(7);
    });
    expect(mockStartTrialForUser).toHaveBeenCalledWith(expect.anything(), expect.anything(), 7);
  });

  it('enforces admin guard for upgradeAdminRole', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.upgradeAdminRole('parentAdmin');
    });
    expect(mockUpgradeAdminRoleForUser).toHaveBeenCalled();
  });

  it('calls markUserAsParent delegate', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {
      await result.current.markUserAsParent('parent@example.com');
    });
    expect(mockMarkUserAsParentProfile).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'parent@example.com');
  });
});
