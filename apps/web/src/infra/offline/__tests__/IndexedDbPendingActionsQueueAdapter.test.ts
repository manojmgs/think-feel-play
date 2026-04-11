/**
 * Unit tests for IndexedDbPendingActionsQueueAdapter.
 *
 * Validates FIFO ordering, dequeue, count, clear, update,
 * remove, and demo→real UID migration.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { IndexedDbPendingActionsQueueAdapter } from '../IndexedDbPendingActionsQueueAdapter';
import type { PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';

function makeAction(
  id: string,
  type: PendingAction['type'] = 'CREATE_PROFILE',
  overrides?: Partial<PendingAction>,
): PendingAction {
  return {
    id,
    type,
    payload: { uid: 'user-001', name: 'Test' },
    createdAt: Date.now(),
    retryCount: 0,
    ...overrides,
  };
}

describe('IndexedDbPendingActionsQueueAdapter', () => {
  let queue: IndexedDbPendingActionsQueueAdapter;

  beforeEach(async () => {
    queue = new IndexedDbPendingActionsQueueAdapter();
    // Clear all data to ensure test isolation
    await queue.clear();
  });

  it('isAvailable returns true in jsdom', () => {
    expect(queue.isAvailable()).toBe(true);
  });

  it('starts with count 0', async () => {
    expect(await queue.count()).toBe(0);
  });

  it('enqueue + count increments', async () => {
    await queue.enqueue(makeAction('a1'));
    expect(await queue.count()).toBe(1);

    await queue.enqueue(makeAction('a2'));
    expect(await queue.count()).toBe(2);
  });

  it('getAll returns actions in FIFO order (by createdAt)', async () => {
    await queue.enqueue(makeAction('first', 'CREATE_PROFILE', { createdAt: 1000 }));
    await queue.enqueue(makeAction('second', 'SET_PARENT_EMAIL', { createdAt: 2000 }));
    await queue.enqueue(makeAction('third', 'FTUE_COMPLETE', { createdAt: 3000 }));

    const all = await queue.getAll();
    expect(all).toHaveLength(3);
    expect(all[0].id).toBe('first');
    expect(all[1].id).toBe('second');
    expect(all[2].id).toBe('third');
  });

  it('peek returns the oldest action without removing it', async () => {
    await queue.enqueue(makeAction('peek-1', 'CREATE_PROFILE', { createdAt: 100 }));
    await queue.enqueue(makeAction('peek-2', 'UPDATE_PROFILE', { createdAt: 200 }));

    const peeked = await queue.peek();
    expect(peeked).not.toBeNull();
    expect(peeked!.id).toBe('peek-1');

    // Count should still be 2
    expect(await queue.count()).toBe(2);
  });

  it('peek returns null when queue is empty', async () => {
    const peeked = await queue.peek();
    expect(peeked).toBeNull();
  });

  it('dequeue removes and returns the oldest action', async () => {
    await queue.enqueue(makeAction('dq-1', 'CREATE_PROFILE', { createdAt: 100 }));
    await queue.enqueue(makeAction('dq-2', 'FTUE_COMPLETE', { createdAt: 200 }));

    const dequeued = await queue.dequeue();
    expect(dequeued).not.toBeNull();
    expect(dequeued!.id).toBe('dq-1');
    expect(await queue.count()).toBe(1);

    const dequeued2 = await queue.dequeue();
    expect(dequeued2!.id).toBe('dq-2');
    expect(await queue.count()).toBe(0);
  });

  it('dequeue returns null when queue is empty', async () => {
    const result = await queue.dequeue();
    expect(result).toBeNull();
  });

  it('remove deletes a specific action by id', async () => {
    await queue.enqueue(makeAction('rm-1'));
    await queue.enqueue(makeAction('rm-2'));
    await queue.enqueue(makeAction('rm-3'));

    await queue.remove('rm-2');
    const all = await queue.getAll();
    expect(all).toHaveLength(2);
    expect(all.find((a) => a.id === 'rm-2')).toBeUndefined();
  });

  it('update modifies an existing action in-place', async () => {
    const action = makeAction('upd-1', 'CREATE_PROFILE', { retryCount: 0 });
    await queue.enqueue(action);

    await queue.update({ ...action, retryCount: 3 });
    const all = await queue.getAll();
    expect(all[0].retryCount).toBe(3);
  });

  it('clear removes all actions', async () => {
    await queue.enqueue(makeAction('cl-1'));
    await queue.enqueue(makeAction('cl-2'));
    await queue.clear();

    expect(await queue.count()).toBe(0);
    const all = await queue.getAll();
    expect(all).toEqual([]);
  });

  it('migrateUid re-keys matching actions', async () => {
    await queue.enqueue(
      makeAction('mig-1', 'CREATE_PROFILE', {
        payload: { uid: 'demo_kid_123', name: 'Demo' },
        originUid: 'demo_kid_123',
      }),
    );
    await queue.enqueue(
      makeAction('mig-2', 'FTUE_COMPLETE', {
        payload: { uid: 'demo_kid_123' },
        originUid: 'demo_kid_123',
      }),
    );
    await queue.enqueue(
      makeAction('mig-3', 'UPDATE_PROFILE', {
        payload: { uid: 'other_user' },
        originUid: 'other_user',
      }),
    );

    const migrated = await queue.migrateUid('demo_kid_123', 'real_uid_456');
    expect(migrated).toBe(2);

    const all = await queue.getAll();
    const migratedActions = all.filter((a) => a.originUid === 'real_uid_456');
    expect(migratedActions).toHaveLength(2);

    // Payload should also be updated
    for (const a of migratedActions) {
      expect((a.payload as Record<string, unknown>).uid).toBe('real_uid_456');
      expect((a.payload as Record<string, unknown>).previousUid).toBe('demo_kid_123');
    }

    // Non-matching action should be untouched
    const other = all.find((a) => a.id === 'mig-3');
    expect(other!.originUid).toBe('other_user');
  });

  it('handles all action types', async () => {
    const types: PendingAction['type'][] = [
      'CREATE_PROFILE',
      'SET_PARENT_EMAIL',
      'FTUE_COMPLETE',
      'UPDATE_PROFILE',
      'MIGRATE_DEMO',
    ];

    for (const type of types) {
      await queue.enqueue(makeAction(`type-${type}`, type));
    }

    const all = await queue.getAll();
    expect(all).toHaveLength(5);
    for (const type of types) {
      expect(all.find((a) => a.type === type)).toBeDefined();
    }
  });

  it('preserves action payload through store/retrieve cycle', async () => {
    const payload = {
      uid: 'user-x',
      profile: { name: 'Child', avatar: '🐻', age: 5 },
      parentEmail: 'parent@test.com',
      consent: true,
    };
    await queue.enqueue(makeAction('payload-test', 'CREATE_PROFILE', { payload }));

    const retrieved = await queue.peek();
    expect(retrieved!.payload).toEqual(payload);
  });
});

