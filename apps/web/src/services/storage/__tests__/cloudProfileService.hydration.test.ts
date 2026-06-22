import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { browserStorage } from '../../../components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS } from '../../../components/ftue/ftue.constants';

const profileListMock = vi.hoisted(() => vi.fn());
const ftueCompletionSetMock = vi.hoisted(() => vi.fn(async () => undefined));
const storedProfiles = vi.hoisted(() => [] as Array<Record<string, unknown>>);

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    profiles: {
      list: profileListMock,
    },
  },
}));

vi.mock('@/services/storage/playerRepository', () => ({
  playerRepository: {
    getProfiles: () => storedProfiles.map((profile) => ({ ...profile })),
    saveProfiles: (profiles: Array<Record<string, unknown>>) => {
      storedProfiles.splice(0, storedProfiles.length, ...profiles.map((profile) => ({ ...profile })));
    },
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

import { hydrateChildProfilesFromDb, reconcileProfiles } from '../cloudProfileService';

function resetHydrationState(): void {
  storedProfiles.splice(0, storedProfiles.length);
  profileListMock.mockReset();
  ftueCompletionSetMock.mockReset();
  browserStorage.removeItem(FTUE_STORAGE_KEYS.currentProfileId);
  browserStorage.removeItem(FTUE_STORAGE_KEYS.completed);
  browserStorage.removeItem(FTUE_STORAGE_KEYS.state);
  browserStorage.removeItem(FTUE_STORAGE_KEYS.ftueProfileCreated);
  browserStorage.removeItem('pequemente_cached_profile');
}

function seedLocalProfiles(): void {
  storedProfiles.splice(0, storedProfiles.length,
    { id: 'local_1', name: 'Ava', avatar: '🦁', createdAt: '2026-01-01T00:00:00.000Z', deviceId: 'device-test', synced: false, age: 6 },
    { id: 'local_2', name: 'Ben', avatar: '🐼', createdAt: '2026-01-01T00:00:00.000Z', deviceId: 'device-test', synced: false, age: 7 },
    { id: 'local_3', name: 'Cara', avatar: '🐰', createdAt: '2026-01-01T00:00:00.000Z', deviceId: 'device-test', synced: false, age: 8 },
  );
}

function mockDbProfiles(): void {
  profileListMock.mockResolvedValue({
    data: [
      { id: '101', name: 'Ava', avatar: '🦁', created_at: '2026-02-01T00:00:00.000Z', age: 6 },
      { id: '102', name: 'Ben', avatar: '🐼', created_at: '2026-02-01T00:00:00.000Z', age: 7 },
      { id: '103', name: 'Cara', avatar: '🐰', created_at: '2026-02-01T00:00:00.000Z', age: 8 },
    ],
    error: null,
    status: 200,
  });
}

describe('cloudProfileService hydration reconciliation', () => {
  beforeEach(resetHydrationState);

  it('collapses local temp profiles with matching DB profiles into one canonical set', async () => {
    seedLocalProfiles();
    mockDbProfiles();

    const result = await hydrateChildProfilesFromDb();

    expect(result.count).toBe(3);
    expect(storedProfiles).toHaveLength(3);
    expect(new Set(storedProfiles.map((profile) => String(profile.id))).size).toBe(3);
    expect(storedProfiles.map((profile) => profile.serverId)).toEqual(['101', '102', '103']);
  });
});

describe('cloudProfileService hydration stability', () => {
  beforeEach(resetHydrationState);

  it('stays idempotent across repeated hydrations', async () => {
    seedLocalProfiles();
    mockDbProfiles();

    for (let index = 0; index < 5; index += 1) {
      const result = await hydrateChildProfilesFromDb();
      expect(result.count).toBe(3);
      expect(storedProfiles).toHaveLength(3);
      expect(new Set(storedProfiles.map((profile) => String(profile.id))).size).toBe(3);
    }
  });
});

describe('cloudProfileService profile selection reconciliation', () => {
  beforeEach(resetHydrationState);

  it('preserves the current selected profile by rewriting temp ids to canonical server ids', async () => {
    seedLocalProfiles();
    browserStorage.setItem(FTUE_STORAGE_KEYS.currentProfileId, 'local_2');
    mockDbProfiles();

    await hydrateChildProfilesFromDb();

    expect(browserStorage.getItem(FTUE_STORAGE_KEYS.currentProfileId)).toBe('102');
  });
});

describe('cloudProfileService duplicate detection', () => {
  it('warns when duplicate canonical profiles make it into reconciliation input', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => void 0);

    const reconciled = reconcileProfiles(
      [
        { id: 'local_1', name: 'Ava', avatar: '🦁', createdAt: '2026-01-01T00:00:00.000Z', deviceId: 'device-test', synced: false, age: 6 },
      ],
      [
        { id: '101', name: 'Ava', avatar: '🦁', created_at: '2026-02-01T00:00:00.000Z', age: 6 },
        { id: '101', name: 'Ava', avatar: '🦁', created_at: '2026-02-02T00:00:00.000Z', age: 6 },
      ],
    );

    expect(reconciled).toHaveLength(1);
    expect(errorSpy).toHaveBeenCalledWith(
      '[CRITICAL] Duplicate profiles detected after hydration',
      expect.objectContaining({ canonicalKey: 'server:101' }),
    );

    errorSpy.mockRestore();
  });
});
