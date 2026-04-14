/**
 * Think-Feel — State Transition Integration Tests
 *
 * TEST_BIBLE Rule 2: Simulate full journey for ages 4, 6, 9, 12, 16.
 * Tests the complete phase flow from profile → playing → results for
 * each representative Piaget age band.
 */

import { describe, it, expect } from 'vitest';
import {
  initialGamePhase,
  reduceGamePhase,
  isLevelAllowed,
  createInitialPlayerStats,
  defaultUnlockedLevels,
  parseUnlockedLevels,
  persistUnlockedLevels,
  unlockLevelInStore,
} from '../engine';

// ── Storage mock ─────────────────────────────────────────────────────────────

function createMockStorage() {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  };
}

// ── Journey simulator ────────────────────────────────────────────────────────

function simulateThinkFeelJourney(playerAge: number, difficulty: 'easy' | 'medium' | 'hard' | 'expert') {
  let phase = initialGamePhase;
  const log: string[] = [phase];

  const dispatch = (event: Parameters<typeof reduceGamePhase>[1]) => {
    phase = reduceGamePhase(phase, event);
    log.push(phase);
    return phase;
  };

  // 1. Profile setup
  dispatch({ type: 'PROFILE_DONE' });                                     // → mode-select

  // 2. Select Think & Feel mode
  dispatch({ type: 'MODE_SELECTED', mode: 'think-feel' });               // → welcome

  // 3. Age-band auto-start: difficulty is derived from age, goes directly to playing
  //    (GO_DIFFICULTY + DIFFICULTY_SELECTED happen internally in useGameSetup)
  dispatch({ type: 'GO_DIFFICULTY' });                                    // → difficulty
  dispatch({ type: 'DIFFICULTY_SELECTED' });                              // → playing

  // 4. Game in progress
  dispatch({ type: 'ROUND_REVIEW_DONE' });                               // → results

  // 5. Return home
  dispatch({ type: 'GO_HOME' });                                         // → mode-select

  return { finalPhase: phase, log, allowed: isLevelAllowed(difficulty, playerAge) };
}

// ── Age 4 (pre-operational) ──────────────────────────────────────────────────

describe('Journey: age 4 (pre-operational, easy only)', () => {
  it('can complete a full easy-difficulty journey', () => {
    const { finalPhase, log, allowed } = simulateThinkFeelJourney(4, 'easy');
    expect(allowed).toBe(true);
    expect(log).toContain('profile');
    expect(log).toContain('mode-select');
    expect(log).toContain('welcome');
    expect(log).toContain('playing');
    expect(log).toContain('results');
    expect(finalPhase).toBe('mode-select');
  });

  it('medium difficulty is blocked at age 4', () => {
    expect(isLevelAllowed('medium', 4)).toBe(false);
  });

  it('initial stats are zero for new age-4 player', () => {
    const stats = createInitialPlayerStats('Aarav');
    expect(stats.score).toBe(0);
    expect(stats.correctAnswers).toBe(0);
  });
});

// ── Age 6 (early concrete) ───────────────────────────────────────────────────

describe('Journey: age 6 (early concrete, easy+medium)', () => {
  it('can complete a full medium-difficulty journey', () => {
    const { finalPhase, allowed } = simulateThinkFeelJourney(6, 'medium');
    expect(allowed).toBe(true);
    expect(finalPhase).toBe('mode-select');
  });

  it('hard difficulty is blocked at age 6', () => {
    expect(isLevelAllowed('hard', 6)).toBe(false);
  });
});

// ── Age 9 (concrete operational) ────────────────────────────────────────────

describe('Journey: age 9 (concrete operational, easy+medium+hard)', () => {
  it('can complete a full hard-difficulty journey', () => {
    const { finalPhase, allowed } = simulateThinkFeelJourney(9, 'hard');
    expect(allowed).toBe(true);
    expect(finalPhase).toBe('mode-select');
  });

  it('expert difficulty is blocked at age 9', () => {
    expect(isLevelAllowed('expert', 9)).toBe(false);
  });
});

// ── Age 12 (formal operational) ─────────────────────────────────────────────

describe('Journey: age 12 (formal operational, all levels)', () => {
  it('can complete a full expert-difficulty journey', () => {
    const { finalPhase, allowed } = simulateThinkFeelJourney(12, 'expert');
    expect(allowed).toBe(true);
    expect(finalPhase).toBe('mode-select');
  });

  it('all difficulty levels are available', () => {
    expect(isLevelAllowed('easy',   12)).toBe(true);
    expect(isLevelAllowed('medium', 12)).toBe(true);
    expect(isLevelAllowed('hard',   12)).toBe(true);
    expect(isLevelAllowed('expert', 12)).toBe(true);
  });
});

// ── Age 16 (mature formal) ───────────────────────────────────────────────────

describe('Journey: age 16 (mature formal, all levels)', () => {
  it('all difficulty levels are available', () => {
    expect(isLevelAllowed('easy',   16)).toBe(true);
    expect(isLevelAllowed('medium', 16)).toBe(true);
    expect(isLevelAllowed('hard',   16)).toBe(true);
    expect(isLevelAllowed('expert', 16)).toBe(true);
  });

  it('completes full expert journey and returns to mode-select', () => {
    const { finalPhase } = simulateThinkFeelJourney(16, 'expert');
    expect(finalPhase).toBe('mode-select');
  });
});

// ── Admin flow (does not affect child experience) ───────────────────────────

describe('Admin flow bypass', () => {
  it('admin-detected flow returns to profile on cancel', () => {
    let phase = initialGamePhase;
    phase = reduceGamePhase(phase, { type: 'ADMIN_DETECTED' });
    expect(phase).toBe('admin-login');
    phase = reduceGamePhase(phase, { type: 'ADMIN_CANCEL' });
    expect(phase).toBe('profile');
  });

  it('admin-detected flow proceeds to admin panel on success', () => {
    let phase = initialGamePhase;
    phase = reduceGamePhase(phase, { type: 'ADMIN_DETECTED' });
    phase = reduceGamePhase(phase, { type: 'ADMIN_LOGIN_SUCCESS' });
    expect(phase).toBe('admin');
    phase = reduceGamePhase(phase, { type: 'ADMIN_EXIT' });
    expect(phase).toBe('mode-select');
  });
});

// ── Unlocked levels persistence across sessions ──────────────────────────────

describe('Unlocked levels — session persistence', () => {
  it('levels persist across storage write/read cycle', () => {
    const storage = createMockStorage();
    const levels = { ...defaultUnlockedLevels, expert: false };
    persistUnlockedLevels(storage, levels);

    const raw = storage.getItem('thinkfeel_unlocked');
    expect(raw).not.toBeNull();
    const restored = parseUnlockedLevels(raw!);
    expect(restored.expert).toBe(false);
    expect(restored.hard).toBe(true);
  });

  it('unlocking a level persists it', () => {
    const storage = createMockStorage();
    const prev = { ...defaultUnlockedLevels, expert: false };
    const updated = unlockLevelInStore(storage, prev, 'expert');
    expect(updated.expert).toBe(true);

    const raw = storage.getItem('thinkfeel_unlocked');
    const restored = parseUnlockedLevels(raw);
    expect(restored.expert).toBe(true);
  });
});

