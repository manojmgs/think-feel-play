// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const mocks = vi.hoisted(() => ({
  routeAuthenticatedSessionMock: vi.fn(),
  useAuthCallbackSessionMock: vi.fn(),
  useAuthMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mocks.navigateMock,
  };
});

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => mocks.useAuthMock(),
}));

vi.mock('@/pages/authCallback.helpers', () => ({
  routeAuthenticatedSession: mocks.routeAuthenticatedSessionMock,
  useAuthCallbackSession: mocks.useAuthCallbackSessionMock,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
    },
  },
}));

import AuthCallbackPage from '../AuthCallbackPage';

describe('AuthCallbackPage recovery routing', () => {
  beforeEach(() => {
    mocks.routeAuthenticatedSessionMock.mockReset();
    mocks.routeAuthenticatedSessionMock.mockResolvedValue('/parent');
    mocks.useAuthMock.mockReset();
    mocks.useAuthMock.mockReturnValue({ isAuthenticated: true });
    mocks.useAuthCallbackSessionMock.mockReset();
    mocks.useAuthCallbackSessionMock.mockReturnValue({ errorMessage: null, sessionUser: { id: 'user-1' } });
    mocks.navigateMock.mockReset();
  });

  it('routes recovery callbacks to the reset password screen', async () => {
    window.history.pushState({}, '', '/auth/callback?type=recovery');

    render(
      <MemoryRouter initialEntries={['/auth/callback?type=recovery']}>
        <AuthCallbackPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(mocks.routeAuthenticatedSessionMock).toHaveBeenCalled();
      expect(mocks.routeAuthenticatedSessionMock.mock.calls[0]?.[0]).toEqual({ id: 'user-1' });
    });

    await waitFor(() => {
      expect(mocks.navigateMock).toHaveBeenCalledWith('/auth/reset-password', { replace: true });
    });
  });
});
