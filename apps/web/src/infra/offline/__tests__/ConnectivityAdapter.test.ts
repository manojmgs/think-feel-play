/**
 * Unit tests for ConnectivityAdapter.
 *
 * Mocks navigator.onLine and window events to test connectivity detection.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConnectivityAdapter } from '../ConnectivityAdapter';

describe('ConnectivityAdapter', () => {
  let adapter: ConnectivityAdapter;
  const originalOnLine = Object.getOwnPropertyDescriptor(navigator, 'onLine');

  function setOnline(value: boolean) {
    Object.defineProperty(navigator, 'onLine', {
      value,
      writable: true,
      configurable: true,
    });
  }

  beforeEach(() => {
    setOnline(true);
    adapter = new ConnectivityAdapter({
      apiProbeUrl: '/api/v1/health',
      firestoreProbeUrl: 'https://firestore.googleapis.com',
    });
  });

  afterEach(() => {
    adapter.destroy();
    if (originalOnLine) {
      Object.defineProperty(navigator, 'onLine', originalOnLine);
    }
  });

  it('isOnline returns true when navigator.onLine is true', () => {
    setOnline(true);
    expect(adapter.isOnline()).toBe(true);
  });

  it('isOnline returns false when navigator.onLine is false', () => {
    setOnline(false);
    expect(adapter.isOnline()).toBe(false);
  });

  it('getStatus returns initial cached status', () => {
    const status = adapter.getStatus();
    expect(status.online).toBe(true);
    expect(typeof status.firestoreAvailable).toBe('boolean');
    expect(typeof status.apiAvailable).toBe('boolean');
  });

  it('responds to online event', async () => {
    const listener = vi.fn();
    adapter.onStatusChange(listener);

    setOnline(true);
    window.dispatchEvent(new Event('online'));

    // Allow async refresh to settle
    await new Promise((r) => setTimeout(r, 100));

    expect(listener).toHaveBeenCalled();
    const lastCall = listener.mock.calls[listener.mock.calls.length - 1][0];
    expect(lastCall.online).toBe(true);
  });

  it('responds to offline event', () => {
    const listener = vi.fn();
    adapter.onStatusChange(listener);

    setOnline(false);
    window.dispatchEvent(new Event('offline'));

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        online: false,
        firestoreAvailable: false,
        apiAvailable: false,
      }),
    );
  });

  it('onStatusChange returns unsubscribe function', () => {
    const listener = vi.fn();
    const unsub = adapter.onStatusChange(listener);

    unsub();
    setOnline(false);
    window.dispatchEvent(new Event('offline'));

    // Listener should not be called after unsubscribe
    expect(listener).not.toHaveBeenCalled();
  });

  it('isFirestoreAvailable returns false when offline', async () => {
    setOnline(false);
    const result = await adapter.isFirestoreAvailable();
    expect(result).toBe(false);
  });

  it('isApiAvailable returns false when offline', async () => {
    setOnline(false);
    const result = await adapter.isApiAvailable();
    expect(result).toBe(false);
  });

  it('refresh updates cached status', async () => {
    // Mock fetch to simulate probe failure (network down)
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

    const status = await adapter.refresh();
    expect(status.online).toBe(true); // navigator.onLine is still true
    expect(status.apiAvailable).toBe(false);
    expect(status.firestoreAvailable).toBe(false);

    fetchSpy.mockRestore();
  });

  it('refresh with successful probes marks services available', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 200 }),
    );

    const status = await adapter.refresh();
    expect(status.online).toBe(true);
    expect(status.apiAvailable).toBe(true);
    expect(status.firestoreAvailable).toBe(true);

    fetchSpy.mockRestore();
  });

  it('destroy removes event listeners and clears listeners set', () => {
    const listener = vi.fn();
    adapter.onStatusChange(listener);
    adapter.destroy();

    setOnline(false);
    window.dispatchEvent(new Event('offline'));
    expect(listener).not.toHaveBeenCalled();
  });

  it('listener errors do not crash the adapter', () => {
    const badListener = vi.fn(() => {
      throw new Error('Listener crashed!');
    });
    const goodListener = vi.fn();

    adapter.onStatusChange(badListener);
    adapter.onStatusChange(goodListener);

    setOnline(false);
    window.dispatchEvent(new Event('offline'));

    // The good listener should still be called
    expect(goodListener).toHaveBeenCalled();
  });
});

