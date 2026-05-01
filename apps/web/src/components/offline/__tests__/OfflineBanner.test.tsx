/**
 * Unit tests for OfflineBanner component.
 */

import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import type { IConnectivityPort, ConnectivityStatus, ConnectivityListener } from '@pequemente/shared/ports/IConnectivityPort';
import type { ISyncEngine, SyncEngineState } from '@pequemente/shared/ports/ISyncEngine';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';

// ── Fakes ──

class FakeConnectivity implements IConnectivityPort {
  private _status: ConnectivityStatus;
  private listeners = new Set<ConnectivityListener>();
  constructor(online = true) {
    this._status = { online, apiAvailable: online, firestoreAvailable: online };
  }
  isOnline() { return this._status.online; }
  async isApiAvailable() { return this._status.apiAvailable; }
  async isFirestoreAvailable() { return this._status.firestoreAvailable; }
  getStatus() { return { ...this._status }; }
  async refresh() { return this.getStatus(); }
  destroy() { this.listeners.clear(); }
  onStatusChange(listener: ConnectivityListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  simulateChange(status: Partial<ConnectivityStatus>) {
    this._status = { ...this._status, ...status };
    this.listeners.forEach(l => l(this._status));
  }
}

class FakeSyncEngine implements ISyncEngine {
  private _state: SyncEngineState = { status: 'idle', pendingCount: 0, lastSyncAt: null, lastError: null };
  private listeners = new Set<(state: SyncEngineState) => void>();
  start() {} stop() {} destroy() { this.listeners.clear(); }
  async syncNow() {}
  getState() { return { ...this._state }; }
  onStateChange(listener: (state: SyncEngineState) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  simulateState(state: Partial<SyncEngineState>) {
    this._state = { ...this._state, ...state };
    this.listeners.forEach(l => l(this._state));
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
  async update(a: PendingAction) { const i = this.actions.findIndex(x => x.id === a.id); if (i >= 0) this.actions[i] = a; }
  async clear() { this.actions = []; }
  async migrateUid() { return 0; }
  isAvailable() { return true; }
}

// ── Mock DI hook ──

let mockConn: IConnectivityPort | null = null;
let mockEngine: ISyncEngine | null = null;
let mockQueue: IPendingActionsQueue | null = null;

vi.mock('@/hooks/useService', () => ({
  useOptionalService: vi.fn((token: symbol) => {
    const str = token.toString();
    if (str.includes('IConnectivityPort')) return mockConn;
    if (str.includes('ISyncEngine')) return mockEngine;
    if (str.includes('IPendingActionsQueue')) return mockQueue;
    return null;
  }),
  useService: vi.fn(),
  ServiceContext: React.createContext(null),
}));

const { OfflineBanner } = await import('../OfflineBanner');

describe('OfflineBanner', () => {
  let connectivity: FakeConnectivity;
  let syncEngine: FakeSyncEngine;
  let queue: FakeQueue;

  beforeEach(() => {
    vi.useFakeTimers();
    connectivity = new FakeConnectivity(true);
    syncEngine = new FakeSyncEngine();
    queue = new FakeQueue();
    mockConn = connectivity;
    mockEngine = syncEngine;
    mockQueue = queue;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('renders nothing when online and no pending actions', () => {
    const { container } = render(<OfflineBanner />);
    expect(container.firstChild).toBeNull();
  });

  it('shows offline banner when connectivity goes offline', async () => {
    // Flush effects (including initial refresh() microtask) before simulating offline
    await act(async () => { render(<OfflineBanner />); });
    await act(async () => {
      connectivity.simulateChange({ online: false, apiAvailable: false, firestoreAvailable: false });
    });
    expect(screen.getByText(/You're offline/i)).toBeDefined();
  });

  it('shows pending count in offline banner', async () => {
    syncEngine.simulateState({ pendingCount: 3 });
    await act(async () => { render(<OfflineBanner />); });
    await act(async () => {
      connectivity.simulateChange({ online: false, apiAvailable: false, firestoreAvailable: false });
    });
    // The offline banner uses the syncState.pendingCount (3), displayed as "3 actions will sync…"
    // Use container query to avoid text-node splitting issues
    const banner = screen.getByRole('status');
    expect(banner.textContent).toMatch(/3/);
    expect(banner.textContent).toMatch(/sync/i);
  });

  it('shows syncing toast when sync engine enters syncing state while online', async () => {
    render(<OfflineBanner />);
    await act(async () => {
      syncEngine.simulateState({ status: 'syncing', pendingCount: 1 });
    });
    expect(screen.getByText(/syncing/i)).toBeDefined();
  });

  it('hides syncing toast after 3 seconds', async () => {
    render(<OfflineBanner />);
    await act(async () => {
      syncEngine.simulateState({ status: 'syncing', pendingCount: 1 });
    });
    await act(async () => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.queryByText(/syncing/i)).toBeNull();
  });

  it('shows pending badge when online with pending actions', async () => {
    render(<OfflineBanner />);
    await act(async () => {
      syncEngine.simulateState({ pendingCount: 5 });
    });
    expect(screen.getByText(/5 pending/i)).toBeDefined();
  });

  it('returns null when back to idle with 0 pending', async () => {
    render(<OfflineBanner />);
    await act(async () => {
      syncEngine.simulateState({ pendingCount: 2 });
    });
    await act(async () => {
      syncEngine.simulateState({ pendingCount: 0, status: 'idle' });
    });
    expect(screen.queryByText(/pending/i)).toBeNull();
  });
});

