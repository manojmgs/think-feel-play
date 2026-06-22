import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const fetchMock = vi.fn();
const useAuthMock = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => useAuthMock(),
}));

import { useSessionWindow } from '../useSessionWindow';

describe('useSessionWindow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    useAuthMock.mockReturnValue({ session: { access_token: 'token-1' } });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('does not start heartbeats when the child session is inactive', () => {
    renderHook(() => useSessionWindow(vi.fn(), { isActive: false }));

    vi.runOnlyPendingTimers();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends a heartbeat immediately when the child session is active', async () => {
    vi.useRealTimers();
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ unlimited: true, limitReached: false }),
    });

    renderHook(() => useSessionWindow(vi.fn(), { isActive: true }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/session-heartbeat', expect.objectContaining({
        method: 'POST',
        headers: { Authorization: 'Bearer token-1' },
      }));
    });
  });
});

