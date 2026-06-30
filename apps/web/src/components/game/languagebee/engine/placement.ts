// @languagebee-mode
/**
 * LanguageBee — Quick Placement Check (pure engine)
 *
 * Purpose: an older beginner should NOT be forced to start at A1 colours and
 * numbers (quietly shaming), and a child who already knows some words should
 * not be bored. A ~30-second, shame-free self-report places the child at a
 * developmentally honest ZPD starting level.
 *
 * Pedagogy guardrails:
 * - No test / no "correct vs incorrect" framing (Commandment #1). The child
 *   simply self-reports "I know it" vs "new to me".
 * - Only offered where it is meaningful AND age-appropriate: ages 8+ (bands
 *   that can reach B1). Younger children always begin at A1 by design.
 * - Result is always capped to the child's age ceiling and floored at A1.
 * - The placement only sets a STARTING point; real performance (level up/down)
 *   continues to adjust it afterwards.
 */

import {
  AGE_BAND_CEFR_ACCESS,
  CEFR_LEVELS_ORDER,
  getPlacementMaxCEFRLevel,
  isCEFRAtOrBelow,
} from '../types/languageBeeLanguage';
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

/**
 * Placement is only worthwhile (and developmentally appropriate) for age bands
 * that can reach B1 — i.e. ages 8 and up. Younger children always start at A1.
 */
export function isPlacementAgeEligible(ageBand: string): boolean {
  const accessible = AGE_BAND_CEFR_ACCESS[ageBand] ?? [];
  return accessible.includes('B1');
}

/**
 * Returns true when the quick placement check should be offered for this
 * language: the child is old enough AND has truly fresh, un-placed progress.
 */
export function shouldOfferPlacement(
  ageBand: string,
  progress?: LanguageCEFRProgress | null,
): boolean {
  if (!isPlacementAgeEligible(ageBand)) return false;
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
 * Levels eligible for direct PLACEMENT for an age band: the accessible levels
 * capped at the placement ceiling. For 14-18 this stops at C1 — C2 is mastery
 * and must be EARNED through performance, never assigned by the quick check.
 */
function placeableLevels(ageBand: string): CEFRLevel[] {
  const max = getPlacementMaxCEFRLevel(ageBand);
  return (AGE_BAND_CEFR_ACCESS[ageBand] ?? ['A1']).filter((level) =>
    isCEFRAtOrBelow(level, max),
  );
}

/**
 * Builds the ordered probe: one representative word per PLACEABLE CEFR level for
 * the child's age band (A1 → placement ceiling). C2 is never probed because it
 * cannot be placed (only earned). Levels with no content for the band are
 * skipped so the probe never shows an empty card.
 */
export function buildPlacementProbe(
  language: TargetLanguage,
  ageBand: string,
): PlacementProbeItem[] {
  const items: PlacementProbeItem[] = [];
  for (const level of placeableLevels(ageBand)) {
    const word = getWordsByTarget(language, level, ageBand, undefined, 1)[0];
    if (!word) continue;
    const text = word.translations[language]?.word ?? word.english.word;
    items.push({ level, word: text, emoji: word.emoji ?? '✨' });
  }
  return items;
}

/**
 * ZPD start point: the first probed level the child did NOT already know.
 * If they knew everything probed, start at the PLACEMENT ceiling (C1 for 14-18,
 * never C2 — mastery is earned afterward). Always floored at A1.
 */
export function recommendStartingLevel(
  probedLevels: readonly CEFRLevel[],
  knownLevels: ReadonlySet<CEFRLevel>,
  ageBand: string,
): CEFRLevel {
  const ceiling = getPlacementMaxCEFRLevel(ageBand);
  if (probedLevels.length === 0) return 'A1';
  for (const level of probedLevels) {
    if (!knownLevels.has(level)) return level;
  }
  return ceiling;
}

/**
 * Levels unlocked when starting at `startLevel` — every level up to and
 * including it (the child has demonstrably met those earlier rungs).
 */
export function unlockedLevelsForStart(startLevel: CEFRLevel): CEFRLevel[] {
  const idx = CEFR_LEVELS_ORDER.indexOf(startLevel);
  return CEFR_LEVELS_ORDER.slice(0, idx + 1);
}
