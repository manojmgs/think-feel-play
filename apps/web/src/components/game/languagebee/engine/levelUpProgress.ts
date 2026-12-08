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
import { CEFR_LEVEL_META, getNextCEFRLevel } from '../domain/cefr';

export interface LevelUpProgress {
  readonly currentLevel: CEFRLevel;
  /** The next CEFR learning level, or null when already at C2. */
  readonly nextLevel: CEFRLevel | null;
  /** True only when already at C2. */
  readonly atCeiling: boolean;
  /** True only when the current learning level is C2; not a proficiency claim. */
  readonly isAtHighestLevel: boolean;
  /** @deprecated This view model does not establish demonstrated CEFR mastery. */
  readonly isMasteryComplete: boolean;
  /** @deprecated CEFR access is independent of age and this is always null. */
  readonly lockedNextLevel: CEFRLevel | null;
  /** Practice words counted toward this level (clamped to the requirement). */
  readonly wordsDone: number;
  /** Practice words required by the existing level-up threshold. */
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
 * `atCeiling` is true only at C2. Promotion readiness is based on the existing
 * practice evidence thresholds, independently of age.
 */
export function getLevelUpProgress(
  progress: LanguageCEFRProgress,
  _ageBand: string,
): LevelUpProgress {
  const meta = CEFR_LEVEL_META[progress.currentLevel];
  const next = getNextCEFRLevel(progress.currentLevel);
  const isAtHighestLevel = next === null;
  const atCeiling = isAtHighestLevel;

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
    isAtHighestLevel,
    isMasteryComplete: false,
    lockedNextLevel: null,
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
