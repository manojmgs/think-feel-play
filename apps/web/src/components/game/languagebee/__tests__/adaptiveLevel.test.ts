// @languagebee-mode
/**
 * LanguageBee — Adaptive CEFR up/down (ZPD outer loop) tests.
 *
 * Covers:
 *   - shouldLevelDown pure thresholds (floor, window, accuracy)
 *   - recordLangSession applies gentle step-down on sustained struggle
 *   - step-down never goes below A1
 *   - level-up still works and is mutually exclusive with level-down
 *   - step-down resets the rolling window (no demotion yo-yo)
 */
import { describe, it, expect } from 'vitest';
import {
  shouldLevelDown,
  shouldLevelUp,
  LEVEL_DOWN_ACCURACY,
  LEVEL_DOWN_CONSECUTIVE_SESSIONS,
  defaultLanguageCEFRProgress,
  CEFR_LEVEL_META,
  CEFR_LEVELS_ORDER,
  type LanguageCEFRProgress,
} from '../types/languageBeeLanguage';
import {
  defaultMultiLangState,
  recordLangSession,
  type LanguageProgressStoragePort,
  type MultiLangProgressState,
} from '../domain/multiLangProgressRepository';

// ── In-memory storage mock ──────────────────────────────────────────────────

function createMockStorage(): LanguageProgressStoragePort & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
  };
}

function progressAt(
  level: LanguageCEFRProgress['currentLevel'],
  accuracies: number[],
): LanguageCEFRProgress {
  // Unlock every level up to and including `level`, derived from the canonical
  // CEFR order (never a hardcoded local array, which drifts when C2 is added).
  const unlockedLevels = CEFR_LEVELS_ORDER.slice(
    0,
    CEFR_LEVELS_ORDER.indexOf(level) + 1,
  ) as LanguageCEFRProgress['unlockedLevels'];
  return {
    ...defaultLanguageCEFRProgress('es'),
    currentLevel: level,
    unlockedLevels,
    recentAccuracies: accuracies,
  };
}

// ── shouldLevelDown ─────────────────────────────────────────────────────────

describe('shouldLevelDown', () => {
  it('never steps down below the A1 floor', () => {
    const struggling = progressAt('A1', [10, 10, 10]);
    expect(shouldLevelDown(struggling)).toBe(false);
  });

  it('requires a full window of sustained struggle', () => {
    const tooFew = progressAt('B1', [10, 10]);
    expect(tooFew.recentAccuracies.length).toBeLessThan(LEVEL_DOWN_CONSECUTIVE_SESSIONS);
    expect(shouldLevelDown(tooFew)).toBe(false);
  });

  it('steps down when the last N sessions are all below the struggle threshold', () => {
    const struggling = progressAt('B1', [35, 30, 38]);
    expect(struggling.recentAccuracies.every(a => a < LEVEL_DOWN_ACCURACY)).toBe(true);
    expect(shouldLevelDown(struggling)).toBe(true);
  });

  it('does NOT step down if any recent session is at/above the threshold', () => {
    const recovering = progressAt('B1', [30, LEVEL_DOWN_ACCURACY, 30]);
    expect(shouldLevelDown(recovering)).toBe(false);
  });

  it('ignores older sessions outside the struggle window', () => {
    // First two are bad but the visible window (last 3) contains a good run.
    const mixed = progressAt('B1', [10, 10, 90, 85, 80]);
    expect(shouldLevelDown(mixed)).toBe(false);
  });
});

// ── recordLangSession adaptive outer loop ───────────────────────────────────

describe('recordLangSession — gentle step-down', () => {
  function seed(level: LanguageCEFRProgress['currentLevel'], accuracies: number[]): {
    storage: ReturnType<typeof createMockStorage>;
    state: MultiLangProgressState;
  } {
    const storage = createMockStorage();
    const base = defaultMultiLangState('child-1', 'es');
    const state: MultiLangProgressState = {
      ...base,
      languageProgress: {
        es: progressAt(level, accuracies),
      },
    };
    return { storage, state };
  }

  it('steps B1 down to A2 after sustained struggle and flags leveledDown', () => {
    // Two prior poor sessions; this session completes the struggle window.
    const { storage, state } = seed('B1', [30, 35]);
    const result = recordLangSession(storage, state, {
      language: 'es',
      cefrLevel: 'B1',
      ageBand: '11-13',
      wordsCorrect: 1,
      accuracyPercent: 20,
    });

    expect(result.leveledDown).toBe(true);
    expect(result.leveledUp).toBe(false);
    expect(result.newLevel).toBe('A2');
    // Window reset so the child gets a clean run at the easier level.
    expect(result.state.languageProgress.es?.recentAccuracies).toEqual([]);
    expect(result.state.languageProgress.es?.wordsAtLevel).toBe(0);
  });

  it('does not step A1 below the floor even when struggling', () => {
    const { storage, state } = seed('A1', [10, 10]);
    const result = recordLangSession(storage, state, {
      language: 'es',
      cefrLevel: 'A1',
      ageBand: '6-7',
      wordsCorrect: 0,
      accuracyPercent: 10,
    });

    expect(result.leveledDown).toBe(false);
    expect(result.newLevel).toBe('A1');
  });

  it('does not step down on a single bad session', () => {
    const { storage, state } = seed('B1', [85, 80]);
    const result = recordLangSession(storage, state, {
      language: 'es',
      cefrLevel: 'B1',
      ageBand: '11-13',
      wordsCorrect: 1,
      accuracyPercent: 20,
    });

    expect(result.leveledDown).toBe(false);
    expect(result.newLevel).toBe('B1');
  });
});

describe('recordLangSession — level-up still works and is mutually exclusive', () => {
  it('levels up on mastery and never also flags leveledDown', () => {
    const storage = createMockStorage();
    const meta = CEFR_LEVEL_META.A1;
    // Enough mastered words + accuracy window just below the final session.
    const primed: LanguageCEFRProgress = {
      ...defaultLanguageCEFRProgress('es'),
      currentLevel: 'A1',
      wordsAtLevel: meta.wordsToMaster, // already met after this session's add
      recentAccuracies: Array(meta.consecutiveSessions - 1).fill(meta.accuracyThreshold + 5),
    };
    const state: MultiLangProgressState = {
      ...defaultMultiLangState('child-1', 'es'),
      languageProgress: { es: primed },
    };

    const result = recordLangSession(storage, state, {
      language: 'es',
      cefrLevel: 'A1',
      ageBand: '6-7',
      wordsCorrect: 5,
      accuracyPercent: meta.accuracyThreshold + 5,
    });

    expect(result.leveledUp).toBe(true);
    expect(result.leveledDown).toBe(false);
    expect(result.newLevel).toBe('A2');
  });

  it('a struggling progress can never simultaneously qualify for level-up', () => {
    const struggling = progressAt('B1', [30, 30, 30]);
    expect(shouldLevelUp(struggling, '11-13')).toBe(false);
    expect(shouldLevelDown(struggling)).toBe(true);
  });
});

// ── C2 reachability (earned promotion ceiling) ──────────────────────────────

describe('C1 → C2 promotion (earned mastery ceiling)', () => {
  function primedAtC1(ageBand: string): LanguageCEFRProgress {
    const meta = CEFR_LEVEL_META.C1;
    return {
      ...defaultLanguageCEFRProgress('es'),
      currentLevel: 'C1',
      unlockedLevels: CEFR_LEVELS_ORDER.slice(0, CEFR_LEVELS_ORDER.indexOf('C1') + 1),
      wordsAtLevel: meta.wordsToMaster,
      recentAccuracies: Array(meta.consecutiveSessions).fill(meta.accuracyThreshold + 5),
      // ageBand unused on the type; kept for readability of the scenario name.
    } as LanguageCEFRProgress & { _band?: string };
  }

  it('promotes a 14-18 learner from C1 to C2 when thresholds are met', () => {
    expect(shouldLevelUp(primedAtC1('14-18'), '14-18')).toBe(true);
  });

  it('does NOT promote an 11-13 learner past their B2 ceiling toward C2/C1', () => {
    // 11-13 cannot even reach C1; a C1-primed progress can never level up for them.
    expect(shouldLevelUp(primedAtC1('11-13'), '11-13')).toBe(false);
  });

  it('recordLangSession applies the C1 → C2 step for a 14-18 learner', () => {
    const storage = createMockStorage();
    const meta = CEFR_LEVEL_META.C1;
    const primed: LanguageCEFRProgress = {
      ...defaultLanguageCEFRProgress('es'),
      currentLevel: 'C1',
      unlockedLevels: CEFR_LEVELS_ORDER.slice(0, CEFR_LEVELS_ORDER.indexOf('C1') + 1),
      wordsAtLevel: meta.wordsToMaster,
      recentAccuracies: Array(meta.consecutiveSessions - 1).fill(meta.accuracyThreshold + 5),
    };
    const state: MultiLangProgressState = {
      ...defaultMultiLangState('teen-1', 'es'),
      languageProgress: { es: primed },
    };

    const result = recordLangSession(storage, state, {
      language: 'es',
      cefrLevel: 'C1',
      ageBand: '14-18',
      wordsCorrect: 5,
      accuracyPercent: meta.accuracyThreshold + 5,
    });

    expect(result.leveledUp).toBe(true);
    expect(result.newLevel).toBe('C2');
    expect(result.state.languageProgress.es?.unlockedLevels).toContain('C2');
  });
});

describe('C2 → C1 gentle demotion (shame-free review)', () => {
  it('steps a struggling C2 learner safely down to C1 without resetting progress destructively', () => {
    const storage = createMockStorage();
    // Two prior poor sessions; this session completes the struggle window.
    const struggling: LanguageCEFRProgress = {
      ...progressAt('C2', [30, 35]),
    };
    const state: MultiLangProgressState = {
      ...defaultMultiLangState('teen-2', 'es'),
      languageProgress: { es: struggling },
    };

    const result = recordLangSession(storage, state, {
      language: 'es',
      cefrLevel: 'C2',
      ageBand: '14-18',
      wordsCorrect: 1,
      accuracyPercent: 20,
    });

    expect(result.leveledDown).toBe(true);
    expect(result.newLevel).toBe('C1');
    // Earned unlocks are preserved (non-destructive) — C2 stays unlocked.
    expect(result.state.languageProgress.es?.unlockedLevels).toContain('C2');
  });
});

describe('per-language isolation', () => {
  it('recording Spanish progress never moves French progress', () => {
    const storage = createMockStorage();
    const base = defaultMultiLangState('child-iso', 'es');
    const state: MultiLangProgressState = {
      ...base,
      startedLanguages: ['es', 'fr'],
      languageProgress: {
        es: defaultLanguageCEFRProgress('es'),
        fr: { ...defaultLanguageCEFRProgress('fr'), currentLevel: 'A1' },
      },
    };
    const frBefore = state.languageProgress.fr;

    const result = recordLangSession(storage, state, {
      language: 'es',
      cefrLevel: 'A1',
      ageBand: '14-18',
      wordsCorrect: 5,
      accuracyPercent: 90,
    });

    // French progress is byte-for-byte identical (no global CEFR carryover).
    expect(result.state.languageProgress.fr).toEqual(frBefore);
    expect(result.state.languageProgress.fr?.currentLevel).toBe('A1');
  });
});
