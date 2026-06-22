import type { IClockPort } from '../ports/IClockPort';

/**
 * Adapter: System Clock
 *
 * Production adapter — wraps Date.now().
 * Tests can inject a FakeClockAdapter for deterministic timestamps.
 */
export class SystemClockAdapter implements IClockPort {
  now(): number {
    return Date.now();
  }
}

export const systemClock = new SystemClockAdapter();

