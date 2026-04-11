/**
 * Unit tests for demo→real user migration.
 *
 * Validates that:
 * - Demo profile is re-keyed to real UID in IndexedDB
 * - Pending actions are re-keyed to real UID
 * - A MIGRATE_DEMO action is enqueued for server reconciliation
 * - localStorage references are updated
 * - Idempotent: running twice doesn't cause errors
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { migrateDemoToReal } from '../demoMigration';
import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';

// ── Fake Profile Store ──

class FakeProfileStore implements IOfflineProfileStore {
  private profiles = new Map<string, OfflineProfile>();

  async getAll(): Promise<OfflineProfile[]> { return Array.from(this.profiles.values()); }
  async getById(uid: string): Promise<OfflineProfile | null> { return this.profiles.get(uid) ?? null; }
  async upsert(profile: OfflineProfile): Promise<void> { this.profiles.set(profile.uid, profile); }
  async delete(uid: string): Promise<void> { this.profiles.delete(uid); }
  async clear(): Promise<void> { this.profiles.clear(); }
  isAvailable(): boolean { return true; }
}

// ── Fake Queue ──

class FakeQueue implements IPendingActionsQueue {
  actions: PendingAction[] = [];

  async enqueue(action: PendingAction): Promise<void> { this.actions.push(action); }
  async dequeue(): Promise<PendingAction | null> { return this.actions.shift() ?? null; }
  async peek(): Promise<PendingAction | null> { return this.actions[0] ?? null; }
  async getAll(): Promise<PendingAction[]> { return [...this.actions]; }
  async count(): Promise<number> { return this.actions.length; }
  async remove(id: string): Promise<void> { this.actions = this.actions.filter(a => a.id !== id); }
  async update(action: PendingAction): Promise<void> {
    const idx = this.actions.findIndex(a => a.id === action.id);
    if (idx >= 0) this.actions[idx] = action;
  }
  async clear(): Promise<void> { this.actions = []; }
  async migrateUid(oldUid: string, newUid: string): Promise<number> {
    let count = 0;
    for (let i = 0; i < this.actions.length; i++) {
      const a = this.actions[i];
      if (a.originUid === oldUid || (a.payload as Record<string, unknown>).uid === oldUid) {
        this.actions[i] = {
          ...a,
          originUid: newUid,
          payload: { ...a.payload, uid: newUid, previousUid: oldUid },
        };
        count++;
      }
    }
    return count;
  }
  isAvailable(): boolean { return true; }
}

// ── Helpers ──

function makeProfile(uid: string): OfflineProfile {
  return {
    uid,
    profile: { name: 'Demo Kid', avatar: '🧒', age: 6, language: 'en', role: 'kid' },
    parentEmail: null,
    consent: false,
    ftueCompleted: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

describe('migrateDemoToReal', () => {
  let profileStore: FakeProfileStore;
  let queue: FakeQueue;

  beforeEach(() => {
    profileStore = new FakeProfileStore();
    queue = new FakeQueue();
  });

  it('migrates a demo profile to real UID', async () => {
    await profileStore.upsert(makeProfile('demo_kid_123'));

    const result = await migrateDemoToReal('demo_kid_123', 'real_uid_456', profileStore, queue);

    expect(result.success).toBe(true);
    expect(result.migratedProfile).toBe(true);

    // Old profile should be gone
    expect(await profileStore.getById('demo_kid_123')).toBeNull();
    // New profile should exist
    const newProfile = await profileStore.getById('real_uid_456');
    expect(newProfile).not.toBeNull();
    expect(newProfile!.uid).toBe('real_uid_456');
    expect(newProfile!.profile.name).toBe('Demo Kid');
  });

  it('migrates pending actions from demo to real UID', async () => {
    await profileStore.upsert(makeProfile('demo_kid_123'));
    queue.actions = [
      {
        id: 'act-1',
        type: 'CREATE_PROFILE',
        payload: { uid: 'demo_kid_123', name: 'Demo' },
        createdAt: Date.now(),
        retryCount: 0,
        originUid: 'demo_kid_123',
      },
    ];

    const result = await migrateDemoToReal('demo_kid_123', 'real_uid_456', profileStore, queue);

    expect(result.migratedActionsCount).toBe(1);
  });

  it('enqueues a MIGRATE_DEMO action for server', async () => {
    await profileStore.upsert(makeProfile('demo_kid_123'));

    await migrateDemoToReal('demo_kid_123', 'real_uid_456', profileStore, queue);

    const migrateActions = queue.actions.filter(a => a.type === 'MIGRATE_DEMO');
    expect(migrateActions).toHaveLength(1);
    expect((migrateActions[0].payload as Record<string, unknown>).previousUid).toBe('demo_kid_123');
    expect((migrateActions[0].payload as Record<string, unknown>).uid).toBe('real_uid_456');
  });

  it('succeeds even if no demo profile exists (idempotent)', async () => {
    const result = await migrateDemoToReal('nonexistent', 'real_uid', profileStore, queue);

    expect(result.success).toBe(true);
    expect(result.migratedProfile).toBe(false);
    expect(result.migratedActionsCount).toBe(0);
  });

  it('updates localStorage current profile id', async () => {
    localStorage.setItem('pequemente_current_profile_id', 'demo_kid_123');
    await profileStore.upsert(makeProfile('demo_kid_123'));

    await migrateDemoToReal('demo_kid_123', 'real_uid_456', profileStore, queue);

    expect(localStorage.getItem('pequemente_current_profile_id')).toBe('real_uid_456');
  });

  it('does not touch localStorage if current profile id is different', async () => {
    localStorage.setItem('pequemente_current_profile_id', 'other_user');
    await profileStore.upsert(makeProfile('demo_kid_123'));

    await migrateDemoToReal('demo_kid_123', 'real_uid_456', profileStore, queue);

    expect(localStorage.getItem('pequemente_current_profile_id')).toBe('other_user');
  });

  it('running migration twice is safe (idempotent)', async () => {
    await profileStore.upsert(makeProfile('demo_kid_123'));

    const result1 = await migrateDemoToReal('demo_kid_123', 'real_uid_456', profileStore, queue);
    expect(result1.success).toBe(true);
    expect(result1.migratedProfile).toBe(true);

    const result2 = await migrateDemoToReal('demo_kid_123', 'real_uid_456', profileStore, queue);
    expect(result2.success).toBe(true);
    expect(result2.migratedProfile).toBe(false); // Already migrated
  });
});

