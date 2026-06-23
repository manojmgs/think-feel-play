// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { FTUE_STORAGE_KEYS } from '@/components/ftue/ftue.constants';

const useAuthMock = vi.hoisted(() => vi.fn());
const getStatusMock = vi.hoisted(() => vi.fn());
const loadMarkerMock = vi.hoisted(() => vi.fn());
const storedProfiles = vi.hoisted(() => [] as Array<Record<string, unknown>>);

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => useAuthMock(),
}));

vi.mock('@/services/api/ApiClient', () => ({
  default: {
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

import { useFtueCompletion } from '../useFtueCompletion';

function setOnlineState(isOnline: boolean): void {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    value: isOnline,
  });
}

describe('useFtueCompletion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    storedProfiles.splice(0, storedProfiles.length);
    setOnlineState(true);
    useAuthMock.mockReturnValue({ isAuthenticated: true });
    loadMarkerMock.mockResolvedValue({ completedAtIso: '2026-06-23T00:00:00.000Z', role: 'parent' });
  });

  afterEach(() => {
    window.localStorage.clear();
    setOnlineState(true);
  });

  it('preserves completed authenticated runtime when offline and a trusted local mirror exists', async () => {
    setOnlineState(false);
    window.localStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
    storedProfiles.push({ id: '201', serverId: '201', name: 'Ava', avatar: '🦊', synced: true });
    getStatusMock.mockResolvedValue({ data: null, error: 'Network error', status: 0 });

    const { result } = renderHook(() => useFtueCompletion());

    await waitFor(() => {
      expect(result.current.hydrated).toBe(true);
    });

    expect(result.current.isCompleted).toBe(true);
    expect(result.current.role).toBe('parent');
  });

  it('fails closed for authenticated cloud errors while online', async () => {
    window.localStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
    storedProfiles.push({ id: '201', serverId: '201', name: 'Ava', avatar: '🦊', synced: true });
    getStatusMock.mockResolvedValue({ data: null, error: 'Upstream failure', status: 500 });

    const { result } = renderHook(() => useFtueCompletion());

    await waitFor(() => {
      expect(result.current.hydrated).toBe(true);
    });

    expect(result.current.isCompleted).toBe(false);
    expect(result.current.role).toBeNull();
  });

  it('fails closed offline when no trusted mirrored child profile exists', async () => {
    setOnlineState(false);
    window.localStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
    storedProfiles.push({ id: 'local_ava', name: 'Ava', avatar: '🦊', synced: false });
    getStatusMock.mockRejectedValue(new Error('offline'));

    const { result } = renderHook(() => useFtueCompletion());

    await waitFor(() => {
      expect(result.current.hydrated).toBe(true);
    });

    expect(result.current.isCompleted).toBe(false);
    expect(result.current.role).toBeNull();
  });
});
