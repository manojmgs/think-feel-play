/**
 * Think-Feel — Engine unit tests.
 *
 * Tests pure domain logic re-exported through engine/index.ts:
 *   - Game phase state machine (reduceGamePhase)
 *   - Defaults (createInitialPlayerStats, initialSkillTotals)
 *   - Mode mapping (mapGameModeToEventMode)
 *   - Unlocked levels (parse, persist, unlock)
 *   - Reflection helper (persistThenReflect)
 */
import { describe, it, expect } from 'vitest';
import {
  initialGamePhase,
  reduceGamePhase,
  createInitialPlayerStats,
  initialSkillTotals,
  mapGameModeToEventMode,
  defaultUnlockedLevels,
  parseUnlockedLevels,
  persistUnlockedLevels,
  unlockLevelInStore,
  persistThenReflect,
} from '../engine';

// ── In-memory storage mock ──────────────────────────────────────────────────

function createMockStorage() {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  };
}

// ── State machine ───────────────────────────────────────────────────────────

describe('reduceGamePhase', () => {
  it('starts in profile', () => {
    expect(initialGamePhase).toBe('profile');
  });

  it('PROFILE_DONE → mode-select', () => {
    expect(reduceGamePhase('profile', { type: 'PROFILE_DONE' })).toBe('mode-select');
  });

  it('ADMIN_DETECTED → admin-login', () => {
    expect(reduceGamePhase('profile', { type: 'ADMIN_DETECTED' })).toBe('admin-login');
  });

  it('MODE_SELECTED routes correctly', () => {
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'think-feel' })).toBe('welcome');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'tower-hanoi' })).toBe('hanoi');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'santa-delivery' })).toBe('santa-delivery');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'yoga-kids' })).toBe('yoga-playing');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'clock-quest' })).toBe('clock-playing');
  });

  it('DIFFICULTY_SELECTED → playing', () => {
    expect(reduceGamePhase('difficulty', { type: 'DIFFICULTY_SELECTED' })).toBe('playing');
  });

  it('GAME_FINISHED → results', () => {
    expect(reduceGamePhase('playing', { type: 'GAME_FINISHED' })).toBe('results');
  });

  it('GO_HOME → mode-select', () => {
    expect(reduceGamePhase('results', { type: 'GO_HOME' })).toBe('mode-select');
  });

  it('unknown event returns same state', () => {
    expect(reduceGamePhase('playing', { type: 'SHOW_SKILLS' })).toBe('skills');
    expect(reduceGamePhase('playing', { type: 'SHOW_LEADERBOARD' })).toBe('leaderboard');
  });
});

// ── Defaults ────────────────────────────────────────────────────────────────

describe('createInitialPlayerStats', () => {
  it('creates stats with the given name', () => {
    const stats = createInitialPlayerStats('Alice');
    expect(stats.name).toBe('Alice');
    expect(stats.score).toBe(0);
    expect(stats.correctAnswers).toBe(0);
    expect(stats.skills).toEqual(initialSkillTotals);
  });
});

describe('initialSkillTotals', () => {
  it('has all four skill categories', () => {
    expect(initialSkillTotals).toHaveProperty('emotion');
    expect(initialSkillTotals).toHaveProperty('logic');
    expect(initialSkillTotals).toHaveProperty('empathy');
    expect(initialSkillTotals).toHaveProperty('problem-solving');
  });

  it('all start at 0', () => {
    for (const val of Object.values(initialSkillTotals)) {
      expect(val).toBe(0);
    }
  });
});

// ── Mode mapping ────────────────────────────────────────────────────────────

describe('mapGameModeToEventMode', () => {
  it('maps known modes', () => {
    expect(mapGameModeToEventMode('think-feel')).toBe('think-feel');
    expect(mapGameModeToEventMode('lego')).toBe('lego');
    expect(mapGameModeToEventMode('tower-hanoi')).toBe('tower-hanoi');
    expect(mapGameModeToEventMode('santa-delivery')).toBe('santa-delivery');
    expect(mapGameModeToEventMode('yoga-kids')).toBe('yoga-kids');
    expect(mapGameModeToEventMode('clock-quest')).toBe('clock-quest');
  });

  it('unknown modes map to "other"', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(mapGameModeToEventMode('nonexistent' as never)).toBe('other');
  });
});

// ── Unlocked levels ─────────────────────────────────────────────────────────

describe('parseUnlockedLevels', () => {
  it('returns defaults for null', () => {
    expect(parseUnlockedLevels(null)).toEqual(defaultUnlockedLevels);
  });

  it('returns defaults for invalid JSON', () => {
    expect(parseUnlockedLevels('{{bad')).toEqual(defaultUnlockedLevels);
  });

  it('normalizes partial payloads', () => {
    const result = parseUnlockedLevels(JSON.stringify({ easy: true }));
    expect(result.easy).toBe(true);
    expect(result.medium).toBe(true); // default
    expect(result.hard).toBe(true);
    expect(result.expert).toBe(true);
  });
});

describe('persistUnlockedLevels', () => {
  it('does not rewrite when identical', () => {
    const storage = createMockStorage();
    const raw = JSON.stringify(defaultUnlockedLevels);
    storage.setItem('thinkfeel_unlocked', raw);

    persistUnlockedLevels(storage, defaultUnlockedLevels);
    expect(storage.store.get('thinkfeel_unlocked')).toBe(raw);
  });
});

describe('unlockLevelInStore', () => {
  it('unlocks a locked level', () => {
    const storage = createMockStorage();
    const prev = { ...defaultUnlockedLevels, hard: false };
    const updated = unlockLevelInStore(storage, prev, 'hard');
    expect(updated.hard).toBe(true);
  });

  it('is idempotent for already-unlocked level', () => {
    const storage = createMockStorage();
    const prev = { ...defaultUnlockedLevels };
    const updated = unlockLevelInStore(storage, prev, 'easy');
    expect(updated).toBe(prev); // same reference
  });
});

// ── Reflection ──────────────────────────────────────────────────────────────

describe('persistThenReflect', () => {
  it('calls persist first, then openReflection', async () => {
    const order: string[] = [];
    const result = await persistThenReflect({
      persist: () => { order.push('persist'); return 'saved'; },
      openReflection: () => { order.push('reflect'); },
    });
    expect(order).toEqual(['persist', 'reflect']);
    expect(result).toBe('saved');
  });

  it('returns persisted value even if reflection throws', async () => {
    const result = await persistThenReflect({
      persist: () => 42,
      openReflection: () => { throw new Error('oops'); },
    });
    expect(result).toBe(42);
  });

  it('works without openReflection callback', async () => {
    const result = await persistThenReflect({
      persist: () => 'done',
    });
    expect(result).toBe('done');
  });
});

