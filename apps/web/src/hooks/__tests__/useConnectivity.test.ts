/**
 * Integration tests for useConnectivity hook (pure logic).
 *
 * Tests the ConnectivityAdapter's reactive behavior through
 * simulated network events and probe responses.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConnectivityAdapter } from '@/infra/offline/ConnectivityAdapter';

describe('useConnectivity integration (ConnectivityAdapter)', () => {
  let adapter: ConnectivityAdapter;
  const originalOnLine = Object.getOwnPropertyDescriptor(navigator, 'onLine');

  function setOnline(value: boolean) {
    Object.defineProperty(navigator, 'onLine', { value, writable: true, configurable: true });
  }

  beforeEach(() => {
    setOnline(true);
    adapter = new ConnectivityAdapter({
      authHealthUrl: '/api/v1/health',
      restProbeUrl: 'https://firestore.googleapis.com',
      probeRestEndpoint: true,
    });
  });

  afterEach(() => {
    adapter.destroy();
    if (originalOnLine) {
      Object.defineProperty(navigator, 'onLine', originalOnLine);
    }
  });

  it('online → offline → online transition triggers listeners', () => {
    const states: boolean[] = [];
    adapter.onStatusChange((s) => states.push(s.online));

    // Go offline
    setOnline(false);
    window.dispatchEvent(new Event('offline'));

    // Come back online
    setOnline(true);
    window.dispatchEvent(new Event('online'));

    expect(states).toContain(false);
    expect(states).toContain(true);
  });

  it('offline state reports all services as unavailable', () => {
    setOnline(false);
    window.dispatchEvent(new Event('offline'));

    const status = adapter.getStatus();
    expect(status.online).toBe(false);
    expect(status.firestoreAvailable).toBe(false);
    expect(status.apiAvailable).toBe(false);
  });

  it('API down, Firestore up scenario', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = typeof url === 'string' ? url : (url as Request).url;
      if (urlStr.includes('health')) {
        throw new Error('API unreachable');
      }
      return new Response(null, { status: 200 });
    });

    const status = await adapter.refresh();
    expect(status.apiAvailable).toBe(false);
    expect(status.firestoreAvailable).toBe(true);

    fetchSpy.mockRestore();
  });

  it('Firestore down, API up scenario', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const urlStr = typeof url === 'string' ? url : (url as Request).url;
      if (urlStr.includes('firestore')) {
        throw new Error('Firestore unreachable');
      }
      return new Response(null, { status: 200 });
    });

    const status = await adapter.refresh();
    expect(status.apiAvailable).toBe(true);
    expect(status.firestoreAvailable).toBe(false);

    fetchSpy.mockRestore();
  });

  it('both services down scenario', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

    const status = await adapter.refresh();
    expect(status.online).toBe(true); // browser still "online"
    expect(status.apiAvailable).toBe(false);
    expect(status.firestoreAvailable).toBe(false);

    fetchSpy.mockRestore();
  });

  it('both services up scenario', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 200 }),
    );

    const status = await adapter.refresh();
    expect(status.online).toBe(true);
    expect(status.apiAvailable).toBe(true);
    expect(status.firestoreAvailable).toBe(true);

    fetchSpy.mockRestore();
  });

  it('multiple listeners all receive updates', () => {
    const results1: boolean[] = [];
    const results2: boolean[] = [];
    adapter.onStatusChange((s) => results1.push(s.online));
    adapter.onStatusChange((s) => results2.push(s.online));

    setOnline(false);
    window.dispatchEvent(new Event('offline'));

    expect(results1).toContain(false);
    expect(results2).toContain(false);
  });

  it('unsubscribed listener does not receive updates', () => {
    const results: boolean[] = [];
    const unsub = adapter.onStatusChange((s) => results.push(s.online));
    unsub();

    setOnline(false);
    window.dispatchEvent(new Event('offline'));

    expect(results).toHaveLength(0);
  });
});

