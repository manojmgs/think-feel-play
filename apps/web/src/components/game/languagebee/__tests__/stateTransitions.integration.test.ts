// @languagebee-mode
/**
 * LanguageBee — State Transition Integration Tests (TEST_BIBLE §2 — File #3)
 *
 * Simulates complete learning journeys for all 5 Piaget age bands.
 * Tests the full unlock progression, session recording, and state persistence.
 *
 * TEST_BIBLE Rule 2: Simulate full journey for ages 4, 6, 9, 12, 16
 * TEST_BIBLE Rule 7: State must survive JSON round-trip
 * TEST_BIBLE §5:    All 5 Piaget bands MUST be represented
 *
 * Piaget bands:
 *   Age  4 → '3-5'   Preoperational
 *   Age  6 → '5-7'   Pre→Concrete
 *   Age  9 → '8-10'  Concrete Operational
 *   Age 12 → '11-13' Concrete→Formal
 *   Age 16 → '14-17' Formal Operational
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  defaultProgressState,
  loadProgressState,
  persistProgressState,
  recordGameSession,
  loadSessions,
  type ProgressStoragePort,
} from '../engine';
import {
  defaultUnlockState,
  loadLanguageBeeUnlockState,
  persistLanguageBeeUnlockState,
  getHighestUnlockedBand,
  UNLOCK_REQUIREMENTS,
  recordSessionResultAndMaybeUnlock,
} from '../engine';
import type { AgeBand } from '@pequemente/shared/types/languagebee';

// ── In-memory storage ──────────────────────────────────────────────────────

function createStorage(): ProgressStoragePort & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  };
}

// ── Age Band Helpers ───────────────────────────────────────────────────────

/** TEST_BIBLE Rule 2 — representative age per Piaget stage */
const PIAGET_REPRESENTATIVES: Array<{ age: number; band: AgeBand }> = [
  { age: 4,  band: '3-5'   },
  { age: 6,  band: '5-7'   },
  { age: 9,  band: '8-10'  },
  { age: 12, band: '11-13' },
  { age: 16, band: '14-17' },
];

/** All 5 bands in progression order */
const ALL_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

// ─────────────────────────────────────────────────────────────────────────────
// 1. DEFAULT STATE — correct initial state per band
// ─────────────────────────────────────────────────────────────────────────────

describe('Default state — initial values (all 5 bands)', () => {
  PIAGET_REPRESENTATIVES.forEach(({ age, band }) => {
    it(`Age ${age} (band "${band}"): starts at 3-5 band (unlock progression begins at 3-5)`, () => {
      const unlock = defaultUnlockState(`child-${age}`);
      expect(unlock.unlockedAgeBands).toEqual(['3-5']);
      // version must be present for TEST_BIBLE Rule 7 (JSON round-trip)
      expect(unlock.version).toBe(1);
    });

    it(`Age ${age} (band "${band}"): progress starts at 0 words / 0 sessions`, () => {
      const progress = defaultProgressState(`child-${age}`);
      expect(progress.wordsMastered).toBe(0);
      expect(progress.totalSessions).toBe(0);
      expect(progress.streakDays).toBe(0);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. STATE SERIALIZATION — TEST_BIBLE Rule 7 (JSON round-trip)
// ─────────────────────────────────────────────────────────────────────────────

describe('State serialization — JSON round-trip (TEST_BIBLE Rule 7)', () => {
  let storage: ReturnType<typeof createStorage>;

  beforeEach(() => {
    storage = createStorage();
  });

  it('progress state survives JSON serialize + deserialize', () => {
    const original = defaultProgressState('child-rt');
    original.wordsMastered = 7;
    original.totalSessions = 4;
    original.masteredWordIds = ['w-1', 'w-2', 'w-3', 'w-4', 'w-5', 'w-6', 'w-7'];
    persistProgressState(storage, original);

    const restored = loadProgressState(storage, 'child-rt');
    expect(restored.version).toBeGreaterThanOrEqual(1);
    expect(restored.wordsMastered).toBe(7);
    expect(restored.totalSessions).toBe(4);
    expect(restored.masteredWordIds).toHaveLength(7);
  });

  it('unlock state survives JSON serialize + deserialize', () => {
    const original = defaultUnlockState('child-rt');
    original.unlockedAgeBands = ['3-5', '5-7', '8-10'];
    persistLanguageBeeUnlockState(storage, original);

    const restored = loadLanguageBeeUnlockState(storage, 'child-rt');
    expect(restored.version).toBe(1);
    expect(restored.unlockedAgeBands).toContain('8-10');
    expect(restored.unlockedAgeBands).toHaveLength(3);
  });

  it('corrupted storage returns default (graceful degradation)', () => {
    storage.setItem('languagebee_unlock_v1:child-rt', 'not-json{{');
    const restored = loadLanguageBeeUnlockState(storage, 'child-rt');
    expect(restored.unlockedAgeBands).toEqual(['3-5']);
    expect(restored.version).toBe(1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. FULL JOURNEY — complete unlock progression across all 5 bands
//    TEST_BIBLE Rule 2: Simulate full journey per age band
// ─────────────────────────────────────────────────────────────────────────────

describe('Full unlock journey — all 5 bands (TEST_BIBLE Rule 2)', () => {
  let storage: ReturnType<typeof createStorage>;

  beforeEach(() => {
    storage = createStorage();
  });

  it('complete progression: 3-5 → 5-7 → 8-10 → 11-13 → 14-17 (sequential unlock)', () => {
    let state = defaultUnlockState('child-journey');

    // Step 1: 3-5 → 5-7 (requires pronunciation ≥ 80%)
    state = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '3-5',
      gameType: 'pronunciation',
      accuracyPercent: 85,
    });
    expect(state.unlockedAgeBands).toContain('5-7');
    expect(getHighestUnlockedBand(state)).toBe('5-7');

    // Step 2: 5-7 → 8-10 (requires flashcard ≥ 80%)
    state = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '5-7',
      gameType: 'flashcard',
      accuracyPercent: 83,
    });
    expect(state.unlockedAgeBands).toContain('8-10');
    expect(getHighestUnlockedBand(state)).toBe('8-10');

    // Step 3: 8-10 → 11-13 (requires meaning-to-word ≥ 80%)
    state = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '8-10',
      gameType: 'meaning-to-word',
      accuracyPercent: 90,
    });
    expect(state.unlockedAgeBands).toContain('11-13');
    expect(getHighestUnlockedBand(state)).toBe('11-13');

    // Step 4: 11-13 → 14-17 (requires sentence-to-word ≥ 80%)
    state = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '11-13',
      gameType: 'sentence-to-word',
      accuracyPercent: 88,
    });
    expect(state.unlockedAgeBands).toContain('14-17');
    expect(getHighestUnlockedBand(state)).toBe('14-17');

    // All 5 bands unlocked
    expect(state.unlockedAgeBands).toHaveLength(5);
    ALL_BANDS.forEach(band => {
      expect(state.unlockedAgeBands, `Band "${band}" should be unlocked`).toContain(band);
    });
  });

  it('progression BLOCKED if accuracy below 80% threshold at each step', () => {
    let state = defaultUnlockState('child-blocked');

    // Try to unlock 5-7 with low accuracy
    state = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '3-5',
      gameType: 'pronunciation',
      accuracyPercent: 75, // below 80%
    });
    expect(state.unlockedAgeBands).not.toContain('5-7');
    expect(getHighestUnlockedBand(state)).toBe('3-5');
  });

  it('progression BLOCKED if wrong game type used for band', () => {
    const state = defaultUnlockState('child-wronggame');
    // 3-5 requires pronunciation, using flashcard should NOT unlock
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '3-5',
      gameType: 'flashcard',
      accuracyPercent: 100,
    });
    expect(next.unlockedAgeBands).not.toContain('5-7');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. SESSION ACCUMULATION — words mastered across sessions
// ─────────────────────────────────────────────────────────────────────────────

describe('Session accumulation — all 5 Piaget representatives (TEST_BIBLE Rule 2)', () => {
  PIAGET_REPRESENTATIVES.forEach(({ age, band }) => {
    it(`Age ${age} (band "${band}"): records session + words accumulate correctly`, () => {
      const storage = createStorage();
      const wordsThisSession = [`w-${band}-1`, `w-${band}-2`, `w-${band}-3`];

      const state = recordGameSession(storage, `child-${age}`, {
        sessionId: `sess-${age}-1`,
        profileId: `child-${age}`,
        gameType: 'flashcard',
        totalQuestions: 5,
        correctAnswers: 4,
        accuracyPercent: 80,
        totalTimeSpent: 120,
        wordsLearned: wordsThisSession,
        skillProgress: {},
        questionResults: [],
        completedAt: new Date(),
      });

      expect(state.totalSessions).toBe(1);
      expect(state.wordsMastered).toBe(3);
      wordsThisSession.forEach(id => {
        expect(state.masteredWordIds).toContain(id);
      });
    });

    it(`Age ${age} (band "${band}"): sessions are persisted and reloadable`, () => {
      const storage = createStorage();
      recordGameSession(storage, `child-${age}`, {
        sessionId: `sess-${age}-reload`,
        profileId: `child-${age}`,
        gameType: 'meaning-to-word',
        totalQuestions: 5,
        correctAnswers: 5,
        accuracyPercent: 100,
        totalTimeSpent: 90,
        wordsLearned: [],
        skillProgress: {},
        questionResults: [],
        completedAt: new Date(),
      });

      const sessions = loadSessions(storage, `child-${age}`);
      expect(sessions).toHaveLength(1);
      expect(sessions[0].gameType).toBe('meaning-to-word');
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. UNLOCK REQUIREMENTS — all 5 bands have correct requirements
// ─────────────────────────────────────────────────────────────────────────────

describe('UNLOCK_REQUIREMENTS — complete for all 5 bands (AGE_COGNITIVE_PROFILES §1)', () => {
  it('covers all 5 age bands', () => {
    ALL_BANDS.forEach(band => {
      expect(
        UNLOCK_REQUIREMENTS[band],
        `UNLOCK_REQUIREMENTS missing entry for band "${band}"`,
      ).toBeDefined();
    });
  });

  it('3-5 requires pronunciation (hear-first for youngest learners)', () => {
    expect(UNLOCK_REQUIREMENTS['3-5']).toContain('pronunciation');
  });

  it('5-7 requires flashcard (word matching — concrete operations beginning)', () => {
    expect(UNLOCK_REQUIREMENTS['5-7']).toContain('flashcard');
  });

  it('8-10 requires meaning-to-word (recall — concrete operational)', () => {
    expect(UNLOCK_REQUIREMENTS['8-10']).toContain('meaning-to-word');
  });

  it('11-13 requires sentence-to-word (comprehension in context — formal operations emerging)', () => {
    expect(UNLOCK_REQUIREMENTS['11-13']).toContain('sentence-to-word');
  });

  it('14-17 has empty requirements (highest band — no further unlock)', () => {
    expect(UNLOCK_REQUIREMENTS['14-17']).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. CROSS-PROFILE ISOLATION — sessions never bleed between profiles
// ─────────────────────────────────────────────────────────────────────────────

describe('Cross-profile isolation (no data leakage)', () => {
  it('two profiles at same band have separate session counts', () => {
    const storage = createStorage();

    // Profile A plays 3 sessions
    for (let i = 0; i < 3; i++) {
      recordGameSession(storage, 'profile-A', {
        sessionId: `sess-A-${i}`,
        profileId: 'profile-A',
        gameType: 'flashcard',
        totalQuestions: 5,
        correctAnswers: 4,
        accuracyPercent: 80,
        totalTimeSpent: 60,
        wordsLearned: [],
        skillProgress: {},
        questionResults: [],
        completedAt: new Date(),
      });
    }

    // Profile B plays 1 session
    recordGameSession(storage, 'profile-B', {
      sessionId: 'sess-B-0',
      profileId: 'profile-B',
      gameType: 'pronunciation',
      totalQuestions: 5,
      correctAnswers: 3,
      accuracyPercent: 60,
      totalTimeSpent: 45,
      wordsLearned: [],
      skillProgress: {},
      questionResults: [],
      completedAt: new Date(),
    });

    const progressA = loadProgressState(storage, 'profile-A');
    const progressB = loadProgressState(storage, 'profile-B');

    expect(progressA.totalSessions).toBe(3);
    expect(progressB.totalSessions).toBe(1);
  });

  it('unlock state is separate per profile', () => {
    const storage = createStorage();
    const stateA = defaultUnlockState('profile-A');
    stateA.unlockedAgeBands = ['3-5', '5-7', '8-10'];
    persistLanguageBeeUnlockState(storage, stateA);

    const stateB = defaultUnlockState('profile-B');
    // Profile B only at 3-5
    persistLanguageBeeUnlockState(storage, stateB);

    const loadedA = loadLanguageBeeUnlockState(storage, 'profile-A');
    const loadedB = loadLanguageBeeUnlockState(storage, 'profile-B');

    expect(loadedA.unlockedAgeBands).toContain('8-10');
    expect(loadedB.unlockedAgeBands).toEqual(['3-5']);
  });
});

