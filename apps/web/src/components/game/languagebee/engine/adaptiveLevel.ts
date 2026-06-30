// @languagebee-mode
/**
 * LanguageBee — Adaptive CEFR engine (ZPD outer loop, PURE).
 *
 * Decides level-up (earned promotion) and gentle level-down (struggle
 * protection) from a learner's per-language progress. No React / DOM / IO /
 * Date / Math.random — deterministic and unit-testable.
 *
 * Extracted from `types/languageBeeLanguage.ts`: behaviour now lives in the
 * engine layer and depends on the CEFR domain policy (`domain/cefr.ts`), instead
 * of being buried in a types module. The types module re-exports these for
 * backward compatibility.
 */
import type { CEFRLevel, TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';
import {
  CEFR_LEVEL_META,
  CEFR_LEVELS_ORDER,
  canAccessCEFRLevel,
  getNextCEFRLevel,
} from '../domain/cefr';

/** Fresh progress for a language the learner has just started (A1 floor). */
export function defaultLanguageCEFRProgress(language: TargetLanguage): LanguageCEFRProgress {
  return {
    language,
    currentLevel: 'A1',
    unlockedLevels: ['A1'],
    wordsAtLevel: 0,
    masteryScore: 0,
    recentAccuracies: [],
    lastPlayedIso: null,
  };
}

// ── Level-up (earned promotion) ───────────────────────────────────────────────

/**
 * Returns true if the given progress state qualifies for level-up.
 * Called after every session result is recorded.
 *
 * Promotion target = the next canonical level, gated by age accessibility. For
 * 14-18 this reaches C2 (the promotion ceiling); younger bands stop at their
 * lower access ceiling. C2 is therefore EARNED here, never placed.
 */
export function shouldLevelUp(
  progress: LanguageCEFRProgress,
  ageBand: string,
): boolean {
  const meta = CEFR_LEVEL_META[progress.currentLevel];

  const nextLevel = getNextCEFRLevel(progress.currentLevel);
  if (!nextLevel || !canAccessCEFRLevel(ageBand, nextLevel)) return false;

  if (progress.wordsAtLevel < meta.wordsToMaster) return false;

  const recent = progress.recentAccuracies.slice(-meta.consecutiveSessions);
  if (recent.length < meta.consecutiveSessions) return false;

  return recent.every(acc => acc >= meta.accuracyThreshold);
}

// ── Gentle level-down (ZPD protection) ───────────────────────────────────────

/**
 * Sustained-struggle thresholds for a gentle CEFR step-down.
 *
 * Pedagogy (PEDAGOGY_REFERENCE / instructions §12): keep the child in the
 * Zone of Proximal Development (~60–80% success). When a child sits far below
 * that band for several sessions, the level is *too hard* — staying there only
 * produces repeated failure and shame. We step DOWN one CEFR level (never below
 * the A1 floor) so the child rebuilds confidence before climbing again.
 *
 * The outer loop is intentionally SLOW and asymmetric: stepping down needs
 * sustained struggle (3 sessions), while in-session softening (inner loop)
 * handles short-term wobble. This avoids demotion "yo-yo".
 */
export const LEVEL_DOWN_ACCURACY = 40;
export const LEVEL_DOWN_CONSECUTIVE_SESSIONS = 3;

/**
 * Returns true if the child has struggled enough to warrant a gentle step-down.
 * Never demotes below A1. Lower CEFR levels are always age-accessible, so no
 * age-band check is required (unlike level-up).
 *
 * Shame-free contract: the caller MUST NOT surface "you dropped a level" copy.
 * The step-down is silent — the child simply sees easier, winnable words.
 */
export function shouldLevelDown(progress: LanguageCEFRProgress): boolean {
  const currentIdx = CEFR_LEVELS_ORDER.indexOf(progress.currentLevel);
  if (currentIdx <= 0) return false; // already at the A1 floor

  const recent = progress.recentAccuracies.slice(-LEVEL_DOWN_CONSECUTIVE_SESSIONS);
  if (recent.length < LEVEL_DOWN_CONSECUTIVE_SESSIONS) return false;

  return recent.every(acc => acc < LEVEL_DOWN_ACCURACY);
}
