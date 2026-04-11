/**
 * Unit tests for IndexedDbProfileStoreAdapter.
 *
 * Uses fake-indexeddb (provided by jsdom environment in vitest)
 * to simulate IndexedDB operations.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { IndexedDbProfileStoreAdapter } from '../IndexedDbProfileStoreAdapter';
import type { OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';

// jsdom + fake-indexeddb setup is handled by vitest.setup.ts
// We delete the database before each test to ensure isolation.

function makeProfile(uid: string, overrides?: Partial<OfflineProfile>): OfflineProfile {
  return {
    uid,
    profile: {
      name: 'Test Child',
      avatar: '🦁',
      age: 6,
      language: 'en',
      role: 'kid',
    },
    parentEmail: null,
    consent: false,
    ftueCompleted: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

describe('IndexedDbProfileStoreAdapter', () => {
  let store: IndexedDbProfileStoreAdapter;

  beforeEach(async () => {
    store = new IndexedDbProfileStoreAdapter();
    // Clear all data to ensure test isolation
    await store.clear();
  });

  it('isAvailable returns true in jsdom with fake-indexeddb', () => {
    expect(store.isAvailable()).toBe(true);
  });

  it('getAll returns empty array when no profiles exist', async () => {
    const profiles = await store.getAll();
    expect(profiles).toEqual([]);
  });

  it('upsert + getById stores and retrieves a profile', async () => {
    const profile = makeProfile('user-001');
    await store.upsert(profile);

    const retrieved = await store.getById('user-001');
    expect(retrieved).not.toBeNull();
    expect(retrieved!.uid).toBe('user-001');
    expect(retrieved!.profile.name).toBe('Test Child');
  });

  it('upsert overwrites existing profile with same uid', async () => {
    const profile = makeProfile('user-002');
    await store.upsert(profile);

    const updated = makeProfile('user-002', {
      profile: { name: 'Updated Child', avatar: '🐻', age: 8, language: 'hi', role: 'kid' },
    });
    await store.upsert(updated);

    const retrieved = await store.getById('user-002');
    expect(retrieved!.profile.name).toBe('Updated Child');
    expect(retrieved!.profile.avatar).toBe('🐻');
  });

  it('getAll returns all stored profiles', async () => {
    await store.upsert(makeProfile('a'));
    await store.upsert(makeProfile('b'));
    await store.upsert(makeProfile('c'));

    const all = await store.getAll();
    expect(all).toHaveLength(3);
    const uids = all.map((p) => p.uid).sort();
    expect(uids).toEqual(['a', 'b', 'c']);
  });

  it('delete removes a profile by uid', async () => {
    await store.upsert(makeProfile('del-me'));
    await store.delete('del-me');

    const retrieved = await store.getById('del-me');
    expect(retrieved).toBeNull();
  });

  it('delete is a no-op for non-existent uid', async () => {
    // Should not throw
    await store.delete('does-not-exist');
    const all = await store.getAll();
    expect(all).toEqual([]);
  });

  it('clear removes all profiles', async () => {
    await store.upsert(makeProfile('x'));
    await store.upsert(makeProfile('y'));
    await store.clear();

    const all = await store.getAll();
    expect(all).toEqual([]);
  });

  it('getById returns null for non-existent uid', async () => {
    const result = await store.getById('ghost');
    expect(result).toBeNull();
  });

  it('stores all OfflineProfile fields correctly', async () => {
    const profile = makeProfile('full', {
      parentEmail: 'parent@example.com',
      consent: true,
      ftueCompleted: true,
    });
    await store.upsert(profile);

    const retrieved = await store.getById('full');
    expect(retrieved!.parentEmail).toBe('parent@example.com');
    expect(retrieved!.consent).toBe(true);
    expect(retrieved!.ftueCompleted).toBe(true);
    expect(retrieved!.profile.role).toBe('kid');
    expect(retrieved!.profile.language).toBe('en');
  });

  it('handles profile with all role types', async () => {
    const roles: Array<'kid' | 'parent' | 'player'> = ['kid', 'parent', 'player'];
    for (const role of roles) {
      const profile = makeProfile(`role-${role}`, {
        profile: { name: role, avatar: '🎭', age: 10, language: 'es', role },
      });
      await store.upsert(profile);
      const retrieved = await store.getById(`role-${role}`);
      expect(retrieved!.profile.role).toBe(role);
    }
  });

  it('survives JSON round-trip (serialization safety)', async () => {
    const profile = makeProfile('json-safe', {
      parentEmail: 'test@test.com',
      consent: true,
      ftueCompleted: false,
    });

    // Simulate JSON round-trip (what happens when data crosses IDB boundary)
    const serialized = JSON.parse(JSON.stringify(profile)) as OfflineProfile;
    await store.upsert(serialized);
    const retrieved = await store.getById('json-safe');
    expect(retrieved).toEqual(serialized);
  });
});

