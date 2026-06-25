// @languagebee-mode
/**
 * LanguageBee — Engine unit tests.
 *
 * Tests pure domain logic re-exported through engine/index.ts:
 *   - Progress repository (load, save, streak, mastery)
 *   - Unlock repository (load, save, unlock transitions)
 *   - Session recording and best accuracy tracking
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  defaultProgressState,
  loadProgressState,
  persistProgressState,
  recordGameSession,
  getBestAccuracyForGame,
  getBestAccuracyByGameType,
  getSessionsForParentDashboard,
  loadSessions,
  type ProgressStoragePort,
} from '../engine';
import {
  defaultUnlockState,
  loadLanguageBeeUnlockState,
  getHighestUnlockedBand,
  recordSessionResultAndMaybeUnlock,
  UNLOCK_REQUIREMENTS,
} from '../engine';

// ── In-memory storage mock ──────────────────────────────────────────────────

function createMockStorage(): ProgressStoragePort & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  };
}

// ── Progress Repository ─────────────────────────────────────────────────────

describe('defaultProgressState', () => {
  it('creates a fresh state with correct profile', () => {
    const state = defaultProgressState('child-1');
    expect(state.profileId).toBe('child-1');
    expect(state.version).toBe(1);
    expect(state.wordsMastered).toBe(0);
    expect(state.totalSessions).toBe(0);
    expect(state.streakDays).toBe(0);
    expect(state.masteredWordIds).toEqual([]);
  });
});

describe('loadProgressState', () => {
  let storage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    storage = createMockStorage();
  });

  it('returns default when no data exists', () => {
    const state = loadProgressState(storage, 'child-1');
    expect(state.profileId).toBe('child-1');
    expect(state.wordsMastered).toBe(0);
  });

  it('restores persisted data', () => {
    const original = defaultProgressState('child-1');
    original.wordsMastered = 5;
    original.totalSessions = 3;
    original.masteredWordIds = ['w1', 'w2', 'w3', 'w4', 'w5'];
    persistProgressState(storage, original);

    const loaded = loadProgressState(storage, 'child-1');
    expect(loaded.wordsMastered).toBe(5);
    expect(loaded.totalSessions).toBe(3);
    expect(loaded.masteredWordIds).toHaveLength(5);
  });

  it('returns default for corrupted data', () => {
    storage.setItem('languagebee_progress_v1:child-1', '{{not json');
    const state = loadProgressState(storage, 'child-1');
    expect(state.wordsMastered).toBe(0);
  });

  it('returns default for wrong profile', () => {
    const original = defaultProgressState('other');
    persistProgressState(storage, original);
    const state = loadProgressState(storage, 'child-1');
    expect(state.profileId).toBe('child-1');
    expect(state.totalSessions).toBe(0);
  });
});

describe('recordGameSession', () => {
  let storage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    storage = createMockStorage();
  });

  it('increments session count', () => {
    const results = makeResults({ gameType: 'flashcard', correctAnswers: 3 });
    const state = recordGameSession(storage, 'child-1', results);
    expect(state.totalSessions).toBe(1);
  });

  it('adds mastered words', () => {
    const results = makeResults({
      gameType: 'flashcard',
      correctAnswers: 3,
      wordsLearned: ['w-apple', 'w-banana'],
    });
    const state = recordGameSession(storage, 'child-1', results);
    expect(state.wordsMastered).toBe(2);
    expect(state.masteredWordIds).toContain('w-apple');
    expect(state.masteredWordIds).toContain('w-banana');
  });

  it('deduplicates mastered words across sessions', () => {
    const r1 = makeResults({ wordsLearned: ['w-apple'] });
    recordGameSession(storage, 'child-1', r1);

    const r2 = makeResults({ wordsLearned: ['w-apple', 'w-cherry'] });
    const state = recordGameSession(storage, 'child-1', r2);
    expect(state.wordsMastered).toBe(2);
  });

  it('persists sessions retrievable later', () => {
    const results = makeResults({ gameType: 'pronunciation' });
    recordGameSession(storage, 'child-1', results);

    const sessions = loadSessions(storage, 'child-1');
    expect(sessions).toHaveLength(1);
    expect(sessions[0].gameType).toBe('pronunciation');
  });
});

describe('getBestAccuracyForGame', () => {
  let storage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    storage = createMockStorage();
  });

  it('returns 0 when no sessions exist', () => {
    expect(getBestAccuracyForGame(storage, 'child-1', 'flashcard')).toBe(0);
  });

  it('returns highest accuracy across sessions', () => {
    recordGameSession(storage, 'child-1', makeResults({ gameType: 'flashcard', accuracyPercent: 60 }));
    recordGameSession(storage, 'child-1', makeResults({ gameType: 'flashcard', accuracyPercent: 85 }));
    recordGameSession(storage, 'child-1', makeResults({ gameType: 'flashcard', accuracyPercent: 70 }));

    expect(getBestAccuracyForGame(storage, 'child-1', 'flashcard')).toBe(85);
  });
});

describe('getBestAccuracyByGameType', () => {
  let storage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    storage = createMockStorage();
  });

  it('returns empty when no sessions', () => {
    expect(getBestAccuracyByGameType(storage, 'child-1')).toEqual({});
  });

  it('tracks best per game type', () => {
    recordGameSession(storage, 'child-1', makeResults({ gameType: 'flashcard', accuracyPercent: 70 }));
    recordGameSession(storage, 'child-1', makeResults({ gameType: 'pronunciation', accuracyPercent: 90 }));
    recordGameSession(storage, 'child-1', makeResults({ gameType: 'flashcard', accuracyPercent: 80 }));

    const best = getBestAccuracyByGameType(storage, 'child-1');
    expect(best['flashcard']).toBe(80);
    expect(best['pronunciation']).toBe(90);
  });
});

describe('getSessionsForParentDashboard', () => {
  let storage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    storage = createMockStorage();
  });

  it('returns empty when no sessions', () => {
    expect(getSessionsForParentDashboard(storage, 'child-1')).toEqual([]);
  });

  it('maps sessions to dashboard format', () => {
    recordGameSession(storage, 'child-1', makeResults({ gameType: 'flashcard' }));
    const dashboard = getSessionsForParentDashboard(storage, 'child-1');
    expect(dashboard).toHaveLength(1);
    expect(dashboard[0].gameType).toBe('languagebee-flashcard');
  });
});

// ── Unlock Repository ───────────────────────────────────────────────────────

describe('defaultUnlockState', () => {
  it('starts with 3-5 band unlocked', () => {
    const state = defaultUnlockState('child-1');
    expect(state.unlockedAgeBands).toEqual(['3-5']);
    expect(state.version).toBe(1);
  });
});

describe('loadLanguageBeeUnlockState', () => {
  let storage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    storage = createMockStorage();
  });

  it('returns default when no data exists', () => {
    const state = loadLanguageBeeUnlockState(storage, 'child-1');
    expect(state.unlockedAgeBands).toEqual(['3-5']);
  });

  it('returns default for corrupted data', () => {
    storage.setItem('languagebee_unlock_v1:child-1', 'garbage');
    const state = loadLanguageBeeUnlockState(storage, 'child-1');
    expect(state.unlockedAgeBands).toEqual(['3-5']);
  });
});

describe('getHighestUnlockedBand', () => {
  it('returns 3-5 for default state', () => {
    const state = defaultUnlockState('child-1');
    expect(getHighestUnlockedBand(state)).toBe('3-5');
  });

  it('returns highest when first 3 bands unlocked', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7', '8-10'];
    expect(getHighestUnlockedBand(state)).toBe('8-10');
  });

  // TEST_BIBLE §5 — All 5 Piaget bands: 3-5, 5-7, 8-10, 11-13, 14-17

  it('returns 11-13 when first 4 bands unlocked', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7', '8-10', '11-13'];
    expect(getHighestUnlockedBand(state)).toBe('11-13');
  });

  it('returns 14-17 when all 5 bands unlocked', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7', '8-10', '11-13', '14-18'];
    expect(getHighestUnlockedBand(state)).toBe('14-18');
  });

  it('returns 5-7 when only first 2 bands unlocked', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7'];
    expect(getHighestUnlockedBand(state)).toBe('6-7');
  });
});

describe('UNLOCK_REQUIREMENTS', () => {
  it('has requirements for each age band', () => {
    expect(UNLOCK_REQUIREMENTS['3-5']).toBeDefined();
    expect(UNLOCK_REQUIREMENTS['6-7']).toBeDefined();
    expect(UNLOCK_REQUIREMENTS['8-10']).toBeDefined();
    expect(UNLOCK_REQUIREMENTS['11-13']).toBeDefined();
    expect(UNLOCK_REQUIREMENTS['14-18']).toEqual([]);
  });

  it('3-5 requires pronunciation to unlock next', () => {
    expect(UNLOCK_REQUIREMENTS['3-5']).toContain('pronunciation');
  });
});

describe('recordSessionResultAndMaybeUnlock', () => {
  let storage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    storage = createMockStorage();
  });

  it('does not unlock when below threshold', () => {
    const state = defaultUnlockState('child-1');
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '3-5',
      gameType: 'pronunciation',
      accuracyPercent: 50,
    });
    expect(next.unlockedAgeBands).toEqual(['3-5']);
  });

  it('unlocks 5-7 from 3-5 when pronunciation threshold reached (≥80%)', () => {
    const state = defaultUnlockState('child-1');
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '3-5',
      gameType: 'pronunciation',
      accuracyPercent: 85,
    });
    expect(next.unlockedAgeBands).toContain('6-7');
  });

  // TEST_BIBLE §5 — Simulate progression through all 5 Piaget bands

  it('unlocks 8-10 from 5-7 when flashcard threshold reached (≥80%)', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7'];
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '6-7',
      gameType: 'flashcard',
      accuracyPercent: 82,
    });
    expect(next.unlockedAgeBands).toContain('8-10');
  });

  it('unlocks 11-13 from 8-10 when meaning-to-word threshold reached (≥80%)', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7', '8-10'];
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '8-10',
      gameType: 'meaning-to-word',
      accuracyPercent: 90,
    });
    expect(next.unlockedAgeBands).toContain('11-13');
  });

  it('unlocks 14-17 from 11-13 when sentence-to-word threshold reached (≥80%)', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7', '8-10', '11-13'];
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '11-13',
      gameType: 'sentence-to-word',
      accuracyPercent: 88,
    });
    expect(next.unlockedAgeBands).toContain('14-18');
  });

  it('14-17 band: no further unlock (highest band — nothing to unlock)', () => {
    const state = defaultUnlockState('child-1');
    state.unlockedAgeBands = ['3-5', '6-7', '8-10', '11-13', '14-18'];
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '14-18',
      gameType: 'sentence-to-word',
      accuracyPercent: 100,
    });
    // 14-17 is already the highest — no new band added
    expect(next.unlockedAgeBands).toEqual(expect.arrayContaining(['3-5', '6-7', '8-10', '11-13', '14-18']));
  });

  it('does NOT unlock if wrong game type is used for band', () => {
    // 3-5 requires pronunciation, NOT flashcard
    const state = defaultUnlockState('child-1');
    const next = recordSessionResultAndMaybeUnlock(storage, state, {
      playedBand: '3-5',
      gameType: 'flashcard',  // wrong game type
      accuracyPercent: 95,
    });
    expect(next.unlockedAgeBands).not.toContain('6-7');
  });
});

// ── Test helpers ────────────────────────────────────────────────────────────

function makeResults(overrides: Partial<{
  gameType: string;
  correctAnswers: number;
  accuracyPercent: number;
  wordsLearned: string[];
}> = {}) {
  return {
    sessionId: `session-${Date.now()}-${Math.random()}`,
    profileId: 'child-1',
    gameType: (overrides.gameType ?? 'flashcard') as import('@pequemente/shared/types/languagebee').LanguageGameType,
    totalQuestions: 5,
    correctAnswers: overrides.correctAnswers ?? 3,
    accuracyPercent: overrides.accuracyPercent ?? 60,
    totalTimeSpent: 120,
    wordsLearned: overrides.wordsLearned ?? [],
    skillProgress: {},
    questionResults: [],
    completedAt: new Date(),
  };
}

