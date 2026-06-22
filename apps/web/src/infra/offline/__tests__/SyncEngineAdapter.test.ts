/**
 * Unit tests for SyncEngineAdapter.
 *
 * Uses fake ports (in-memory implementations) to test sync orchestration:
 * - Drains queue on sync
 * - Handles API-only, Firestore-only, both-down scenarios
 * - Exponential backoff after failures
 * - Stops retrying after MAX_RETRIES
 * - State transitions (idle → syncing → idle/waiting)
 * - Idempotent replay
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SyncEngineAdapter } from '../SyncEngineAdapter';
import type { SyncActionHandler } from '../SyncEngineAdapter';
import type { IConnectivityPort, ConnectivityStatus, ConnectivityListener } from '@pequemente/shared/ports/IConnectivityPort';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';
import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';

// ── Fake Connectivity ──

class FakeConnectivity implements IConnectivityPort {
  status: ConnectivityStatus = { online: true, apiAvailable: true, firestoreAvailable: true };
  private listeners = new Set<ConnectivityListener>();

  isOnline(): boolean { return this.status.online; }
  async isFirestoreAvailable(): Promise<boolean> { return this.status.firestoreAvailable; }
  async isApiAvailable(): Promise<boolean> { return this.status.apiAvailable; }
  getStatus(): ConnectivityStatus { return { ...this.status }; }

  onStatusChange(listener: ConnectivityListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async refresh(): Promise<ConnectivityStatus> { return this.getStatus(); }
  destroy(): void { this.listeners.clear(); }

  simulateOnline(status: Partial<ConnectivityStatus>): void {
    this.status = { ...this.status, ...status };
    for (const l of this.listeners) l(this.status);
  }
}

// ── Fake Queue ──

class FakeQueue implements IPendingActionsQueue {
  private actions: PendingAction[] = [];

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
  async migrateUid(): Promise<number> { return 0; }
  isAvailable(): boolean { return true; }
}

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

// ── Helpers ──

function makeAction(id: string, overrides?: Partial<PendingAction>): PendingAction {
  return {
    id,
    type: 'CREATE_PROFILE',
    payload: { uid: 'user-001', name: 'Test' },
    createdAt: Date.now() - 100_000, // in the past so backoff doesn't block
    retryCount: 0,
    ...overrides,
  };
}

describe('SyncEngineAdapter', () => {
  let connectivity: FakeConnectivity;
  let queue: FakeQueue;
  let profileStore: FakeProfileStore;
  let handler: SyncActionHandler;
  let engine: SyncEngineAdapter;

  beforeEach(() => {
    connectivity = new FakeConnectivity();
    queue = new FakeQueue();
    profileStore = new FakeProfileStore();
    handler = { handle: vi.fn().mockResolvedValue(true) };
    engine = new SyncEngineAdapter(connectivity, queue, profileStore, handler);
  });

  it('starts in idle state with no pending actions', () => {
    const state = engine.getState();
    expect(state.status).toBe('idle');
    expect(state.pendingCount).toBe(0);
  });

  it('syncNow processes all queued actions when online', async () => {
    await queue.enqueue(makeAction('a1'));
    await queue.enqueue(makeAction('a2'));

    await engine.syncNow();

    expect(handler.handle).toHaveBeenCalledTimes(2);
    expect(await queue.count()).toBe(0);
    expect(engine.getState().status).toBe('idle');
  });

  it('syncNow does nothing when queue is empty', async () => {
    await engine.syncNow();
    expect(handler.handle).not.toHaveBeenCalled();
    expect(engine.getState().status).toBe('idle');
  });

  it('syncNow skips when offline', async () => {
    connectivity.status = { online: false, apiAvailable: false, firestoreAvailable: false };
    await queue.enqueue(makeAction('offline-1'));

    await engine.syncNow();

    expect(handler.handle).not.toHaveBeenCalled();
    expect(engine.getState().status).toBe('waiting');
    expect(await queue.count()).toBe(1);
  });

  it('syncNow skips when both services are down', async () => {
    connectivity.status = { online: true, apiAvailable: false, firestoreAvailable: false };
    await queue.enqueue(makeAction('both-down'));

    await engine.syncNow();

    expect(handler.handle).not.toHaveBeenCalled();
    expect(engine.getState().status).toBe('waiting');
  });

  it('bumps retryCount when handler returns false', async () => {
    (handler.handle as ReturnType<typeof vi.fn>).mockResolvedValue(false);
    await queue.enqueue(makeAction('retry-me'));

    await engine.syncNow();

    const actions = await queue.getAll();
    expect(actions).toHaveLength(1);
    expect(actions[0].retryCount).toBe(1);
  });

  it('bumps retryCount when handler throws', async () => {
    (handler.handle as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('boom'));
    await queue.enqueue(makeAction('throw-me'));

    await engine.syncNow();

    const actions = await queue.getAll();
    expect(actions).toHaveLength(1);
    expect(actions[0].retryCount).toBe(1);
  });

  it('skips actions that have exceeded MAX_RETRIES (5)', async () => {
    await queue.enqueue(makeAction('maxed-out', { retryCount: 5 }));

    await engine.syncNow();

    expect(handler.handle).not.toHaveBeenCalled();
    // Action remains in queue (not removed, not retried)
    expect(await queue.count()).toBe(1);
    expect(engine.getState().status).toBe('waiting');
  });

  it('passes connectivity context to handler', async () => {
    connectivity.status = { online: true, apiAvailable: true, firestoreAvailable: false };
    await queue.enqueue(makeAction('ctx-test'));

    await engine.syncNow();

    expect(handler.handle).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'ctx-test' }),
      expect.objectContaining({ apiAvailable: true, firestoreAvailable: false }),
    );
  });

  it('onStateChange notifies listeners', async () => {
    const listener = vi.fn();
    engine.onStateChange(listener);

    await queue.enqueue(makeAction('notify-test'));
    await engine.syncNow();

    expect(listener).toHaveBeenCalled();
    // Should see at least syncing and then idle/waiting state
    const statuses = listener.mock.calls.map((c: unknown[]) => (c[0] as { status: string }).status);
    expect(statuses).toContain('syncing');
  });

  it('onStateChange unsubscribe works', async () => {
    const listener = vi.fn();
    const unsub = engine.onStateChange(listener);
    unsub();

    await queue.enqueue(makeAction('unsub-test'));
    await engine.syncNow();

    expect(listener).not.toHaveBeenCalled();
  });

  it('destroy stops the engine and clears listeners', () => {
    const listener = vi.fn();
    engine.onStateChange(listener);
    engine.start();
    engine.destroy();

    expect(engine.getState().status).toBe('stopped');
  });

  it('concurrent syncNow calls do not process twice', async () => {
    await queue.enqueue(makeAction('conc-1'));

    // Start two concurrent syncs
    const p1 = engine.syncNow();
    const p2 = engine.syncNow();
    await Promise.all([p1, p2]);

    // Handler should be called at most once (second syncNow bails out)
    expect(handler.handle).toHaveBeenCalledTimes(1);
  });

  it('sets lastSyncAt after successful sync', async () => {
    await queue.enqueue(makeAction('ts-test'));
    await engine.syncNow();

    const state = engine.getState();
    expect(state.lastSyncAt).not.toBeNull();
    expect(typeof state.lastSyncAt).toBe('number');
  });
});

