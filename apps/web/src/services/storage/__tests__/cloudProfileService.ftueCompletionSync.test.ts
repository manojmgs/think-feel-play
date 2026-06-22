import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FTUE_STORAGE_KEYS } from '../../../components/ftue/ftue.constants';

const profileListMock = vi.hoisted(() => vi.fn());
const ftueCompletionSetMock = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    profiles: {
      list: profileListMock,
    },
  },
}));

vi.mock('@/services/storage/playerRepository', () => ({
  playerRepository: {
    getProfiles: () => [{ id: 'local_1', name: 'Ava', avatar: '🦁', createdAt: '2026-01-01T00:00:00.000Z', deviceId: 'device-test', synced: false, age: 6 }],
    saveProfiles: vi.fn(),
    getDeviceId: () => 'device-test',
    setDeviceId: vi.fn(),
    filterTombstonedServerRows: <T,>(rows: T[]) => rows,
  },
}));

vi.mock('@/services/storage/ftueCompletionStore', () => ({
  ftueCompletionStore: {
    set: ftueCompletionSetMock,
    clear: vi.fn(async () => undefined),
    load: vi.fn(async () => null),
  },
}));

import { hydrateChildProfilesFromDb } from '../cloudProfileService';

describe('cloudProfileService FTUE completion sync', () => {
  beforeEach(() => {
    profileListMock.mockReset();
    ftueCompletionSetMock.mockReset();
    window.localStorage.removeItem(FTUE_STORAGE_KEYS.completed);
    window.localStorage.removeItem(FTUE_STORAGE_KEYS.state);
    window.localStorage.removeItem(FTUE_STORAGE_KEYS.ftueProfileCreated);
  });

  it('marks FTUE complete when DB profiles hydrate', async () => {
    profileListMock.mockResolvedValue({
      data: [{ id: '101', name: 'Ava', avatar: '🦁', created_at: '2026-02-01T00:00:00.000Z', age: 6 }],
      error: null,
      status: 200,
    });

    await hydrateChildProfilesFromDb();

    expect(window.localStorage.getItem(FTUE_STORAGE_KEYS.completed)).toBe('true');
    expect(window.localStorage.getItem(FTUE_STORAGE_KEYS.state)).toBeNull();
    expect(window.localStorage.getItem(FTUE_STORAGE_KEYS.ftueProfileCreated)).toBeNull();
    expect(ftueCompletionSetMock).toHaveBeenCalledWith(expect.objectContaining({ role: null, completedAtIso: expect.any(String) }));
  });

});



