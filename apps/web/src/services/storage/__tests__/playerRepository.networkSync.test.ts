// @vitest-environment jsdom

import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const { createMock, updateMock } = vi.hoisted(() => ({
  createMock: vi.fn(async () => ({ data: { id: '201' }, error: null, status: 201 })),
  updateMock: vi.fn(async () => ({ data: { id: '99' }, error: null, status: 200 })),
}));

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    profiles: {
      create: createMock,
      update: updateMock,
    },
  },
}));

import { playerRepository } from '../playerRepository';

describe('playerRepository generic network sync', () => {
  beforeEach(() => {
    window.localStorage.clear();
    createMock.mockClear();
    updateMock.mockClear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('skips blank cloud writes and continues syncing valid profiles', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    playerRepository.saveProfiles([
      { id: 'local_blank', name: '', avatar: '🧒', age: 5, synced: false },
      { id: 'local_create', name: 'Ava', avatar: '🦊', age: 6, synced: false },
      { id: 'server_99', name: 'Ben', avatar: '🐼', age: 7, serverId: '99', synced: false },
    ]);

    const result = await playerRepository.syncAllProfiles();

    expect(createMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledWith({ name: 'Ava', avatar: '🦊', age: 6 });
    expect(updateMock).toHaveBeenCalledTimes(1);
    expect(updateMock).toHaveBeenCalledWith(99, { name: 'Ben', avatar: '🐼', age: 7 });
    expect(createMock.mock.calls.some(([payload]) => payload.name === 'Child')).toBe(false);
    expect(result.results.map((item) => item.profileId).sort()).toEqual(['local_create', 'server_99']);
    expect(playerRepository.getPendingProfileSyncCount()).toBe(1);

    const profiles = playerRepository.getProfiles();
    expect(profiles.find((profile) => profile.id === 'local_blank')).toMatchObject({ name: '', synced: false });
    expect(profiles.find((profile) => profile.id === 'local_create')).toMatchObject({ name: 'Ava', synced: true, serverId: '201' });
    expect(profiles.find((profile) => profile.id === 'server_99')).toMatchObject({ name: 'Ben', synced: true, serverId: '99' });
    expect(warnSpy).toHaveBeenCalledWith('[playerRepository] Skipping cloud profile sync for profile', 'local_blank');

    warnSpy.mockRestore();
  });
});