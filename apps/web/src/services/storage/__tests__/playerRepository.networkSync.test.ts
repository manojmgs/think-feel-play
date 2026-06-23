// @vitest-environment jsdom

import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';
import { TOKENS } from '@/tokens';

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

class FakeOfflineProfileStore implements IOfflineProfileStore {
  private readonly profiles = new Map<string, OfflineProfile>();

  isAvailable(): boolean {
    return true;
  }

  async getAll(): Promise<OfflineProfile[]> {
    return Array.from(this.profiles.values());
  }

  async getById(uid: string): Promise<OfflineProfile | null> {
    return this.profiles.get(uid) ?? null;
  }

  async upsert(profile: OfflineProfile): Promise<void> {
    this.profiles.set(profile.uid, profile);
  }

  async delete(uid: string): Promise<void> {
    this.profiles.delete(uid);
  }

  async clear(): Promise<void> {
    this.profiles.clear();
  }
}

async function flushAsyncStorageMirror(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('playerRepository generic network sync', () => {
  beforeEach(() => {
    window.localStorage.clear();
    ServiceContainer.reset();
    createMock.mockClear();
    updateMock.mockClear();
  });

  afterEach(() => {
    window.localStorage.clear();
    ServiceContainer.reset();
  });

  it('prunes blank local profiles and continues syncing valid profiles', async () => {
    playerRepository.saveProfiles([
      { id: 'local_blank', name: '', avatar: '🧒', age: 5, synced: false },
      { id: 'local_create', name: 'Ava', avatar: '🦊', age: 6, dob: '2020-01-01', synced: false },
      { id: 'server_99', name: 'Ben', avatar: '🐼', age: 7, serverId: '99', synced: false },
    ]);

    const result = await playerRepository.syncAllProfiles();

    expect(createMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledWith({ name: 'Ava', avatar: '🦊', age: 6, dob: '2020-01-01', date_of_birth: '2020-01-01' });
    expect(updateMock).toHaveBeenCalledTimes(1);
    expect(updateMock).toHaveBeenCalledWith('99', { name: 'Ben', avatar: '🐼', age: 7 });
    expect(createMock.mock.calls.some(([payload]) => payload.name === 'Child')).toBe(false);
    expect(result.results.map((item) => item.profileId).sort()).toEqual(['local_create', 'server_99']);
    expect(playerRepository.getPendingProfileSyncCount()).toBe(0);

    const profiles = playerRepository.getProfiles();
    expect(profiles.find((profile) => profile.id === 'local_blank')).toBeUndefined();
    expect(profiles.find((profile) => profile.id === 'local_create')).toMatchObject({ name: 'Ava', synced: true, serverId: '201' });
    expect(profiles.find((profile) => profile.id === 'server_99')).toMatchObject({ name: 'Ben', synced: true, serverId: '99' });
  });

  it('prunes malformed local profiles instead of defaulting a child identity', async () => {
    const store = new FakeOfflineProfileStore();
    ServiceContainer.singleton(TOKENS.OfflineProfileStore, () => store);

    playerRepository.saveProfiles([
      { id: 'missing_name', name: '', avatar: '🦊', age: 6, synced: false },
      { id: 'missing_avatar', name: 'Ava', avatar: '', age: 6, synced: false },
      { id: 'valid_child', name: 'Maya', avatar: '🦄', age: 7, synced: false },
    ]);
    await flushAsyncStorageMirror();

    expect(playerRepository.getProfiles().map((profile) => profile.id)).toEqual(['valid_child']);
    expect(await store.getById('missing_name')).toBeNull();
    expect(await store.getById('missing_avatar')).toBeNull();
    expect(await store.getById('valid_child')).toMatchObject({
      profile: { name: 'Maya', avatar: '🦄', age: 7 },
    });
  });

  it('mirrors saved profiles into the offline profile store and preserves metadata across id upgrades', async () => {
    const store = new FakeOfflineProfileStore();
    await store.upsert({
      uid: 'unrelated_demo',
      profile: { name: 'Demo Kid', avatar: '🧒', age: 5, language: 'en', role: 'kid' },
      parentEmail: 'demo@example.com',
      consent: true,
      ftueCompleted: false,
      createdAt: 1,
      updatedAt: 1,
    });
    ServiceContainer.singleton(TOKENS.OfflineProfileStore, () => store);

    playerRepository.saveProfiles([
      { id: 'local_ava', name: 'Ava', avatar: '🦊', age: 6, synced: false, createdAt: '2024-01-01T00:00:00.000Z' },
    ]);
    await flushAsyncStorageMirror();

    const mirroredLocalProfile = await store.getById('local_ava');
    expect(mirroredLocalProfile).not.toBeNull();

    await store.upsert({
      ...mirroredLocalProfile!,
      profile: {
        ...mirroredLocalProfile!.profile,
        language: 'es',
        role: 'player',
      },
      parentEmail: 'parent@example.com',
      consent: true,
      updatedAt: Date.now(),
    });

    playerRepository.saveProfiles([
      { id: '201', serverId: '201', name: 'Ava', avatar: '🦊', age: 6, synced: true, createdAt: '2024-01-01T00:00:00.000Z' },
    ]);
    await flushAsyncStorageMirror();

    expect(await store.getById('local_ava')).toBeNull();
    expect(await store.getById('unrelated_demo')).not.toBeNull();
    expect(await store.getById('201')).toMatchObject({
      uid: '201',
      profile: { name: 'Ava', avatar: '🦊', age: 6, language: 'es', role: 'player' },
      parentEmail: 'parent@example.com',
      consent: true,
      ftueCompleted: true,
    });
  });

  it('deduplicates repeated pending create items for the same local profile', () => {
    playerRepository.addPendingSync({
      type: 'create',
      localId: 'local_ava',
      payload: { name: 'Ava', avatar: '🦊', age: 6 },
    });
    playerRepository.addPendingSync({
      type: 'create',
      localId: 'local_ava',
      payload: { name: 'Ava', avatar: '🦊', age: 7 },
    });

    const pendingCreates = playerRepository
      .getPendingSyncs()
      .filter((item) => item.type === 'create' && item.localId === 'local_ava');

    expect(pendingCreates).toHaveLength(1);
    expect(pendingCreates[0].payload).toEqual({ name: 'Ava', avatar: '🦊', age: 7 });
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