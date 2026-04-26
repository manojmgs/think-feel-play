/**
 * Personal-best & reflection-gate persistence tests.
 *
 * Validates Commandment #6 ("compare to past self") storage layer
 * and the reflection-gate trigger pipeline.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getPersonalBest,
  recordPersonalBest,
  recordRecentRank,
  readRecentRanks,
} from '../engine/personalBest';
import { shouldTriggerReflectionGate } from '../engine/qualityRank';

beforeEach(() => {
  if (typeof window !== 'undefined') {
    window.localStorage.clear();
  }
});

describe('getPersonalBest', () => {
  it('returns null when no record exists', () => {
    expect(getPersonalBest('p1', 'explorer-1')).toBeNull();
  });
});

describe('recordPersonalBest', () => {
  it('writes the first completion as a new best', () => {
    const r = recordPersonalBest('p1', 'explorer-1', 80, true);
    expect(r.previousBest).toBeNull();
    expect(r.isNewPersonalBest).toBe(true);
    expect(getPersonalBest('p1', 'explorer-1')).toBe(80);
  });

  it('does NOT update when efficiency is lower', () => {
    recordPersonalBest('p1', 'explorer-1', 90, true);
    const r = recordPersonalBest('p1', 'explorer-1', 70, true);
    expect(r.previousBest).toBe(90);
    expect(r.isNewPersonalBest).toBe(false);
    expect(getPersonalBest('p1', 'explorer-1')).toBe(90);
  });

  it('updates only when strictly higher', () => {
    recordPersonalBest('p1', 'explorer-1', 85, true);
    const same = recordPersonalBest('p1', 'explorer-1', 85, true);
    expect(same.isNewPersonalBest).toBe(false);
    const better = recordPersonalBest('p1', 'explorer-1', 86, true);
    expect(better.isNewPersonalBest).toBe(true);
  });

  it('never records a best for incomplete deliveries', () => {
    const r = recordPersonalBest('p1', 'explorer-1', 99, false);
    expect(r.isNewPersonalBest).toBe(false);
    expect(getPersonalBest('p1', 'explorer-1')).toBeNull();
  });

  it('isolates by profile', () => {
    recordPersonalBest('alice', 'explorer-1', 80, true);
    recordPersonalBest('bob', 'explorer-1', 50, true);
    expect(getPersonalBest('alice', 'explorer-1')).toBe(80);
    expect(getPersonalBest('bob', 'explorer-1')).toBe(50);
  });
});

describe('recordRecentRank + reflection gate', () => {
  it('keeps only the last 5 ranks', () => {
    for (const r of [3, 2, 1, 0, 3, 2, 1] as const) {
      recordRecentRank('p1', r);
    }
    expect(readRecentRanks('p1')).toEqual([1, 0, 3, 2, 1]);
  });

  it('triggers reflection gate after 2 consecutive sub-optimal ranks', () => {
    recordRecentRank('p1', 3); // mastery
    let recents = recordRecentRank('p1', 1);
    expect(shouldTriggerReflectionGate(recents, 2)).toBe(false);
    recents = recordRecentRank('p1', 0);
    expect(shouldTriggerReflectionGate(recents, 2)).toBe(true);
  });

  it('does NOT trigger when last rank is strong (≥ 2)', () => {
    recordRecentRank('p1', 1);
    const recents = recordRecentRank('p1', 2);
    expect(shouldTriggerReflectionGate(recents, 2)).toBe(false);
  });
});

