// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS } from '@/components/ftue/ftue.constants';

const useAuthMock = vi.hoisted(() => vi.fn());
const getStatusMock = vi.hoisted(() => vi.fn());
const loadMarkerMock = vi.hoisted(() => vi.fn());
const storedProfiles = vi.hoisted(() => [] as Array<Record<string, unknown>>);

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

vi.mock('@/services/storage/ftueCompletionStore', () => ({
  ftueCompletionStore: {
    load: () => loadMarkerMock(),
  },
}));

vi.mock('@/services/storage/playerRepository', () => ({
  playerRepository: {
    getProfiles: () => storedProfiles.map((profile) => ({ ...profile })),
  },
}));

import { useBootstrapGate } from '../useBootstrapGate';

function setOnlineState(isOnline: boolean): void {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    value: isOnline,
  });
}

describe('useBootstrapGate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    window.localStorage.clear();
    storedProfiles.splice(0, storedProfiles.length);
    loadMarkerMock.mockResolvedValue({ completedAtIso: '2026-06-23T00:00:00.000Z', role: 'parent' });
    setOnlineState(true);
    browserStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
    useAuthMock.mockReturnValue({
      isAuthenticated: true,
      user: { id: 'auth-user-1' },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
    setOnlineState(true);
  });

  it('uses the offline runtime fallback when authenticated cloud checks fail offline and a trusted mirror exists', async () => {
    setOnlineState(false);
    storedProfiles.push({ id: '201', serverId: '201', name: 'Ava', avatar: '🦊', synced: true });
    getStatusMock.mockRejectedValue(new Error('network down'));

    const { result } = renderHook(() => useBootstrapGate());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.ftueRequired).toBe(false);
    expect(result.current.profileCount).toBe(1);
    expect(result.current.isTimedOut).toBe(false);
  });

  it('fails closed while online even if local completion markers exist', async () => {
    storedProfiles.push({ id: '201', serverId: '201', name: 'Ava', avatar: '🦊', synced: true });
    getStatusMock.mockResolvedValue({ data: null, error: 'upstream failure', status: 500 });

    const { result } = renderHook(() => useBootstrapGate());

    await waitFor(() => {
      expect(result.current.isReady).toBe(true);
    });

    expect(result.current.ftueRequired).toBe(true);
    expect(result.current.profileCount).toBe(0);
    expect(result.current.isTimedOut).toBe(false);
  });

  it('times out authenticated bootstrap to offline runtime when a trusted mirror exists', async () => {
    vi.useFakeTimers();
    setOnlineState(false);
    storedProfiles.push({ id: '201', serverId: '201', name: 'Ava', avatar: '🦊', synced: true });
    getStatusMock.mockImplementation(() => new Promise(() => undefined));

    const { result } = renderHook(() => useBootstrapGate());

    await act(async () => {
      await vi.advanceTimersByTimeAsync(4080);
    });

    expect(result.current.isReady).toBe(true);
    expect(result.current.ftueRequired).toBe(false);
    expect(result.current.profileCount).toBe(1);
    expect(result.current.isTimedOut).toBe(true);
  });
});
