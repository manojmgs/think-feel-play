import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { AuthContextType, UserProfile } from '@/contexts/AuthCore';
import { AuthRole } from '@/contexts/AuthCore';
import {
  RequireRoleRoute,
  hasAnyRequiredRole,
  resolveProtectedRouteFallback,
} from '../RequireRoleRoute';

const mockUseAuth = vi.fn();

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

function makeUserProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'user-1',
    role: AuthRole.Parent,
    ...overrides,
  };
}

function makeAuthContext(user: UserProfile | null, isLoading = false): AuthContextType {
  return {
    user,
    supabaseUser: null,
    session: null,
    isLoading,
    isAuthenticated: user != null,
    isOfflineSession: false,
    loginAdmin: vi.fn(),
    logout: vi.fn(),
    signInWithEmail: vi.fn(),
    signInWithEmailAndPin: vi.fn(),
    signUpWithEmail: vi.fn(),
    signInWithGoogle: vi.fn(),
    signInWithPhone: vi.fn(),
    resendClientVerification: vi.fn(),
    requestServerVerification: vi.fn(),
    upgradeToPremium: vi.fn(),
    upgradeAdminRole: vi.fn(),
    markUserAsParent: vi.fn(),
    refreshSubscriptionStatus: vi.fn(),
    startTrial: vi.fn(),
    isTrialActive: vi.fn(),
    getTrialDaysRemaining: vi.fn(),
    getUserCountryCode: vi.fn(),
  };
}

describe('RequireRoleRoute', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
  });

  it('matches against primary role and multi-role arrays', () => {
    expect(
      hasAnyRequiredRole(
        makeUserProfile({ role: AuthRole.Parent, roles: [AuthRole.Parent, AuthRole.Teacher] }),
        [AuthRole.Teacher],
      ),
    ).toBe(true);
  });

  it('allows canonical parent roles into parent-only routes', () => {
    const parentRouteRoles = [AuthRole.Parent, AuthRole.ParentAdmin] as const;

    expect(hasAnyRequiredRole(makeUserProfile({ role: AuthRole.Parent }), parentRouteRoles)).toBe(true);
    expect(hasAnyRequiredRole(makeUserProfile({ role: AuthRole.ParentAdmin }), parentRouteRoles)).toBe(true);
    expect(
      hasAnyRequiredRole(makeUserProfile({ role: AuthRole.FreePlayer, roles: [AuthRole.ParentAdmin] }), parentRouteRoles),
    ).toBe(true);
  });

  it('does not allow unrelated roles into parent-only routes', () => {
    const parentRouteRoles = [AuthRole.Parent, AuthRole.ParentAdmin] as const;

    expect(hasAnyRequiredRole(makeUserProfile({ role: AuthRole.Teacher }), parentRouteRoles)).toBe(false);
    expect(hasAnyRequiredRole(makeUserProfile({ role: AuthRole.Admin }), parentRouteRoles)).toBe(false);
    expect(hasAnyRequiredRole(null, parentRouteRoles)).toBe(false);
  });

  it('sends unauthenticated users to /login', () => {
    expect(resolveProtectedRouteFallback(null)).toBe('/login');
  });

  it('maps deprecated org alias to the org admin route', () => {
    expect(resolveProtectedRouteFallback(makeUserProfile({ role: AuthRole.CollegeAdmin }))).toBe('/org-admin');
  });

  it('renders protected content for allowed users', () => {
    mockUseAuth.mockReturnValue(
      makeAuthContext(makeUserProfile({ role: AuthRole.SystemAdmin, roles: [AuthRole.SystemAdmin] })),
    );

    render(
      <MemoryRouter initialEntries={['/system-admin']}>
        <Routes>
          <Route
            path="/system-admin"
            element={(
              <RequireRoleRoute allowedRoles={[AuthRole.SystemAdmin]}>
                <div>Protected panel</div>
              </RequireRoleRoute>
            )}
          />
          <Route path="/login" element={<div>Login page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Protected panel')).toBeInTheDocument();
  });

  it('redirects unauthenticated users away from protected routes', () => {
    mockUseAuth.mockReturnValue(makeAuthContext(null));

    render(
      <MemoryRouter initialEntries={['/system-admin']}>
        <Routes>
          <Route
            path="/system-admin"
            element={(
              <RequireRoleRoute allowedRoles={[AuthRole.SystemAdmin]}>
                <div>Protected panel</div>
              </RequireRoleRoute>
            )}
          />
          <Route path="/login" element={<div>Login page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('Protected panel')).not.toBeInTheDocument();
  });
});