/**
 * Creative Lab — Session Rules & Adaptive Promotion/Demotion.
 *
 * Mirrors Think-Feel sessionRules.ts pattern:
 *   - Session max questions per age band
 *   - Sub-skill rotation (no same sub-skill back-to-back)
 *   - Promotion: qualityRank 0 or 1 on 3 consecutive → increase creative level
 *   - Demotion:  qualityRank 3 on 2 consecutive → decrease creative level, add scaffold
 *   - Cross-session continuity: track set mastery, never repeat completed sets
 *
 * @module creative-lab/engine/sessionRules
 */

import type { AgeBand } from '@pequemente/pedagogy';
import type { CreativeLevel, CreativeSubSkillId } from '../types/core';
import type { QualityRank } from './evaluator';

/* ── Session limits ───────────────────────────────────────────────────── */

/** Maximum prompts per session, by age band. Source: AGE_COGNITIVE_PROFILES.md */
export const SESSION_MAX_PROMPTS: Record<AgeBand, number> = {
  '3-5': 3,
  '6-7': 4,
  '8-10': 5,
  '11-13': 5,
  '14-18': 6,
};

/** Minimum seconds between same sub-skill re-appearance (rotation rule). */
const SUB_SKILL_COOLDOWN = 2;

/* ── Adaptive promotion / demotion ────────────────────────────────────── */

/** Number of consecutive good results needed to promote. */
const PROMO_STREAK = 3;

/** Number of consecutive struggling results needed to demote. */
const DEMO_STREAK = 2;

export interface SessionStateSnapshot {
  readonly currentLevel: CreativeLevel;
  readonly consecutiveGood: number;      // qualityRank 0 or 1
  readonly consecutiveStruggling: number; // qualityRank 3
  readonly recentSubSkills: readonly CreativeSubSkillId[];
  readonly completedSetIds: readonly string[];
  readonly promptsThisSession: number;
}

export interface AdaptiveDecision {
  readonly action: 'stay' | 'promote' | 'demote' | 'add-scaffold';
  readonly nextLevel: CreativeLevel;
  readonly reason: string;
}

/**
 * After each prompt, decide whether to promote, demote, or stay.
 * Pure function. No I/O.
 */
export function decideAdaptation(
  state: SessionStateSnapshot,
  latestRank: QualityRank,
  playerAge: number,
): AdaptiveDecision {
  const { currentLevel, consecutiveGood, consecutiveStruggling } = state;

  // Promotion check
  if (latestRank <= 1) {
    const newStreak = consecutiveGood + 1;
    if (newStreak >= PROMO_STREAK && currentLevel < 2) {
      const nextLevel = (currentLevel + 1) as CreativeLevel;
      // Age-gate: don't promote if age doesn't qualify
      if (playerAge >= levelMinAge(nextLevel)) {
        return { action: 'promote', nextLevel, reason: `${PROMO_STREAK} consecutive good results` };
      }
    }
  }

  // Demotion check
  if (latestRank >= 3) {
    const newStreak = consecutiveStruggling + 1;
    if (newStreak >= DEMO_STREAK) {
      if (currentLevel > 0) {
        const nextLevel = (currentLevel - 1) as CreativeLevel;
        return { action: 'demote', nextLevel, reason: `${DEMO_STREAK} consecutive struggling results` };
      }
      return { action: 'add-scaffold', nextLevel: currentLevel, reason: 'Already at lowest level — adding scaffold' };
    }
  }

  return { action: 'stay', nextLevel: currentLevel, reason: 'Within expected range' };
}

/** Level min ages — matches gating.ts LEVEL_MIN_AGE. */
function levelMinAge(level: CreativeLevel): number {
  const map: Record<CreativeLevel, number> = { 0: 3, 1: 5, 2: 7 };
  return map[level];
}

/* ── Sub-skill rotation ───────────────────────────────────────────────── */

/** Filter out recently-used sub-skills (cooldown rule). */
export function filterByRotation(
  candidates: readonly CreativeSubSkillId[],
  recentSubSkills: readonly CreativeSubSkillId[],
): CreativeSubSkillId[] {
  const cooldownSet = new Set(recentSubSkills.slice(-SUB_SKILL_COOLDOWN));
  const filtered = candidates.filter((s) => !cooldownSet.has(s));
  return filtered.length > 0 ? filtered : [...candidates]; // fallback: ignore cooldown
}

/* ── Cross-session continuity ─────────────────────────────────────────── */

/** Check if a question set is already mastered. */
export function isSetCompleted(setId: string, completedSetIds: readonly string[]): boolean {
  return completedSetIds.includes(setId);
}

/** Mark a set as mastered after all 5 questions completed with avg qualityRank <= 1. */
export function shouldMarkSetComplete(
  setId: string,
  setResults: readonly QualityRank[],
): boolean {
  if (setResults.length < 5) return false;
  const avg = setResults.reduce((a, b) => a + b, 0) / setResults.length;
  return avg <= 1;
}

