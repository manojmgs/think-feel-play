import type { IStoragePort } from '../ports/IStoragePort';
import type { IClockPort } from '../ports/IClockPort';
import type { IAnalyticsPort } from '../ports/IAnalyticsPort';

/**
 * Test double: In-Memory Storage
 *
 * Substitutable for BrowserLocalStorageAdapter in unit tests.
 */
export class InMemoryStorageAdapter implements IStoragePort {
  private readonly store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  /** Test helper — clear all entries. */
  clear(): void {
    this.store.clear();
  }

  /** Test helper — inspect stored keys. */
  keys(): string[] {
    return Array.from(this.store.keys());
  }
}

/**
 * Test double: Fake Clock
 *
 * Returns a fixed timestamp; advance manually in tests.
 */
export class FakeClockAdapter implements IClockPort {
  constructor(private current: number = 1_000_000) {}

  now(): number {
    return this.current;
  }

  advance(ms: number): void {
    this.current += ms;
  }

  set(timestamp: number): void {
    this.current = timestamp;
  }
}

/**
 * Test double: Spy Analytics
 *
 * Records all tracked events for assertion.
 */
export class SpyAnalyticsAdapter implements IAnalyticsPort {
  readonly events: Array<{ name: string; payload?: Record<string, unknown> }> = [];

  trackEvent(eventName: string, payload?: Record<string, unknown>): void {
    this.events.push({ name: eventName, payload });
  }

  /** Test helper — find events by name. */
  findEvents(name: string): Array<{ name: string; payload?: Record<string, unknown> }> {
    return this.events.filter((e) => e.name === name);
  }

  /** Test helper — clear recorded events. */
  clear(): void {
    this.events.length = 0;
  }
}

