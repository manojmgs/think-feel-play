import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { safeStorage } from '@/lib/safeStorage';

const mocks = vi.hoisted(() => ({
  routeAuthenticatedSessionMock: vi.fn(),
  useAuthCallbackSessionMock: vi.fn(),
  useAuthMock: vi.fn(),
  fetchMock: vi.fn(),
  navigateMock: vi.fn(),
}));

const storage = new Map<string, string>();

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
    mocks.routeAuthenticatedSessionMock.mockResolvedValue('/parent');
    mocks.useAuthMock.mockReturnValue({ isAuthenticated: true });
    mocks.useAuthCallbackSessionMock.mockReturnValue({ errorMessage: null, sessionUser: { id: 'real-profile-1' } });
    mocks.fetchMock.mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    mocks.navigateMock.mockReset();
  });

  it('fires demo-session-convert and clears the pending migration marker after confirmed success', async () => {
    storage.set('pending_demo_migration', 'demo-session-123');
    storage.set('demo_converting', 'true');

    render(
      <MemoryRouter>
        <AuthCallbackPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(mocks.fetchMock).toHaveBeenCalled());
    await waitFor(() => expect(mocks.routeAuthenticatedSessionMock).toHaveBeenCalledWith({ id: 'real-profile-1' }, null));
    await waitFor(() => expect(mocks.navigateMock).toHaveBeenCalledWith('/parent', { replace: true }));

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

  it('keeps demo markers and shows a recoverable error when conversion fails', async () => {
    storage.set('pending_demo_migration', 'demo-session-123');
    storage.set('demo_converting', 'true');
    mocks.fetchMock.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'backend unavailable' }) });

    render(
      <MemoryRouter>
        <AuthCallbackPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('We could not finish converting your demo yet. Please try again.')).toBeInTheDocument();
    });

    expect(storage.get('pending_demo_migration')).toBe('demo-session-123');
    expect(storage.get('demo_converting')).toBe('true');
    expect(mocks.navigateMock).not.toHaveBeenCalledWith('/parent', { replace: true });

    mocks.fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() => expect(mocks.navigateMock).toHaveBeenCalledWith('/parent', { replace: true }));
    expect(storage.get('pending_demo_migration')).toBeUndefined();
    expect(storage.get('demo_converting')).toBeUndefined();
  });

  it('keeps the existing no-demo callback route flow intact', async () => {
    render(
      <MemoryRouter>
        <AuthCallbackPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(mocks.routeAuthenticatedSessionMock).toHaveBeenCalledWith({ id: 'real-profile-1' }, null));
    expect(mocks.fetchMock).not.toHaveBeenCalled();
    expect(mocks.navigateMock).toHaveBeenCalledWith('/parent', { replace: true });
  });
});

