/**
 * Unit tests for OfflineSyncBootstrap component.
 *
 * Validates:
 * - Calls syncEngine.start() on mount
 * - Calls syncEngine.stop() on unmount
 * - No-ops gracefully when SyncEngine is not in the DI container
 * - Does not call start() twice on re-render
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import type { ISyncEngine, SyncEngineState } from '@pequemente/shared/ports/ISyncEngine';

// ── Mock useOptionalService so DI singleton cache is bypassed ──

let mockSyncEngine: ISyncEngine | null = null;

vi.mock('@/hooks/useService', () => ({
  useOptionalService: vi.fn(() => mockSyncEngine),
  useService: vi.fn(),
  ServiceContext: React.createContext(null),
}));

// Import AFTER mock is set up
const { OfflineSyncBootstrap } = await import('../OfflineSyncBootstrap');

// ── Fake ──

function makeFakeEngine(): ISyncEngine {
  return {
    start: vi.fn(),
    stop: vi.fn(),
    destroy: vi.fn(),
    syncNow: vi.fn().mockResolvedValue(undefined),
    getState: vi.fn().mockReturnValue({
      status: 'idle', pendingCount: 0, lastSyncAt: null, lastError: null,
    } as SyncEngineState),
    onStateChange: vi.fn().mockReturnValue(() => {}),
  };
}

describe('OfflineSyncBootstrap', () => {
  let engine: ISyncEngine;

  beforeEach(() => {
    engine = makeFakeEngine();
    mockSyncEngine = engine;
  });

  afterEach(() => {
    vi.clearAllMocks();
    mockSyncEngine = null;
  });

  it('renders null (no DOM output)', () => {
    const { container } = render(<OfflineSyncBootstrap />);
    expect(container.firstChild).toBeNull();
  });

  it('calls syncEngine.start() on mount', () => {
    render(<OfflineSyncBootstrap />);
    expect(engine.start).toHaveBeenCalledTimes(1);
  });

  it('calls syncEngine.stop() on unmount', () => {
    const { unmount } = render(<OfflineSyncBootstrap />);
    unmount();
    expect(engine.stop).toHaveBeenCalledTimes(1);
  });

  it('does not crash when SyncEngine is absent from DI', () => {
    mockSyncEngine = null;
    expect(() => render(<OfflineSyncBootstrap />)).not.toThrow();
  });

  it('does not call start() again on re-render', () => {
    const { rerender } = render(<OfflineSyncBootstrap />);
    rerender(<OfflineSyncBootstrap />);
    expect(engine.start).toHaveBeenCalledTimes(1);
  });
});
