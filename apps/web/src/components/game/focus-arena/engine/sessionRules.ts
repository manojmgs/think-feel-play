/**
 * Focus Arena — Session Rules & Adaptive Promotion/Demotion.
 *
 * Mirrors Think-Feel sessionRules + Logic Detectives difficulty patterns.
 *
 * @module focus-arena/engine/sessionRules
 */

import type { AgeBand } from '@pequemente/pedagogy';
import type { ExecSubSkillId } from '../types/core';
import type { QualityRank } from './evaluator';

/* ── Session limits ───────────────────────────────────────────────────── */

export const SESSION_MAX_CHALLENGES: Record<AgeBand, number> = {
  '3-5': 3,
  '6-7': 4,
  '8-10': 5,
  '11-13': 5,
  '14-18': 6,
};

/* ── Exec difficulty levels ───────────────────────────────────────────── */

/** 0 = basic (single-step), 1 = sequencing (multi-step), 2 = planning (dependencies). */
export type ExecLevel = 0 | 1 | 2;

const LEVEL_MIN_AGE: Record<ExecLevel, number> = { 0: 3, 1: 6, 2: 9 };

const PROMO_STREAK = 3;
const DEMO_STREAK = 2;
const SUB_SKILL_COOLDOWN = 2;

/* ── Types ────────────────────────────────────────────────────────────── */

export interface ExecSessionState {
  readonly currentLevel: ExecLevel;
  readonly consecutiveGood: number;
  readonly consecutiveStruggling: number;
  readonly recentSubSkills: readonly ExecSubSkillId[];
  readonly completedSetIds: readonly string[];
  readonly challengesThisSession: number;
}

export interface ExecAdaptiveDecision {
  readonly action: 'stay' | 'promote' | 'demote' | 'add-scaffold';
  readonly nextLevel: ExecLevel;
  readonly reason: string;
}

/* ── Adaptive logic ───────────────────────────────────────────────────── */

export function decideAdaptation(
  state: ExecSessionState,
  latestRank: QualityRank,
  playerAge: number,
): ExecAdaptiveDecision {
  const { currentLevel, consecutiveGood, consecutiveStruggling } = state;

  if (latestRank <= 1) {
    const newStreak = consecutiveGood + 1;
    if (newStreak >= PROMO_STREAK && currentLevel < 2) {
      const nextLevel = (currentLevel + 1) as ExecLevel;
      if (playerAge >= LEVEL_MIN_AGE[nextLevel]) {
        return { action: 'promote', nextLevel, reason: `${PROMO_STREAK} consecutive good decisions` };
      }
    }
  }

  if (latestRank >= 3) {
    const newStreak = consecutiveStruggling + 1;
    if (newStreak >= DEMO_STREAK) {
      if (currentLevel > 0) {
        return { action: 'demote', nextLevel: (currentLevel - 1) as ExecLevel, reason: `${DEMO_STREAK} consecutive struggling` };
      }
      return { action: 'add-scaffold', nextLevel: currentLevel, reason: 'Lowest level — adding scaffold' };
    }
  }

  return { action: 'stay', nextLevel: currentLevel, reason: 'Within expected range' };
}

/* ── Sub-skill rotation ───────────────────────────────────────────────── */

export function filterByRotation(
  candidates: readonly ExecSubSkillId[],
  recent: readonly ExecSubSkillId[],
): ExecSubSkillId[] {
  const cooldown = new Set(recent.slice(-SUB_SKILL_COOLDOWN));
  const filtered = candidates.filter((s) => !cooldown.has(s));
  return filtered.length > 0 ? filtered : [...candidates];
}

export function isSetCompleted(setId: string, completed: readonly string[]): boolean {
  return completed.includes(setId);
}

export function shouldMarkSetComplete(results: readonly QualityRank[]): boolean {
  if (results.length < 5) return false;
  return results.reduce((a, b) => a + b, 0) / results.length <= 1;
}

