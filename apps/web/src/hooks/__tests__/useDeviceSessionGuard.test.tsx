// @vitest-environment jsdom

import { render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { maybeSingleMock, signOutMock, navigateMock, toastMock, sessionRef } = vi.hoisted(() => ({
  maybeSingleMock: vi.fn(),
  signOutMock: vi.fn().mockResolvedValue({ error: null }),
  navigateMock: vi.fn(),
  toastMock: vi.fn(),
  sessionRef: { current: { access_token: 'token-123' } as { access_token: string } | null },
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: maybeSingleMock }),
      }),
    }),
    auth: { signOut: signOutMock },
  },
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({ session: sessionRef.current }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('sonner', () => ({
  toast: toastMock,
}));

import { useDeviceSessionGuard } from '../useDeviceSessionGuard';
import { DEVICE_SESSION_ID_KEY } from '@/pages/authCallback.helpers';
import { safeStorage } from '@/lib/safeStorage';

function Harness() {
  useDeviceSessionGuard();
  return null;
}

describe('useDeviceSessionGuard', () => {
  beforeEach(() => {
    maybeSingleMock.mockReset();
    signOutMock.mockClear();
    navigateMock.mockClear();
    toastMock.mockClear();
    sessionRef.current = { access_token: 'token-123' };
    safeStorage.set(DEVICE_SESSION_ID_KEY, 'session-abc');
  });

  afterEach(() => {
    safeStorage.remove(DEVICE_SESSION_ID_KEY);
  });

  it('signs out when this device session was invalidated by another device', async () => {
    maybeSingleMock.mockResolvedValue({ data: { invalidated_at: '2026-01-01T00:00:00Z' }, error: null });

    render(<Harness />);

    await waitFor(() => expect(signOutMock).toHaveBeenCalledTimes(1));
    expect(navigateMock).toHaveBeenCalledWith('/login', { replace: true });
    expect(toastMock).toHaveBeenCalled();
    expect(safeStorage.get(DEVICE_SESSION_ID_KEY)).toBeNull();
  });

  it('stays signed in while the session is still active', async () => {
    maybeSingleMock.mockResolvedValue({ data: { invalidated_at: null }, error: null });

    render(<Harness />);

    await waitFor(() => expect(maybeSingleMock).toHaveBeenCalled());
    expect(signOutMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('does nothing when there is no authenticated session', async () => {
    sessionRef.current = null;

    render(<Harness />);

    await Promise.resolve();
    expect(maybeSingleMock).not.toHaveBeenCalled();
    expect(signOutMock).not.toHaveBeenCalled();
  });

  it('does nothing when no device session id is stored', async () => {
    safeStorage.remove(DEVICE_SESSION_ID_KEY);

    render(<Harness />);

    await Promise.resolve();
    expect(maybeSingleMock).not.toHaveBeenCalled();
    expect(signOutMock).not.toHaveBeenCalled();
  });

  it('stays signed in when the read fails (offline)', async () => {
    maybeSingleMock.mockRejectedValue(new Error('network down'));

    render(<Harness />);

    await waitFor(() => expect(maybeSingleMock).toHaveBeenCalled());
    expect(signOutMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
