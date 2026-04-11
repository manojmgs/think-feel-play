import { describe, it, expect, beforeEach } from 'vitest';
import { InMemoryStorageAdapter, FakeClockAdapter, SpyAnalyticsAdapter } from '../infra/testDoubles';

describe('InMemoryStorageAdapter', () => {
  let storage: InMemoryStorageAdapter;

  beforeEach(() => {
    storage = new InMemoryStorageAdapter();
  });

  it('returns null for missing key', () => {
    expect(storage.getItem('missing')).toBeNull();
  });

  it('stores and retrieves a value', () => {
    storage.setItem('key', 'value');
    expect(storage.getItem('key')).toBe('value');
  });

  it('overwrites existing key', () => {
    storage.setItem('key', 'v1');
    storage.setItem('key', 'v2');
    expect(storage.getItem('key')).toBe('v2');
  });

  it('removes a key', () => {
    storage.setItem('key', 'value');
    storage.removeItem('key');
    expect(storage.getItem('key')).toBeNull();
  });

  it('clear empties all entries', () => {
    storage.setItem('a', '1');
    storage.setItem('b', '2');
    storage.clear();
    expect(storage.keys()).toEqual([]);
  });
});

describe('FakeClockAdapter', () => {
  it('returns initial timestamp', () => {
    const clock = new FakeClockAdapter(5000);
    expect(clock.now()).toBe(5000);
  });

  it('advances time', () => {
    const clock = new FakeClockAdapter(1000);
    clock.advance(500);
    expect(clock.now()).toBe(1500);
  });

  it('sets time explicitly', () => {
    const clock = new FakeClockAdapter();
    clock.set(9999);
    expect(clock.now()).toBe(9999);
  });
});

describe('SpyAnalyticsAdapter', () => {
  let analytics: SpyAnalyticsAdapter;

  beforeEach(() => {
    analytics = new SpyAnalyticsAdapter();
  });

  it('records tracked events', () => {
    analytics.trackEvent('game-start', { module: 'hanoi' });
    analytics.trackEvent('game-end', { score: 100 });

    expect(analytics.events).toHaveLength(2);
    expect(analytics.events[0].name).toBe('game-start');
  });

  it('findEvents filters by name', () => {
    analytics.trackEvent('a');
    analytics.trackEvent('b');
    analytics.trackEvent('a', { x: 1 });

    expect(analytics.findEvents('a')).toHaveLength(2);
    expect(analytics.findEvents('b')).toHaveLength(1);
    expect(analytics.findEvents('c')).toHaveLength(0);
  });

  it('clear empties events', () => {
    analytics.trackEvent('event');
    analytics.clear();
    expect(analytics.events).toHaveLength(0);
  });
});

