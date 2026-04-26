/**
 * Santa's Delivery — Personal best tracking.
 *
 * MODULE_BIBLE.md Commandment #6: "Compare only to past self."
 * NEVER show leaderboards or peer comparisons. NEVER persist points.
 *
 * Stores per-(profile, level) best `overallEfficiency` in localStorage.
 * Returns whether the new attempt beats the prior best.
 *
 * Pure helpers — no React. SSR-safe (no-op when window is absent).
 */

const STORAGE_PREFIX = 'santa_best_';

const safeWindow = (): Window | null =>
  typeof window === 'undefined' ? null : window;

const keyFor = (profileId: string, levelId: string): string =>
  `${STORAGE_PREFIX}${profileId}_${levelId}`;

/**
 * @returns previous best efficiency for this (profile, level), or null.
 */
export const getPersonalBest = (
  profileId: string,
  levelId: string,
): number | null => {
  const w = safeWindow();
  if (!w) return null;
  try {
    const raw = w.localStorage.getItem(keyFor(profileId, levelId));
    if (raw === null) return null;
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
};

export interface PersonalBestComparison {
  readonly previousBest: number | null;
  readonly isNewPersonalBest: boolean;
}

/**
 * Compare a new efficiency to the stored best and persist if higher.
 * Only updates storage when `completed` is true — incomplete deliveries
 * never count as a "best" (Commandment #6: progress is real progress).
 */
export const recordPersonalBest = (
  profileId: string,
  levelId: string,
  newEfficiency: number,
  completed: boolean,
): PersonalBestComparison => {
  const previousBest = getPersonalBest(profileId, levelId);
  if (!completed) {
    return { previousBest, isNewPersonalBest: false };
  }
  const isNewPersonalBest =
    previousBest === null || newEfficiency > previousBest;
  if (isNewPersonalBest) {
    const w = safeWindow();
    try {
      w?.localStorage.setItem(keyFor(profileId, levelId), String(newEfficiency));
    } catch {
      // localStorage may be disabled; silently ignore — we already
      // returned the comparison result for the UI.
    }
  }
  return { previousBest, isNewPersonalBest };
};

/**
 * Read the recent qualityRanks for a profile (last N completions of any
 * Santa level). Used by `shouldTriggerReflectionGate`.
 */
const RANKS_KEY = 'santa_recent_ranks_';
const RANK_HISTORY_LIMIT = 5;

export const recordRecentRank = (
  profileId: string,
  rank: 0 | 1 | 2 | 3,
): readonly (0 | 1 | 2 | 3)[] => {
  const w = safeWindow();
  const existing = readRecentRanks(profileId);
  const next = [...existing, rank].slice(-RANK_HISTORY_LIMIT);
  try {
    w?.localStorage.setItem(`${RANKS_KEY}${profileId}`, JSON.stringify(next));
  } catch {
    /* noop */
  }
  return next;
};

export const readRecentRanks = (
  profileId: string,
): readonly (0 | 1 | 2 | 3)[] => {
  const w = safeWindow();
  if (!w) return [];
  try {
    const raw = w.localStorage.getItem(`${RANKS_KEY}${profileId}`);
    if (!raw) return [];
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return [];
    return arr.filter((r): r is 0 | 1 | 2 | 3 =>
      r === 0 || r === 1 || r === 2 || r === 3,
    );
  } catch {
    return [];
  }
};

