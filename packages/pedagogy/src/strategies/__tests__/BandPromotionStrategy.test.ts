/**
 * BandPromotionStrategy — Unit Tests
 *
 * Tests evaluateDemotion() and evaluatePromotion() in isolation.
 * Uses FakeBandProgressStore (no mocks, no I/O).
 *
 * @see packages/pedagogy/src/strategies/BandPromotionStrategy.ts
 * @see doc/modules/THINK_FEEL_MODULE.md §12
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { BandPromotionStrategy } from '../BandPromotionStrategy';
import type { BandProgressState, SetQualityRecord } from '@pequemente/shared/ports/IBandProgressStore';
import type { IBandProgressStore } from '@pequemente/shared/ports/IBandProgressStore';

// ── Fake store (no mocks, per TEST_BIBLE) ─────────────────────────────────────

class FakeBandProgressStore implements IBandProgressStore {
  private records = new Map<string, BandProgressState>();

  async getBandProgress(profileId: string): Promise<BandProgressState | null> {
    return this.records.get(profileId) ?? null;
  }

  async saveBandProgress(state: BandProgressState): Promise<void> {
    this.records.set(state.profileId, state);
  }

  async recordSetCompletion(profileId: string, record: SetQualityRecord): Promise<BandProgressState> {
    const existing = this.records.get(profileId);
    if (!existing) throw new Error(`No state for ${profileId}`);
    const recentSetResults = [...existing.recentSetResults, record].slice(-5);
    const updated = { ...existing, recentSetResults, updatedAt: Date.now() };
    this.records.set(profileId, updated);
    return updated;
  }

  /** Test helper: seed a state directly */
  seed(state: BandProgressState): void {
    this.records.set(state.profileId, state);
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeSet(overrides: Partial<SetQualityRecord> = {}): SetQualityRecord {
  return {
    setId: 'test-set-1',
    ageBand: '8-10',
    subSkillId: 'EQ_EMPATHY',
    avgQualityRank: 1.0,
    reflectionGateExitChosen: null,
    timestamp: Date.now(),
    ...overrides,
  };
}

function makeState(overrides: Partial<BandProgressState> = {}): BandProgressState {
  return {
    profileId: 'child-001',
    currentBand: '8-10',
    recentSetResults: [],
    reflectionGateApprovedAt: null,
    demotionCooldownUntil: 0,
    promotionCooldownUntil: 0,
    cycleCount: 0,
    updatedAt: Date.now(),
    ...overrides,
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('BandPromotionStrategy.evaluateDemotion()', () => {
  let store: FakeBandProgressStore;
  let strategy: BandPromotionStrategy;

  beforeEach(() => {
    store = new FakeBandProgressStore();
    strategy = new BandPromotionStrategy(store);
  });

  it('returns continue when fewer than 5 sets in window', () => {
    const state = makeState({ recentSetResults: [makeSet({ avgQualityRank: 2.5 })] });
    const result = strategy.evaluateDemotion(state);
    expect(result.action).toBe('continue');
  });

  it('returns continue when only 2 of 5 sets failed', () => {
    const sets = [
      makeSet({ avgQualityRank: 2.5 }),
      makeSet({ avgQualityRank: 2.0 }),
      makeSet({ avgQualityRank: 0.5 }),
      makeSet({ avgQualityRank: 0.8 }),
      makeSet({ avgQualityRank: 1.0 }),
    ];
    const state = makeState({ recentSetResults: sets });
    const result = strategy.evaluateDemotion(state);
    expect(result.action).toBe('continue');
  });

  it('returns demote when 3 of 5 sets failed', () => {
    const sets = [
      makeSet({ avgQualityRank: 2.5, setId: 'set-a' }),
      makeSet({ avgQualityRank: 2.0, setId: 'set-b' }),
      makeSet({ avgQualityRank: 1.8, setId: 'set-c' }),
      makeSet({ avgQualityRank: 0.5 }),
      makeSet({ avgQualityRank: 0.8 }),
    ];
    const state = makeState({ recentSetResults: sets });
    const result = strategy.evaluateDemotion(state);
    expect(result.action).toBe('demote');
    if (result.action === 'demote') {
      expect(result.from).toBe('8-10');
      expect(result.to).toBe('5-7');
      expect(result.failedSetIds).toHaveLength(3);
    }
  });

  it('returns continue for 3-5 band (cannot demote further)', () => {
    const state = makeState({
      currentBand: '3-5',
      recentSetResults: Array(5).fill(makeSet({ avgQualityRank: 3.0 })),
    });
    const result = strategy.evaluateDemotion(state);
    expect(result.action).toBe('continue');
  });

  it('respects demotion cooldown', () => {
    const sets = Array(5).fill(makeSet({ avgQualityRank: 3.0 }));
    const state = makeState({
      recentSetResults: sets,
      demotionCooldownUntil: Date.now() + 24 * 60 * 60 * 1000, // 24h from now
    });
    const result = strategy.evaluateDemotion(state);
    expect(result.action).toBe('continue');
  });

  it('parent message never contains "demoted" or "failed"', () => {
    const sets = Array(5).fill(makeSet({ avgQualityRank: 3.0 }));
    const state = makeState({ recentSetResults: sets });
    const result = strategy.evaluateDemotion(state);
    if (result.action === 'demote') {
      expect(result.parentMessage.toLowerCase()).not.toContain('demot');
      expect(result.parentMessage.toLowerCase()).not.toContain('fail');
    }
  });
});

describe('BandPromotionStrategy.evaluatePromotion()', () => {
  let store: FakeBandProgressStore;
  let strategy: BandPromotionStrategy;

  beforeEach(() => {
    store = new FakeBandProgressStore();
    strategy = new BandPromotionStrategy(store);
  });

  it('returns continue when band coverage < 70%', () => {
    // Only 30 sets completed out of 60 required
    const state = makeState({ reflectionGateApprovedAt: Date.now() - 1000 });
    const completedIds = Array.from({ length: 30 }, (_, i) => `set-${i}`);
    const result = strategy.evaluatePromotion(state, completedIds);
    expect(result.action).toBe('continue');
  });

  it('returns continue when no constructive reflection exits', () => {
    // Full coverage, no constructive exits
    const completedIds = Array.from({ length: 60 }, (_, i) => `set-${i}`);
    const state = makeState({
      reflectionGateApprovedAt: Date.now() - 1000,
      recentSetResults: Array(5).fill(makeSet({ reflectionGateExitChosen: 'retry' })),
    });
    const result = strategy.evaluatePromotion(state, completedIds);
    expect(result.action).toBe('continue');
  });

  it('returns promote when all gates pass', () => {
    const completedIds = Array.from({ length: 60 }, (_, i) => `set-${i}`);
    const sets = Array(5).fill(makeSet({ reflectionGateExitChosen: 'micro', avgQualityRank: 0.5 }));
    const state = makeState({
      reflectionGateApprovedAt: Date.now() - 1000,
      recentSetResults: sets,
    });
    const result = strategy.evaluatePromotion(state, completedIds);
    expect(result.action).toBe('promote');
    if (result.action === 'promote') {
      expect(result.from).toBe('8-10');
      expect(result.to).toBe('11-13');
    }
  });

  it('returns continue for 14-17 band (already highest)', () => {
    const state = makeState({ currentBand: '14-17' });
    const result = strategy.evaluatePromotion(state, []);
    expect(result.action).toBe('continue');
  });

  it('respects promotion cooldown', () => {
    const completedIds = Array.from({ length: 60 }, (_, i) => `set-${i}`);
    const sets = Array(5).fill(makeSet({ reflectionGateExitChosen: 'course' }));
    const state = makeState({
      reflectionGateApprovedAt: Date.now() - 1000,
      recentSetResults: sets,
      promotionCooldownUntil: Date.now() + 12 * 60 * 60 * 1000,
    });
    const result = strategy.evaluatePromotion(state, completedIds);
    expect(result.action).toBe('continue');
  });
});

describe('BandPromotionStrategy.createInitialState()', () => {
  it('sets teaching band = biological band on first session', () => {
    const state = BandPromotionStrategy.createInitialState('child-001', '8-10');
    expect(state.currentBand).toBe('8-10');
    expect(state.recentSetResults).toHaveLength(0);
    expect(state.cycleCount).toBe(0);
  });
});

