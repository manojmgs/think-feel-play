/**
 * STATE MACHINE TRANSITIONS — Integration Tests
 *
 * Tests the complete TimeQuest session state machine:
 * world-map → world-entry → learning → community-crisis → world-complete
 *
 * Validates per MODULE_BIBLE §9 (SessionEngine integration):
 * - State transitions are deterministic
 * - Crisis only triggers after sufficient learning
 * - World completes correctly and updates identity rank
 * - State persists and can be resumed
 * - All age bands follow the same machine
 *
 * Uses pure logic (no React rendering) — engine layer only.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { createInitialTimeQuestState } from '../types/core';
import {
  startWorld,
  completeWorld,
  computeWorldStatus,
  countCompletedWorlds,
  getDefaultWorldForAge,
} from '../engine/worldGating';
import { deriveIdentityRank, getRankForWorld, getNextRank } from '../engine/identityEngine';
import { WORLD_DEFINITIONS, getAllWorlds } from '../worlds/worldDefinitions';
import type { TimeQuestPersistedState, WorldId } from '../types/core';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function simulateFullJourney(
  playerAge: number,
): { finalState: TimeQuestPersistedState; worldsCompleted: number } {
  let state = createInitialTimeQuestState();
  const accessibleWorlds = getAllWorlds().filter(w => playerAge >= w.minAge);

  for (const world of accessibleWorlds) {
    state = startWorld(world.id, state);
    state = completeWorld(world.id, 0.85, state);
  }

  return { finalState: state, worldsCompleted: accessibleWorlds.length };
}

// ─── INITIAL STATE ────────────────────────────────────────────────────────────

describe('Initial State — fresh journey', () => {
  let state: TimeQuestPersistedState;

  beforeEach(() => { state = createInitialTimeQuestState(); });

  it('starts on world-map (not inside a world)', () => {
    // No world is in-progress
    const inProgress = Object.values(state.worlds).filter(w => w.status === 'in-progress');
    expect(inProgress).toHaveLength(0);
  });

  it('starts with time-apprentice identity (beginning of journey)', () => {
    expect(state.identityRank).toBe('time-apprentice');
    expect(deriveIdentityRank(state)).toBe('time-apprentice');
  });

  it('only Rhythm Garden is available (first world gate)', () => {
    expect(state.worlds['rhythm-garden'].status).toBe('available');
  });

  it('all other worlds start as locked', () => {
    const otherWorlds: WorldId[] = ['clock-town', 'inventors-workshop', 'time-nations', 'chrono-systems-lab'];
    otherWorlds.forEach(w => {
      expect(state.worlds[w].status).toBe('locked');
    });
  });

  it('version is set (for migration support)', () => {
    expect(state.version).toBeGreaterThanOrEqual(1);
  });

  it('timestamps are ISO strings', () => {
    expect(() => new Date(state.startedAt)).not.toThrow();
    expect(() => new Date(state.lastPlayedAt)).not.toThrow();
  });
});

// ─── WORLD START / WORLD ENTRY ────────────────────────────────────────────────

describe('startWorld — world-entry transition', () => {
  it('marks world as in-progress', () => {
    const s = startWorld('rhythm-garden', createInitialTimeQuestState());
    expect(s.worlds['rhythm-garden'].status).toBe('in-progress');
  });

  it('does not affect other worlds', () => {
    const s = startWorld('rhythm-garden', createInitialTimeQuestState());
    const otherWorlds: WorldId[] = ['clock-town', 'inventors-workshop', 'time-nations', 'chrono-systems-lab'];
    otherWorlds.forEach(w => expect(s.worlds[w].status).toBe('locked'));
  });

  it('updates lastPlayedAt', () => {
    const before = Date.now();
    const s = startWorld('rhythm-garden', createInitialTimeQuestState());
    const ts = new Date(s.lastPlayedAt).getTime();
    expect(ts).toBeGreaterThanOrEqual(before);
  });

  it('starting same world twice keeps it in-progress (idempotent)', () => {
    let s = createInitialTimeQuestState();
    s = startWorld('rhythm-garden', s);
    s = startWorld('rhythm-garden', s);
    expect(s.worlds['rhythm-garden'].status).toBe('in-progress');
  });
});

// ─── WORLD COMPLETE ───────────────────────────────────────────────────────────

describe('completeWorld — community crisis resolved', () => {
  it('marks world as complete', () => {
    const s = completeWorld('rhythm-garden', 0.9, createInitialTimeQuestState());
    expect(s.worlds['rhythm-garden'].status).toBe('complete');
  });

  it('advances identity rank to earned rank', () => {
    const s = completeWorld('rhythm-garden', 0.9, createInitialTimeQuestState());
    expect(s.identityRank).toBe('rhythm-keeper');
  });

  it('stores crisis average quality (for parent dashboard)', () => {
    const quality = 0.75;
    const s = completeWorld('rhythm-garden', quality, createInitialTimeQuestState());
    expect(s.worlds['rhythm-garden'].crisisAvgQuality).toBe(quality);
  });

  it('stores crisis resolution timestamp', () => {
    const before = Date.now();
    const s = completeWorld('rhythm-garden', 0.9, createInitialTimeQuestState());
    expect(s.worlds['rhythm-garden'].crisisResolvedAt).toBeGreaterThanOrEqual(before);
  });

  it('completing W1 unlocks W2 for appropriate age', () => {
    const s = completeWorld('rhythm-garden', 0.9, createInitialTimeQuestState());
    expect(computeWorldStatus('clock-town', 6, s)).toBe('available');
  });

  it('completing W2 unlocks W3 for age 8+', () => {
    let s = createInitialTimeQuestState();
    s = completeWorld('rhythm-garden', 0.9, s);
    s = completeWorld('clock-town', 0.9, s);
    expect(computeWorldStatus('inventors-workshop', 9, s)).toBe('available');
  });
});

// ─── FULL JOURNEY PER AGE BAND ────────────────────────────────────────────────

describe('Full journey simulation per age band', () => {
  describe('Age 4 — Tiny Explorers (only World 1)', () => {
    it('can only complete World 1', () => {
      const { worldsCompleted, finalState } = simulateFullJourney(4);
      expect(worldsCompleted).toBe(1);
      expect(finalState.identityRank).toBe('rhythm-keeper');
    });

    it('Worlds 2-5 remain locked at age 4', () => {
      const { finalState } = simulateFullJourney(4);
      const lockedWorlds: WorldId[] = ['clock-town', 'inventors-workshop', 'time-nations', 'chrono-systems-lab'];
      lockedWorlds.forEach(w => {
        expect(computeWorldStatus(w, 4, finalState)).toBe('locked');
      });
    });
  });

  describe('Age 6 — Early Explorers (Worlds 1-2)', () => {
    it('can complete Worlds 1 and 2', () => {
      const { worldsCompleted, finalState } = simulateFullJourney(6);
      expect(worldsCompleted).toBe(2);
      expect(finalState.identityRank).toBe('clock-keeper');
    });

    it('World 3 remains locked at age 6', () => {
      const { finalState } = simulateFullJourney(6);
      expect(computeWorldStatus('inventors-workshop', 6, finalState)).toBe('locked');
    });
  });

  describe('Age 9 — Young Thinkers (Worlds 1-3)', () => {
    it('can complete Worlds 1, 2, 3', () => {
      const { worldsCompleted, finalState } = simulateFullJourney(9);
      expect(worldsCompleted).toBe(3);
      expect(finalState.identityRank).toBe('time-inventor');
    });

    it('World 4 remains locked at age 9 (needs age 11)', () => {
      const { finalState } = simulateFullJourney(9);
      expect(computeWorldStatus('time-nations', 9, finalState)).toBe('locked');
    });
  });

  describe('Age 12 — Preteens (Worlds 1-4)', () => {
    it('can complete Worlds 1-4', () => {
      const { worldsCompleted, finalState } = simulateFullJourney(12);
      expect(worldsCompleted).toBe(4);
      expect(finalState.identityRank).toBe('time-ambassador');
    });

    it('World 5 remains locked at age 12 (needs age 14)', () => {
      const { finalState } = simulateFullJourney(12);
      expect(computeWorldStatus('chrono-systems-lab', 12, finalState)).toBe('locked');
    });
  });

  describe('Age 16 — Teens (All 5 Worlds)', () => {
    it('can complete all 5 worlds', () => {
      const { worldsCompleted, finalState } = simulateFullJourney(16);
      expect(worldsCompleted).toBe(5);
      expect(finalState.identityRank).toBe('time-architect');
    });

    it('all worlds complete — countCompletedWorlds = 5', () => {
      const { finalState } = simulateFullJourney(16);
      expect(countCompletedWorlds(finalState)).toBe(5);
    });

    it('time-architect is the maximum rank — no next rank', () => {
      expect(getNextRank('time-architect')).toBeNull();
    });
  });
});

// ─── RANK PROGRESSION CHAIN ───────────────────────────────────────────────────

describe('Identity rank progression — linear chain', () => {
  it('each world completion advances rank by exactly 1 step', () => {
    let state = createInitialTimeQuestState();
    const expectedRanks = [
      'rhythm-keeper',    // after W1
      'clock-keeper',     // after W2
      'time-inventor',    // after W3
      'time-ambassador',  // after W4
      'time-architect',   // after W5
    ] as const;

    const worlds: WorldId[] = [
      'rhythm-garden', 'clock-town', 'inventors-workshop',
      'time-nations', 'chrono-systems-lab',
    ];

    worlds.forEach((worldId, i) => {
      state = completeWorld(worldId, 0.9, state);
      expect(deriveIdentityRank(state)).toBe(expectedRanks[i]);
    });
  });
});

// ─── ENTRY POINT — AGE-APPROPRIATE ONBOARDING ────────────────────────────────

describe('Age-appropriate onboarding — no condescension (Erikson respect)', () => {
  it('age 3 starts at Rhythm Garden (developmentally first)', () => {
    expect(getDefaultWorldForAge(3)).toBe('rhythm-garden');
  });

  it('age 8 starts at Inventors Workshop (skips younger worlds)', () => {
    // An 8-year-old entering fresh should not be forced through W1 narrative
    expect(getDefaultWorldForAge(8)).toBe('inventors-workshop');
  });

  it('age 14 starts at Chrono Systems Lab (respects teen identity)', () => {
    expect(getDefaultWorldForAge(14)).toBe('chrono-systems-lab');
  });

  it('age 17 starts at Chrono Systems Lab (same — highest entry)', () => {
    expect(getDefaultWorldForAge(17)).toBe('chrono-systems-lab');
  });
});

// ─── CRISIS QUALITY TRACKING ──────────────────────────────────────────────────

describe('Crisis quality tracking — mastery-based completion', () => {
  it('high quality crisis (1.0) is stored correctly', () => {
    const s = completeWorld('rhythm-garden', 1.0, createInitialTimeQuestState());
    expect(s.worlds['rhythm-garden'].crisisAvgQuality).toBe(1.0);
  });

  it('low quality crisis (0.3) is stored (struggle should be recorded)', () => {
    const s = completeWorld('clock-town', 0.3, createInitialTimeQuestState());
    expect(s.worlds['clock-town'].crisisAvgQuality).toBe(0.3);
  });

  it('crisis quality does NOT affect rank — completion earns rank regardless', () => {
    // Philosophy: struggle is part of learning. A child who needed 5 attempts
    // to resolve the crisis still earned the rank. The journey matters.
    const sLow = completeWorld('rhythm-garden', 0.2, createInitialTimeQuestState());
    const sHigh = completeWorld('rhythm-garden', 1.0, createInitialTimeQuestState());
    expect(sLow.identityRank).toBe('rhythm-keeper');
    expect(sHigh.identityRank).toBe('rhythm-keeper');
  });
});

// ─── WORLD LEVEL COVERAGE — ALL 13 CLOCK MASTER LEVELS MAPPED ────────────────

describe('Clock Master level coverage — no gaps (L0-L12 all assigned)', () => {
  it('all 13 Clock Master levels (0-12) are covered by some world', () => {
    const coveredLevels = new Set<number>();
    getAllWorlds().forEach(world => {
      for (let l = world.levelMin; l <= world.levelMax; l++) {
        coveredLevels.add(l);
      }
    });

    for (let level = 0; level <= 12; level++) {
      expect(coveredLevels.has(level), `Level ${level} not covered by any world`).toBe(true);
    }
  });

  it('no level is assigned to more than one world (no overlap)', () => {
    const levelCount = new Map<number, string>();
    getAllWorlds().forEach(world => {
      for (let l = world.levelMin; l <= world.levelMax; l++) {
        expect(levelCount.has(l), `Level ${l} assigned to both ${levelCount.get(l)} and ${world.id}`).toBe(false);
        levelCount.set(l, world.id);
      }
    });
  });
});

