// @languagebee-mode
/**
 * LanguageBee — Level-up progress (PURE view-model, single source of truth).
 *
 * Turns a learner's per-language CEFR progress into the numbers a UI needs to
 * answer "how close am I to my next level?" — for BOTH the child home strip and
 * the parent dashboard. No React / DOM / IO / Date / Math.random.
 *
 * Thresholds are NOT redefined here: they are read from `CEFR_LEVEL_META`, the
 * same source `shouldLevelUp()` uses. `isReady` is therefore guaranteed to agree
 * with `shouldLevelUp()` (asserted by tests) — one promotion policy, two readers.
 */
import type { CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';
import { CEFR_LEVEL_META, canAccessCEFRLevel, getNextCEFRLevel } from '../domain/cefr';

export interface LevelUpProgress {
  readonly currentLevel: CEFRLevel;
  /** The level the learner is climbing toward, or null at the age/CEFR ceiling. */
  readonly nextLevel: CEFRLevel | null;
  /** True when no further promotion is possible for this age band. */
  readonly atCeiling: boolean;
  /** True only at the absolute top (C2) — a genuine "champion" state. */
  readonly isMasteryComplete: boolean;
  /** Next CEFR level that exists but is age-locked (unlocks as the child grows). */
  readonly lockedNextLevel: CEFRLevel | null;
  /** Mastered words counted toward this level (clamped to the requirement). */
  readonly wordsDone: number;
  /** Words required to master this level before promotion. */
  readonly wordsNeeded: number;
  /** Words still to master (0 when the word gate is met). */
  readonly wordsRemaining: number;
  /** Word-gate completion, 0–100. */
  readonly wordsPercent: number;
  /** Accuracy % each qualifying session must reach. */
  readonly accuracyTarget: number;
  /** Consecutive qualifying sessions required. */
  readonly sessionsNeeded: number;
  /** Recent sessions already meeting the target (clamped to sessionsNeeded). */
  readonly sessionsQualifying: number;
  /** True when the accuracy gate is fully met. */
  readonly accuracyMet: boolean;
  /** True when the learner qualifies for promotion (parity with shouldLevelUp). */
  readonly isReady: boolean;
}

function percentOf(done: number, needed: number): number {
  if (needed <= 0) return 100;
  return Math.min(100, Math.round((done / needed) * 100));
}

/**
 * Compute the level-up view-model for a learner's progress in one language.
 * `atCeiling` covers both the top level (C2) and an age band whose next level is
 * not yet accessible — in both cases there is nothing left to climb today.
 */
export function getLevelUpProgress(
  progress: LanguageCEFRProgress,
  ageBand: string,
): LevelUpProgress {
  const meta = CEFR_LEVEL_META[progress.currentLevel];
  const next = getNextCEFRLevel(progress.currentLevel);
  const isMasteryComplete = next === null;
  const ageLocked = next !== null && !canAccessCEFRLevel(ageBand, next);
  const atCeiling = isMasteryComplete || ageLocked;

  const wordsNeeded = meta.wordsToMaster;
  const wordsDone = Math.min(progress.wordsAtLevel, wordsNeeded);
  const wordsRemaining = Math.max(0, wordsNeeded - progress.wordsAtLevel);

  const recent = progress.recentAccuracies.slice(-meta.consecutiveSessions);
  const qualifying = recent.filter(acc => acc >= meta.accuracyThreshold).length;
  const accuracyMet =
    recent.length >= meta.consecutiveSessions &&
    recent.every(acc => acc >= meta.accuracyThreshold);

  return {
    currentLevel: progress.currentLevel,
    nextLevel: atCeiling ? null : next,
    atCeiling,
    isMasteryComplete,
    lockedNextLevel: ageLocked ? next : null,
    wordsDone,
    wordsNeeded,
    wordsRemaining,
    wordsPercent: percentOf(wordsDone, wordsNeeded),
    accuracyTarget: meta.accuracyThreshold,
    sessionsNeeded: meta.consecutiveSessions,
    sessionsQualifying: Math.min(qualifying, meta.consecutiveSessions),
    accuracyMet,
    isReady: !atCeiling && wordsRemaining === 0 && accuracyMet,
  };
}
