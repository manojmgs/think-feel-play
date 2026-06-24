import { describe, it, expect } from 'vitest';
import {
  ERASURE_GRACE_PERIOD_HOURS,
  computePurgeCutoff,
  computeScheduledPurgeAt,
  isPurgeEligible,
} from '../index';

const HOUR = 60 * 60 * 1000;
const NOW = new Date('2026-06-24T12:00:00.000Z');

describe('erasure retention policy', () => {
  it('uses a 72-hour grace period', () => {
    expect(ERASURE_GRACE_PERIOD_HOURS).toBe(72);
  });

  it('computes the purge cutoff as now minus the grace period', () => {
    const cutoff = computePurgeCutoff(NOW);
    expect(cutoff.getTime()).toBe(NOW.getTime() - 72 * HOUR);
  });

  it('schedules purge at deletion plus the grace period', () => {
    const scheduled = computeScheduledPurgeAt(NOW);
    expect(scheduled.getTime()).toBe(NOW.getTime() + 72 * HOUR);
  });

  it('is not eligible before the grace period elapses', () => {
    const deletedAt = new Date(NOW.getTime() - 71 * HOUR).toISOString();
    expect(isPurgeEligible(deletedAt, NOW)).toBe(false);
  });

  it('is eligible once the grace period has fully elapsed', () => {
    const deletedAt = new Date(NOW.getTime() - 73 * HOUR).toISOString();
    expect(isPurgeEligible(deletedAt, NOW)).toBe(true);
  });

  it('rejects an invalid deletedAt safely', () => {
    expect(isPurgeEligible('not-a-date', NOW)).toBe(false);
  });
});
