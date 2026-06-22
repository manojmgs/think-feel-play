/**
 * Strategy: Adaptive Difficulty
 *
 * SRP — single responsibility: determine next difficulty level.
 * Extracted from RuleEngine God Class (Phase 2, Step 2.1).
 *
 * Pure logic — no side effects, no I/O, no storage access.
 * Low cyclomatic complexity per method (max 3 branches).
 */

import {
  DIFFICULTY_ORDER,
  type DifficultyLevel,
  type DifficultyRecommendation,
  type PerformanceData,
} from '../types/ruleEngine';

/** Thresholds — extracted as named constants (no magic numbers). */
const MIN_DATA_POINTS = 3;
const MASTERY_MAX_ATTEMPTS = 1.5;
const MASTERY_MIN_EFFICIENCY = 0.9;
const STRUGGLE_MIN_ATTEMPTS = 4;
const STRUGGLE_MAX_EFFICIENCY = 0.5;
const RECENT_WINDOW = 5;

export class AdaptiveDifficultyStrategy {
  /**
   * Determine next difficulty based on recent performance.
   * Core adaptive difficulty algorithm per Rule Engine spec.
   */
  determine(
    currentDifficulty: DifficultyLevel,
    performanceHistory: ReadonlyArray<PerformanceData>,
    age: number,
  ): DifficultyRecommendation {
    if (performanceHistory.length < MIN_DATA_POINTS) {
      return this.continueAt(currentDifficulty, 'Not enough data yet (need 3+ attempts)', 0.5);
    }

    const recent = performanceHistory.slice(-RECENT_WINDOW);
    const avgAttempts = average(recent.map((p) => p.attempts));
    const avgEfficiency = average(recent.map((p) => p.efficiency));

    if (this.isMastery(avgAttempts, avgEfficiency)) {
      return this.levelUp(currentDifficulty, avgEfficiency, avgAttempts, age);
    }

    if (this.isStruggling(avgAttempts, avgEfficiency)) {
      return this.levelDown(currentDifficulty, avgEfficiency, avgAttempts);
    }

    return this.continueAt(
      currentDifficulty,
      `In optimal learning zone (${pct(avgEfficiency)}% efficiency)`,
      0.9,
    );
  }

  /**
   * Get available difficulties based on age and performance.
   * Implements "hide easy for older kids unless struggling" logic.
   */
  getAvailable(age: number, history: ReadonlyArray<PerformanceData>): DifficultyLevel[] {
    if (age <= 7) return this.availableForYoung(history);
    if (age <= 10) return this.availableForMiddle(history);
    if (age <= 13) return this.availableForPreteen(history);
    return this.availableForTeen(history);
  }

  // ── Internal helpers (low cyclomatic complexity) ──

  private isMastery(avgAttempts: number, avgEfficiency: number): boolean {
    return avgAttempts < MASTERY_MAX_ATTEMPTS && avgEfficiency > MASTERY_MIN_EFFICIENCY;
  }

  private isStruggling(avgAttempts: number, avgEfficiency: number): boolean {
    return avgAttempts > STRUGGLE_MIN_ATTEMPTS && avgEfficiency < STRUGGLE_MAX_EFFICIENCY;
  }

  private levelUp(
    current: DifficultyLevel,
    avgEfficiency: number,
    avgAttempts: number,
    age: number,
  ): DifficultyRecommendation {
    const skip = age >= 14 ? 2 : 1;
    const target = nextDifficulty(current, skip);

    if (target === current) {
      return this.continueAt(current, 'Already at highest difficulty — maintaining excellence!', 0.95);
    }

    return {
      recommendation: skip === 2 ? 'skip-ahead' : 'level-up',
      targetDifficulty: target,
      reason: `Demonstrating mastery (${pct(avgEfficiency)}% efficiency, ${avgAttempts.toFixed(1)} avg attempts)`,
      confidence: 0.95,
    };
  }

  private levelDown(
    current: DifficultyLevel,
    avgEfficiency: number,
    avgAttempts: number,
  ): DifficultyRecommendation {
    if (current === 'easy') {
      return {
        recommendation: 'add-scaffolding',
        targetDifficulty: current,
        scaffolding: ['enable-hints-earlier', 'show-examples', 'reduce-options', 'slow-down-prompts'],
        reason: 'Struggling at easy level — adding support',
        confidence: 0.85,
      };
    }

    return {
      recommendation: 'level-down',
      targetDifficulty: prevDifficulty(current),
      reason: `Struggling (${pct(avgEfficiency)}% efficiency, ${avgAttempts.toFixed(1)} avg attempts)`,
      confidence: 0.85,
    };
  }

  private continueAt(d: DifficultyLevel, reason: string, confidence: number): DifficultyRecommendation {
    return { recommendation: 'continue', targetDifficulty: d, reason, confidence };
  }

  // ── Age-band available difficulty lookups (lookup-table, no deep nesting) ──

  private availableForYoung(h: ReadonlyArray<PerformanceData>): DifficultyLevel[] {
    const base: DifficultyLevel[] = ['easy'];
    if (h.length >= 5 && avgEfficiencyForDifficulty(h, 'easy') > 0.85) base.push('medium');
    return base;
  }

  private availableForMiddle(h: ReadonlyArray<PerformanceData>): DifficultyLevel[] {
    const base: DifficultyLevel[] = ['easy', 'medium'];
    if (h.length >= 5 && avgEfficiencyForDifficulty(h, 'medium') > 0.80) base.push('hard');
    return base;
  }

  private availableForPreteen(h: ReadonlyArray<PerformanceData>): DifficultyLevel[] {
    const recentFailures = h.slice(-5).filter((p) => p.efficiency < 0.5).length;
    return recentFailures >= 3 ? ['easy', 'medium', 'hard'] : ['medium', 'hard'];
  }

  private availableForTeen(h: ReadonlyArray<PerformanceData>): DifficultyLevel[] {
    const recentFailures = h.slice(-5).filter((p) => p.efficiency < 0.5).length;
    return recentFailures >= 3 ? ['easy', 'medium', 'hard', 'expert'] : ['hard', 'expert'];
  }
}

// ── Pure utility functions (DRY, no class needed) ──

function average(nums: readonly number[]): number {
  return nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;
}

function pct(ratio: number): number {
  return Math.round(ratio * 100);
}

function nextDifficulty(current: DifficultyLevel, skip: number = 1): DifficultyLevel {
  const idx = DIFFICULTY_ORDER.indexOf(current);
  return DIFFICULTY_ORDER[Math.min(idx + skip, DIFFICULTY_ORDER.length - 1)];
}

function prevDifficulty(current: DifficultyLevel): DifficultyLevel {
  const idx = DIFFICULTY_ORDER.indexOf(current);
  return DIFFICULTY_ORDER[Math.max(idx - 1, 0)];
}

function avgEfficiencyForDifficulty(
  h: ReadonlyArray<PerformanceData>,
  d: DifficultyLevel,
): number {
  const filtered = h.filter((p) => p.difficulty === d).slice(-5);
  return average(filtered.map((p) => p.efficiency));
}

