import { describe, expect, it } from 'vitest';
import type { KeyValueStoragePort } from '../ports';
import {
  defaultUnlockedLevels,
  parseUnlockedLevels,
  persistUnlockedLevels,
  unlockLevelInStore,
} from '../unlockedLevelsRepository';

type Store = Record<string, string | undefined>;

function createMemoryStorage(initial: Store = {}): KeyValueStoragePort & { store: Store } {
  const store: Store = { ...initial };
  return {
    store,
    getItem: (k) => store[k] ?? null,
    setItem: (k, v) => {
      store[k] = v;
    },
    removeItem: (k) => {
      delete store[k];
    },
  };
}

describe('unlockedLevelsRepository (local-first)', () => {
  it('parses null/invalid JSON to defaults', () => {
    expect(parseUnlockedLevels(null)).toEqual(defaultUnlockedLevels);
    expect(parseUnlockedLevels('not-json')).toEqual(defaultUnlockedLevels);
  });

  it('normalizes partial payloads', () => {
    expect(parseUnlockedLevels(JSON.stringify({ easy: true }))).toEqual({
      ...defaultUnlockedLevels,
      easy: true,
    });
  });

  it('does not rewrite storage when identical', () => {
    const storage = createMemoryStorage({ thinkfeel_unlocked: JSON.stringify(defaultUnlockedLevels) });
    const before = storage.store.thinkfeel_unlocked;
    persistUnlockedLevels(storage, defaultUnlockedLevels);
    expect(storage.store.thinkfeel_unlocked).toBe(before);
  });

  it('unlock is idempotent', () => {
    const storage = createMemoryStorage();
    const prev = { ...defaultUnlockedLevels, hard: false };

    const updated = unlockLevelInStore(storage, prev, 'hard');
    expect(updated.hard).toBe(true);

    const updated2 = unlockLevelInStore(storage, updated, 'hard');
    expect(updated2).toBe(updated); // same reference if no change
  });
});
