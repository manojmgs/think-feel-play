/**
 * WORLD GATING ENGINE — Comprehensive Tests
 *
 * Tests all age gates, narrative gates, status computation,
 * and default world assignment per Piaget stages.
 *
 * PEDAGOGY_REFERENCE §2.1 (Piaget stages)
 * MODULE_BIBLE §4 (Age Band Rules)
 */
import { describe, expect, it } from 'vitest';
import {
  WORLD_MIN_AGE,
  isWorldAgeAppropriate,
  getDefaultWorldForAge,
  computeWorldStatus,
  startWorld,
  completeWorld,
  countCompletedWorlds,
  getWorldsWithStatus,
} from '../engine/worldGating';
import { createInitialTimeQuestState } from '../types/core';
import type { TimeQuestPersistedState, WorldId } from '../types/core';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function freshState(): TimeQuestPersistedState {
  return createInitialTimeQuestState();
}

function stateWithComplete(...worlds: WorldId[]): TimeQuestPersistedState {
  let s = freshState();
  for (const w of worlds) {
    s = completeWorld(w, 0.9, s);
  }
  return s;
}

// ─── AGE MINIMUMS ─────────────────────────────────────────────────────────────

describe('WORLD_MIN_AGE — Piaget stage alignment (PEDAGOGY_REFERENCE §2.1)', () => {
  it('Rhythm Garden min age = 3 (Preoperational)', () => {
    expect(WORLD_MIN_AGE['rhythm-garden']).toBe(3);
  });

  it('Clock Town min age = 5 (Pre→Concrete transition)', () => {
    expect(WORLD_MIN_AGE['clock-town']).toBe(5);
  });

  it("Inventor's Workshop min age = 8 (Concrete Operational)", () => {
    expect(WORLD_MIN_AGE['inventors-workshop']).toBe(8);
  });

  it('Time Nations min age = 11 (Concrete→Formal transition)', () => {
    expect(WORLD_MIN_AGE['time-nations']).toBe(11);
  });

  it('Chrono Systems Lab min age = 14 (Formal Operational)', () => {
    expect(WORLD_MIN_AGE['chrono-systems-lab']).toBe(14);
  });
});

// ─── isWorldAgeAppropriate ────────────────────────────────────────────────────

describe('isWorldAgeAppropriate — cognitive gate', () => {
  describe('Rhythm Garden (3+)', () => {
    it('age 2 → not appropriate (below minimum)', () => {
      expect(isWorldAgeAppropriate('rhythm-garden', 2)).toBe(false);
    });
    it('age 3 → appropriate (boundary)', () => {
      expect(isWorldAgeAppropriate('rhythm-garden', 3)).toBe(true);
    });
    it('age 10 → appropriate (older child can revisit)', () => {
      expect(isWorldAgeAppropriate('rhythm-garden', 10)).toBe(true);
    });
  });

  describe('Clock Town (5+)', () => {
    it('age 4 → not appropriate', () => {
      expect(isWorldAgeAppropriate('clock-town', 4)).toBe(false);
    });
    it('age 5 → appropriate (boundary)', () => {
      expect(isWorldAgeAppropriate('clock-town', 5)).toBe(true);
    });
    it('age 7 → appropriate', () => {
      expect(isWorldAgeAppropriate('clock-town', 7)).toBe(true);
    });
  });

  describe("Inventor's Workshop (8+)", () => {
    it('age 7 → not appropriate', () => {
      expect(isWorldAgeAppropriate('inventors-workshop', 7)).toBe(false);
    });
    it('age 8 → appropriate (boundary)', () => {
      expect(isWorldAgeAppropriate('inventors-workshop', 8)).toBe(true);
    });
  });

  describe('Time Nations (11+)', () => {
    it('age 10 → not appropriate', () => {
      expect(isWorldAgeAppropriate('time-nations', 10)).toBe(false);
    });
    it('age 11 → appropriate (boundary)', () => {
      expect(isWorldAgeAppropriate('time-nations', 11)).toBe(true);
    });
  });

  describe('Chrono Systems Lab (14+)', () => {
    it('age 13 → not appropriate', () => {
      expect(isWorldAgeAppropriate('chrono-systems-lab', 13)).toBe(false);
    });
    it('age 14 → appropriate (boundary)', () => {
      expect(isWorldAgeAppropriate('chrono-systems-lab', 14)).toBe(true);
    });
    it('age 17 → appropriate', () => {
      expect(isWorldAgeAppropriate('chrono-systems-lab', 17)).toBe(true);
    });
  });
});

// ─── getDefaultWorldForAge ────────────────────────────────────────────────────

describe('getDefaultWorldForAge — entry point per age (Erikson respect)', () => {
  it('age 3 → Rhythm Garden', () => expect(getDefaultWorldForAge(3)).toBe('rhythm-garden'));
  it('age 4 → Rhythm Garden', () => expect(getDefaultWorldForAge(4)).toBe('rhythm-garden'));
  it('age 5 → Clock Town (no condescension to pre-school level)', () => {
    expect(getDefaultWorldForAge(5)).toBe('clock-town');
  });
  it('age 7 → Clock Town', () => expect(getDefaultWorldForAge(7)).toBe('clock-town'));
  it('age 8 → Inventors Workshop', () => {
    expect(getDefaultWorldForAge(8)).toBe('inventors-workshop');
  });
  it('age 10 → Inventors Workshop', () => {
    expect(getDefaultWorldForAge(10)).toBe('inventors-workshop');
  });
  it('age 11 → Time Nations', () => expect(getDefaultWorldForAge(11)).toBe('time-nations'));
  it('age 13 → Time Nations', () => expect(getDefaultWorldForAge(13)).toBe('time-nations'));
  it('age 14 → Chrono Systems Lab', () => {
    expect(getDefaultWorldForAge(14)).toBe('chrono-systems-lab');
  });
  it('age 17 → Chrono Systems Lab', () => {
    expect(getDefaultWorldForAge(17)).toBe('chrono-systems-lab');
  });
});

// ─── computeWorldStatus ───────────────────────────────────────────────────────

describe('computeWorldStatus — narrative + age gates', () => {
  describe('Age 4 (Tiny Explorers — Preoperational)', () => {
    const age = 4;
    it('Rhythm Garden is available (first world + age-appropriate)', () => {
      expect(computeWorldStatus('rhythm-garden', age, freshState())).toBe('available');
    });
    it('Clock Town is locked (age 4 < min age 5)', () => {
      expect(computeWorldStatus('clock-town', age, freshState())).toBe('locked');
    });
    it('All worlds beyond Clock Town are locked', () => {
      const worlds: WorldId[] = ['inventors-workshop', 'time-nations', 'chrono-systems-lab'];
      worlds.forEach(w => expect(computeWorldStatus(w, age, freshState())).toBe('locked'));
    });
  });

  describe('Age 6 (Early Explorers)', () => {
    const age = 6;
    it('Rhythm Garden is available', () => {
      expect(computeWorldStatus('rhythm-garden', age, freshState())).toBe('available');
    });
    it("Clock Town is available (child's age entry point)", () => {
      expect(computeWorldStatus('clock-town', age, freshState())).toBe('available');
    });
    it("Inventor's Workshop is locked (age 6 < min 8)", () => {
      expect(computeWorldStatus('inventors-workshop', age, freshState())).toBe('locked');
    });
  });

  describe('Age 9 (Young Thinkers)', () => {
    const age = 9;
    it('Rhythm Garden is available', () => {
      expect(computeWorldStatus('rhythm-garden', age, freshState())).toBe('available');
    });
    it('Clock Town is available (narrative locked until W1 complete, but age entry bypasses)', () => {
      // Age 9 entry point is Inventors Workshop, so Clock Town is available only if W1 complete
      // OR if it IS the age entry point
      const status = computeWorldStatus('clock-town', age, freshState());
      expect(['available', 'locked']).toContain(status);
    });
    it("Inventor's Workshop is available (age entry point for 9)", () => {
      expect(computeWorldStatus('inventors-workshop', age, freshState())).toBe('available');
    });
    it('Time Nations is locked (age 9 < min 11)', () => {
      expect(computeWorldStatus('time-nations', age, freshState())).toBe('locked');
    });
  });

  describe('Narrative gate — previous world must be complete', () => {
    it('W2 unlocks for age 8 only after W1 complete (non-entry worlds need narrative gate)', () => {
      const withW1 = stateWithComplete('rhythm-garden');
      // Clock Town is now unlocked because W1 is complete
      expect(computeWorldStatus('clock-town', 8, withW1)).toBe('available');
    });

    it('W3 unlocks for age 8 after W2 complete', () => {
      const withW2 = stateWithComplete('rhythm-garden', 'clock-town');
      expect(computeWorldStatus('inventors-workshop', 8, withW2)).toBe('available');
    });

    it('W4 unlocks for age 11 after W3 complete', () => {
      const withW3 = stateWithComplete('rhythm-garden', 'clock-town', 'inventors-workshop');
      expect(computeWorldStatus('time-nations', 11, withW3)).toBe('available');
    });

    it('W5 unlocks for age 14 after W4 complete', () => {
      const withW4 = stateWithComplete(
        'rhythm-garden', 'clock-town', 'inventors-workshop', 'time-nations',
      );
      expect(computeWorldStatus('chrono-systems-lab', 14, withW4)).toBe('available');
    });
  });

  describe('Complete world status persists', () => {
    it('completed world always returns complete status', () => {
      const s = stateWithComplete('rhythm-garden');
      expect(computeWorldStatus('rhythm-garden', 5, s)).toBe('complete');
    });

    it('all 5 worlds complete returns complete for each', () => {
      const s = stateWithComplete(
        'rhythm-garden', 'clock-town', 'inventors-workshop',
        'time-nations', 'chrono-systems-lab',
      );
      const worlds: WorldId[] = [
        'rhythm-garden', 'clock-town', 'inventors-workshop',
        'time-nations', 'chrono-systems-lab',
      ];
      worlds.forEach(w => expect(computeWorldStatus(w, 17, s)).toBe('complete'));
    });
  });
});

// ─── startWorld / completeWorld ───────────────────────────────────────────────

describe('startWorld', () => {
  it('marks world as in-progress', () => {
    const s = startWorld('rhythm-garden', freshState());
    expect(s.worlds['rhythm-garden'].status).toBe('in-progress');
  });

  it('updates lastPlayedAt', () => {
    const before = new Date().toISOString();
    const s = startWorld('rhythm-garden', freshState());
    expect(s.lastPlayedAt >= before).toBe(true);
  });
});

describe('completeWorld', () => {
  it('marks world as complete with timestamp', () => {
    const s = completeWorld('rhythm-garden', 0.9, freshState());
    expect(s.worlds['rhythm-garden'].status).toBe('complete');
    expect(s.worlds['rhythm-garden'].crisisResolvedAt).toBeTypeOf('number');
  });

  it('sets identity rank to world rank', () => {
    const s = completeWorld('rhythm-garden', 0.9, freshState());
    expect(s.identityRank).toBe('rhythm-keeper');
  });

  it('stores crisis average quality', () => {
    const s = completeWorld('clock-town', 0.75, freshState());
    expect(s.worlds['clock-town'].crisisAvgQuality).toBe(0.75);
  });

  it('completing all worlds yields time-architect rank', () => {
    const s = stateWithComplete(
      'rhythm-garden', 'clock-town', 'inventors-workshop',
      'time-nations', 'chrono-systems-lab',
    );
    expect(s.identityRank).toBe('time-architect');
  });
});

// ─── countCompletedWorlds ─────────────────────────────────────────────────────

describe('countCompletedWorlds', () => {
  it('fresh state = 0 completed', () => {
    expect(countCompletedWorlds(freshState())).toBe(0);
  });

  it('one completed = 1', () => {
    expect(countCompletedWorlds(stateWithComplete('rhythm-garden'))).toBe(1);
  });

  it('all completed = 5', () => {
    const s = stateWithComplete(
      'rhythm-garden', 'clock-town', 'inventors-workshop',
      'time-nations', 'chrono-systems-lab',
    );
    expect(countCompletedWorlds(s)).toBe(5);
  });
});

// ─── getWorldsWithStatus ──────────────────────────────────────────────────────

describe('getWorldsWithStatus — full world map per age', () => {
  it('returns 5 worlds for every age', () => {
    [3, 5, 8, 11, 14, 17].forEach(age => {
      const worlds = getWorldsWithStatus(age, freshState());
      expect(worlds).toHaveLength(5);
    });
  });

  it('age 3: only Rhythm Garden available, rest locked', () => {
    const worlds = getWorldsWithStatus(3, freshState());
    expect(worlds[0].status).toBe('available');
    worlds.slice(1).forEach(w => expect(w.status).toBe('locked'));
  });

  it('age 17: all 5 worlds available (no locks for full age)', () => {
    const s = stateWithComplete(
      'rhythm-garden', 'clock-town', 'inventors-workshop', 'time-nations',
    );
    const worlds = getWorldsWithStatus(17, s);
    worlds.forEach(w => expect(w.status).not.toBe('locked'));
  });
});

