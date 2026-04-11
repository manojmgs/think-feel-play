/**
 * Strategy: Pattern Detection
 *
 * SRP — detects thinking patterns from recent performance data.
 * Extracted from RuleEngine God Class (Phase 2, Step 2.1).
 *
 * Pure logic — no side effects.
 * Per ARCHITECT.md §8: Reflection gates trigger after N failed attempts.
 */

import type { PerformanceData, DetectedPattern } from '../types/ruleEngine';

const MIN_DATA_POINTS = 5;
const RUSHING_PLANNING_THRESHOLD_MS = 10_000;
const RUSHING_FAILURE_THRESHOLD = 0.6;
const SYSTEMATIC_THRESHOLD = 0.7;
const QUICK_CHOICE_MS = 3_000;
const GUESSING_QUICK_MIN = 4;
const GUESSING_LOW_EXAM_MIN = 3;

export class PatternDetectionStrategy {
  /**
   * Detect thinking patterns from recent actions.
   * Returns an array — may contain 0..N patterns.
   */
  detect(recentActions: ReadonlyArray<PerformanceData>): DetectedPattern[] {
    if (recentActions.length < MIN_DATA_POINTS) return [];

    const recent = recentActions.slice(-MIN_DATA_POINTS);
    const patterns: DetectedPattern[] = [];

    const rushing = this.detectRushing(recent);
    if (rushing) patterns.push(rushing);

    const systematic = this.detectSystematic(recent);
    if (systematic) patterns.push(systematic);

    const guessing = this.detectGuessing(recent);
    if (guessing) patterns.push(guessing);

    return patterns;
  }

  // ── Each detector is a simple, focused function ──

  private detectRushing(recent: ReadonlyArray<PerformanceData>): DetectedPattern | null {
    const avgPlanning = avg(recent.map((a) => a.planningTime));
    const failureRate = recent.filter((a) => !a.correct).length / recent.length;

    if (avgPlanning < RUSHING_PLANNING_THRESHOLD_MS && failureRate >= RUSHING_FAILURE_THRESHOLD) {
      return {
        type: 'rushing',
        confidence: 0.85,
        intervention: 'reflection-gate',
        message: "You've been choosing quickly. Let's compare fast vs careful planning.",
        milestone: false,
      };
    }
    return null;
  }

  private detectSystematic(recent: ReadonlyArray<PerformanceData>): DetectedPattern | null {
    const systematicCount = recent.filter(
      (a) => a.optionsExamined >= a.totalOptions - 1,
    ).length;

    if (systematicCount / recent.length >= SYSTEMATIC_THRESHOLD) {
      return {
        type: 'systematic-comparison',
        confidence: 0.9,
        message: "You're now systematically comparing options before deciding — great planning skill!",
        milestone: true,
      };
    }
    return null;
  }

  private detectGuessing(recent: ReadonlyArray<PerformanceData>): DetectedPattern | null {
    const quickChoices = recent.filter((a) => a.planningTime < QUICK_CHOICE_MS);
    const lowExamination = recent.filter((a) => a.optionsExamined <= 1);

    if (quickChoices.length >= GUESSING_QUICK_MIN && lowExamination.length >= GUESSING_LOW_EXAM_MIN) {
      return {
        type: 'random-guessing',
        confidence: 0.8,
        intervention: 'pause-and-think',
        message: 'Try taking more time to think about each choice before selecting.',
        milestone: false,
      };
    }
    return null;
  }
}

function avg(nums: readonly number[]): number {
  return nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;
}

