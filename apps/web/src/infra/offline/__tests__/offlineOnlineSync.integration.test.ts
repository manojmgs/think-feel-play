/**
 * Integration tests — Offline → Online sync flow.
 *
 * Validates the end-to-end sequence:
 * 1. Action is enqueued while device is offline
 * 2. Action survives in the queue
 * 3. When connectivity is restored, SyncEngine drains the queue
 * 4. Handler is called with correct auth context
 * 5. PendingCount reaches 0 after successful sync
 * 6. New action types (GAME_SESSION_COMPLETE, LOGIN_TRACK, etc.) flow through correctly
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { SyncEngineAdapter } from '../SyncEngineAdapter';
import type { SyncActionHandler } from '../SyncEngineAdapter';
import type { ConnectivityStatus, ConnectivityListener, IConnectivityPort } from '@pequemente/shared/ports/IConnectivityPort';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';
import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';

// ── Fakes (same as SyncEngineAdapter tests but with extra mutability) ──

class FakeConnectivity implements IConnectivityPort {
  status: ConnectivityStatus = { online: false, apiAvailable: false, firestoreAvailable: false };
  private listeners = new Set<ConnectivityListener>();

  isOnline() { return this.status.online; }
  async isApiAvailable() { return this.status.apiAvailable; }
  async isFirestoreAvailable() { return this.status.firestoreAvailable; }
  getStatus() { return { ...this.status }; }
  async refresh() { return this.getStatus(); }
  destroy() { this.listeners.clear(); }

  onStatusChange(listener: ConnectivityListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  goOnline() {
    this.status = { online: true, apiAvailable: true, firestoreAvailable: true };
    this.listeners.forEach(l => l(this.status));
  }
}

class FakeQueue implements IPendingActionsQueue {
  private actions: PendingAction[] = [];
  async enqueue(a: PendingAction) { this.actions.push(a); }
  async dequeue() { return this.actions.shift() ?? null; }
  async peek() { return this.actions[0] ?? null; }
  async getAll() { return [...this.actions]; }
  async count() { return this.actions.length; }
  async remove(id: string) { this.actions = this.actions.filter(a => a.id !== id); }
  async update(a: PendingAction) {
    const i = this.actions.findIndex(x => x.id === a.id);
    if (i >= 0) this.actions[i] = a;
  }
  async clear() { this.actions = []; }
  async migrateUid() { return 0; }
  isAvailable() { return true; }
}

class FakeProfileStore implements IOfflineProfileStore {
  private map = new Map<string, OfflineProfile>();
  async getAll() { return [...this.map.values()]; }
  async getById(uid: string) { return this.map.get(uid) ?? null; }
  async upsert(p: OfflineProfile) { this.map.set(p.uid, p); }
  async delete(uid: string) { this.map.delete(uid); }
  async clear() { this.map.clear(); }
  isAvailable() { return true; }
}

// ── Tests ──

describe('Offline → Online sync integration', () => {
  let connectivity: FakeConnectivity;
  let queue: FakeQueue;
  let handler: SyncActionHandler;
  let engine: SyncEngineAdapter;

  beforeEach(() => {
    connectivity = new FakeConnectivity();
    queue = new FakeQueue();
    const profileStore = new FakeProfileStore();
    handler = { handle: vi.fn().mockResolvedValue(true) };
    engine = new SyncEngineAdapter(connectivity, queue, profileStore, handler);
  });

  afterEach(() => {
    engine.destroy();
  });

  it('actions queued offline survive in the queue', async () => {
    await queue.enqueue({
      id: 'offline-action-1',
      type: 'CREATE_PROFILE',
      payload: { uid: 'u01' },
      createdAt: Date.now() - 10_000,
      retryCount: 0,
    });

    // Device is still offline — syncNow should not drain
    await engine.syncNow();

    expect(handler.handle).not.toHaveBeenCalled();
    expect(await queue.count()).toBe(1);
  });

  it('drains queue automatically when connectivity is restored', async () => {
    await queue.enqueue({
      id: 'deferred-action',
      type: 'UPDATE_PROFILE',
      payload: { uid: 'u02', name: 'Maria' },
      createdAt: Date.now() - 10_000,
      retryCount: 0,
    });

    engine.start();

    // Simulate coming online — triggers immediate syncNow
    connectivity.goOnline();

    // Wait for async syncNow to complete
    await new Promise<void>(resolve => setTimeout(resolve, 50));

    expect(handler.handle).toHaveBeenCalledTimes(1);
    expect(await queue.count()).toBe(0);
  });

  it('pending count reaches 0 after successful drain', async () => {
    await queue.enqueue({ id: 'p1', type: 'GAME_SESSION_COMPLETE', payload: { sessionId: 's1' }, createdAt: Date.now() - 1000, retryCount: 0 });
    await queue.enqueue({ id: 'p2', type: 'PROGRESS_UPDATE', payload: { uid: 'u1' }, createdAt: Date.now() - 1000, retryCount: 0 });

    connectivity.goOnline();
    await engine.syncNow();

    expect(await queue.count()).toBe(0);
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().status).toBe('idle');
  });

  it('processes GAME_SESSION_COMPLETE actions', async () => {
    const sessionAction: PendingAction = {
      id: 'session-uuid-001',
      type: 'GAME_SESSION_COMPLETE',
      payload: { sessionId: 'game-001', moduleId: 'think-feel', score: 85 },
      createdAt: Date.now() - 2000,
      retryCount: 0,
    };
    await queue.enqueue(sessionAction);

    connectivity.goOnline();
    await engine.syncNow();

    expect(handler.handle).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'GAME_SESSION_COMPLETE', id: 'session-uuid-001' }),
      expect.objectContaining({ apiAvailable: true }),
    );
  });

  it('processes LOGIN_TRACK actions', async () => {
    await queue.enqueue({
      id: 'login-track-001',
      type: 'LOGIN_TRACK',
      payload: { uid: 'u001', timestamp: new Date().toISOString() },
      createdAt: Date.now() - 500,
      retryCount: 0,
    });

    connectivity.goOnline();
    await engine.syncNow();

    expect(handler.handle).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'LOGIN_TRACK' }),
      expect.any(Object),
    );
    expect(await queue.count()).toBe(0);
  });

  it('processes SUBSCRIPTION_UPDATE actions', async () => {
    await queue.enqueue({
      id: 'sub-update-001',
      type: 'SUBSCRIPTION_UPDATE',
      payload: { userId: 'u001', status: 'active', tier: 'premium_player' },
      createdAt: Date.now() - 500,
      retryCount: 0,
    });

    connectivity.goOnline();
    await engine.syncNow();

    expect(handler.handle).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'SUBSCRIPTION_UPDATE' }),
      expect.any(Object),
    );
  });

  it('retains failed actions in queue for next sync cycle', async () => {
    (handler.handle as ReturnType<typeof vi.fn>).mockResolvedValue(false);

    await queue.enqueue({
      id: 'fail-action',
      type: 'PARENT_PIN_UPDATE',
      payload: { uid: 'u001', pin: '1234' },
      createdAt: Date.now() - 10_000,
      retryCount: 0,
    });

    connectivity.goOnline();
    await engine.syncNow();

    // Failed but retryCount bumped — still in queue
    expect(await queue.count()).toBe(1);
    const actions = await queue.getAll();
    expect(actions[0].retryCount).toBe(1);
  });

  it('state transitions from idle → syncing → idle on successful drain', async () => {
    const stateHistory: string[] = [];
    engine.onStateChange((s) => stateHistory.push(s.status));

    await queue.enqueue({
      id: 'state-test',
      type: 'FTUE_COMPLETE',
      payload: { uid: 'u001' },
      createdAt: Date.now() - 1000,
      retryCount: 0,
    });

    connectivity.goOnline();
    await engine.syncNow();

    expect(stateHistory).toContain('syncing');
    expect(stateHistory[stateHistory.length - 1]).toBe('idle');
  });

  it('multiple action types in one queue drain in FIFO order', async () => {
    const types: PendingAction['type'][] = [
      'CREATE_PROFILE',
      'FTUE_COMPLETE',
      'GAME_SESSION_COMPLETE',
      'LOGIN_TRACK',
    ];

    for (const type of types) {
      await queue.enqueue({
        id: `action-${type}`,
        type,
        payload: {},
        createdAt: Date.now() - 5000 + types.indexOf(type),
        retryCount: 0,
      });
    }

    connectivity.goOnline();
    await engine.syncNow();

    expect(handler.handle).toHaveBeenCalledTimes(4);
    const calledTypes = (handler.handle as ReturnType<typeof vi.fn>).mock.calls.map(
      (c: unknown[]) => (c[0] as PendingAction).type,
    );
    // Should be called in the order they were enqueued (FIFO by createdAt)
    expect(calledTypes).toEqual(types);
  });
});

