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
    expect(updateMock).toHaveBeenCalledWith('99', { name: 'Ben', avatar: '🐼', age: 7 });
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

describe('playerRepository delete tombstones', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('filters tombstoned server rows so a deleted profile cannot resurrect', () => {
    playerRepository.addDeletedTombstone('uuid-deleted');

    const rows = [
      { id: 'uuid-alive', name: 'Ava' },
      { id: 'uuid-deleted', name: 'Ghost' },
    ];

    const visible = playerRepository.filterTombstonedServerRows(rows);

    expect(visible.map((r) => r.id)).toEqual(['uuid-alive']);
  });

  it('clears a tombstone once the server delete is confirmed', () => {
    playerRepository.addDeletedTombstone('uuid-deleted');
    expect(playerRepository.getDeletedTombstones()).toContain('uuid-deleted');

    playerRepository.removeDeletedTombstone('uuid-deleted');

    expect(playerRepository.getDeletedTombstones()).not.toContain('uuid-deleted');
    const rows = [{ id: 'uuid-deleted', name: 'BackAgain' }];
    expect(playerRepository.filterTombstonedServerRows(rows)).toHaveLength(1);
  });

  it('cancelPendingDeletion clears the tombstone and the queued delete (Undo)', () => {
    playerRepository.addDeletedTombstone('uuid-deleted');
    playerRepository.addPendingSync({ type: 'delete', serverId: 'uuid-deleted' });

    playerRepository.cancelPendingDeletion('uuid-deleted');

    expect(playerRepository.getDeletedTombstones()).not.toContain('uuid-deleted');
    const pendingDeletes = playerRepository
      .getPendingSyncs()
      .filter((i) => i.type === 'delete' && String(i.serverId) === 'uuid-deleted');
    expect(pendingDeletes).toHaveLength(0);
  });
});