import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { safeStorage } from '@/lib/safeStorage';

const mocks = vi.hoisted(() => ({
  routeAuthenticatedSessionMock: vi.fn(),
  useAuthCallbackSessionMock: vi.fn(),
  useAuthMock: vi.fn(),
  fetchMock: vi.fn(),
}));

const storage = new Map<string, string>();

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
      getSession: vi.fn(async () => ({ data: { session: { access_token: 'demo-token' } } })),
    },
  },
}));

vi.stubGlobal('fetch', mocks.fetchMock);

import AuthCallbackPage from '../AuthCallbackPage';

describe('AuthCallbackPage demo migration', () => {
  beforeEach(() => {
    storage.clear();
    vi.spyOn(safeStorage, 'get').mockImplementation((key: string) => storage.get(key) ?? null);
    vi.spyOn(safeStorage, 'set').mockImplementation((key: string, value: string) => {
      storage.set(key, value);
    });
    vi.spyOn(safeStorage, 'remove').mockImplementation((key: string) => {
      storage.delete(key);
    });
    sessionStorage.clear();
    mocks.fetchMock.mockReset();
    mocks.routeAuthenticatedSessionMock.mockReset();
    mocks.routeAuthenticatedSessionMock.mockResolvedValue(null);
    mocks.useAuthMock.mockReturnValue({ isAuthenticated: true });
    mocks.useAuthCallbackSessionMock.mockReturnValue({ errorMessage: null, sessionUser: { id: 'real-profile-1' } });
    mocks.fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
  });

  it('fires demo-session-convert and clears the pending migration marker', async () => {
    storage.set('pending_demo_migration', 'demo-session-123');
    storage.set('demo_converting', 'true');

    render(
      <MemoryRouter>
        <AuthCallbackPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(mocks.fetchMock).toHaveBeenCalled());

    expect(mocks.fetchMock).toHaveBeenCalledWith('/api/demo-session-convert', expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({
        Authorization: 'Bearer demo-token',
        'Content-Type': 'application/json',
      }),
    }));
    expect(storage.get('pending_demo_migration')).toBeUndefined();
    expect(storage.get('demo_converting')).toBeUndefined();
  });
});

