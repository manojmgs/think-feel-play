// @languagebee-mode
/**
 * LanguageBee — Quick Placement Check (pure engine)
 *
 * Purpose: a learner should NOT be forced to start at A1 colours and numbers
 * (quietly shaming), and someone who already knows some words should
 * not be bored. A ~30-second, shame-free self-report helps select an
 * evidence-informed ZPD starting level.
 *
 * Pedagogy guardrails:
 * - No test / no "correct vs incorrect" framing (Commandment #1). The child
 *   simply self-reports "I know it" vs "new to me".
 * - Available at every age; age-specific presentation remains outside this
 *   eligibility decision.
 * - C2 is not directly placed: the quick self-report cannot establish mastery.
 * - The placement only sets a STARTING point; real performance (level up/down)
 *   continues to adjust it afterwards.
 */

import {
  CEFR_LEVELS_ORDER,
} from '../domain/cefr';
import type {
  CEFRLevel,
  TargetLanguage,
  LanguageCEFRProgress,
} from '../types/languageBeeLanguage';
import { getWordsByTarget } from '../data/words/index';

/** A single self-report item shown during placement (one per CEFR level). */
export interface PlacementProbeItem {
  readonly level: CEFRLevel;
  readonly word: string;
  readonly emoji: string;
}

const PLACEMENT_LEVELS = CEFR_LEVELS_ORDER.slice(0, -1);

/**
 * Compatibility helper: placement is available at every age band.
 */
export function isPlacementAgeEligible(_ageBand: string): boolean {
  return true;
}

/**
 * Returns true when the quick placement check should be offered for fresh,
 * un-placed progress.
 */
export function shouldOfferPlacement(
  _ageBand: string,
  progress?: LanguageCEFRProgress | null,
): boolean {
  if (!progress) return false;
  if (progress.placementDone) return false;
  return (
    progress.currentLevel === 'A1' &&
    progress.unlockedLevels.length <= 1 &&
    progress.wordsAtLevel === 0 &&
    progress.recentAccuracies.length === 0
  );
}

/**
 * Levels eligible for direct placement. C2 is reserved for evidence-based
 * promotion, not this brief self-report.
 */
function placeableLevels(): CEFRLevel[] {
  return [...PLACEMENT_LEVELS];
}

/**
 * Builds one representative word per authored placement level. C2 is not
 * probed because this brief self-report cannot establish mastery.
 */
export function buildPlacementProbe(
  language: TargetLanguage,
  ageBand: string,
): PlacementProbeItem[] {
  const items: PlacementProbeItem[] = [];
  for (const level of placeableLevels()) {
    const word = getWordsByTarget(language, level, ageBand, undefined, 1)[0];
    if (!word) continue;
    const text = word.translations[language]?.word ?? word.english.word;
    items.push({ level, word: text, emoji: word.emoji ?? '✨' });
  }
  return items;
}

/**
 * ZPD start point: the first probed level the child did NOT already know.
 * If they knew everything probed, start at the highest probed level. C2 is
 * excluded even when supplied by a legacy caller.
 */
export function recommendStartingLevel(
  probedLevels: readonly CEFRLevel[],
  knownLevels: ReadonlySet<CEFRLevel>,
  _ageBand: string,
): CEFRLevel {
  const placeable = probedLevels.filter((level) => level !== 'C2');
  if (placeable.length === 0) return 'A1';
  for (const level of placeable) {
    if (!knownLevels.has(level)) return level;
  }
  return placeable[placeable.length - 1] ?? 'A1';
}

/**
 * Levels unlocked when starting at `startLevel`, capped below C2 because this
 * brief self-report cannot establish mastery.
 */
export function unlockedLevelsForStart(startLevel: CEFRLevel): CEFRLevel[] {
  const idx = CEFR_LEVELS_ORDER.indexOf(startLevel);
  return CEFR_LEVELS_ORDER.slice(0, Math.min(idx, PLACEMENT_LEVELS.length - 1) + 1);
}
