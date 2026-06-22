import type { DifficultyLevel } from '@/data/contentTemplates';
import type { KeyValueStoragePort } from './ports';

const STORAGE_KEY = 'thinkfeel_unlocked';

export type UnlockedLevels = Record<DifficultyLevel, boolean>;

export const defaultUnlockedLevels: UnlockedLevels = {
  easy: true,
  medium: true,
  hard: true,
  expert: true,
};

function normalizeUnlockedLevels(input: Partial<UnlockedLevels> | null | undefined): UnlockedLevels {
  return {
    ...defaultUnlockedLevels,
    ...(input ?? {}),
  };
}

export function parseUnlockedLevels(raw: string | null): UnlockedLevels {
  if (!raw) return defaultUnlockedLevels;
  try {
    const parsed = JSON.parse(raw) as Partial<UnlockedLevels> | null;
    if (!parsed || typeof parsed !== 'object') return defaultUnlockedLevels;
    return normalizeUnlockedLevels(parsed);
  } catch {
    return defaultUnlockedLevels;
  }
}

export function serializeUnlockedLevels(levels: UnlockedLevels): string {
  return JSON.stringify(levels);
}

export function loadUnlockedLevels(storage: KeyValueStoragePort): UnlockedLevels {
  return parseUnlockedLevels(storage.getItem(STORAGE_KEY));
}

/**
 * Local-first persistence.
 * Writes only when the value actually changes to reduce storage churn.
 */
export function persistUnlockedLevels(storage: KeyValueStoragePort, levels: UnlockedLevels): void {
  const nextRaw = serializeUnlockedLevels(levels);
  const prevRaw = storage.getItem(STORAGE_KEY);
  if (prevRaw === nextRaw) return;
  storage.setItem(STORAGE_KEY, nextRaw);
}

export function unlockLevelInStore(
  storage: KeyValueStoragePort,
  prev: UnlockedLevels,
  level: DifficultyLevel
): UnlockedLevels {
  if (prev[level]) return prev;
  const updated: UnlockedLevels = { ...prev, [level]: true };
  persistUnlockedLevels(storage, updated);
  return updated;
}

/**
 * Convenience wrapper for controllers: keeps state update + persistence together.
 */
export function createUnlockedLevelsRepository(storage: KeyValueStoragePort) {
  return {
    key: STORAGE_KEY,
    defaults: defaultUnlockedLevels,
    load: () => loadUnlockedLevels(storage),
    persist: (levels: UnlockedLevels) => persistUnlockedLevels(storage, levels),
    unlock: (prev: UnlockedLevels, level: DifficultyLevel) => unlockLevelInStore(storage, prev, level),
  };
}
