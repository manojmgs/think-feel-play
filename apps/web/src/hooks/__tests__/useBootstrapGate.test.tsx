// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS } from '@/components/ftue/ftue.constants';

const useAuthMock = vi.hoisted(() => vi.fn());
const getStatusMock = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => useAuthMock(),
}));

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    ftue: {
      getStatus: () => getStatusMock(),
    },
  },
}));

import { useBootstrapGate } from '../useBootstrapGate';

describe('useBootstrapGate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    window.localStorage.clear();
    browserStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
    browserStorage.setItem('pequemente_profiles', JSON.stringify([
      { id: 'local-1', name: 'Ava', avatar: 'fox', age: 6 },
    ]));
    useAuthMock.mockReturnValue({
      isAuthenticated: true,
      user: { id: 'auth-user-1' },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it('does not trust local FTUE completion markers when the authenticated cloud check fails', async () => {
    getStatusMock.mockRejectedValue(new Error('network down'));

    const { result } = renderHook(() => useBootstrapGate());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.ftueRequired).toBe(true);
    expect(result.current.profileCount).toBe(0);
    expect(result.current.isTimedOut).toBe(false);
  });

  it('times out authenticated bootstrap to a safe server-blocked state instead of local completion', async () => {
    vi.useFakeTimers();
    getStatusMock.mockImplementation(() => new Promise(() => undefined));

    const { result } = renderHook(() => useBootstrapGate());

    await act(async () => {
      await vi.advanceTimersByTimeAsync(4080);
    });

    expect(result.current.isReady).toBe(true);
    expect(result.current.ftueRequired).toBe(true);
    expect(result.current.profileCount).toBe(0);
    expect(result.current.isTimedOut).toBe(true);
  });
});
