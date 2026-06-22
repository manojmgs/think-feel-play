/**
 * Strategy: Spaced Repetition
 *
 * Implements a modified Leitner/SM-2 algorithm for skill spacing.
 * Pure logic — no I/O, fully testable.
 *
 * Concept: Skills the child has mastered should be reviewed at increasing
 * intervals. If the child fails a review, the interval resets shorter.
 */

import type { SkillMastery, SpacingConfig } from './types';
import { DEFAULT_SPACING_CONFIG } from './types';

export interface SpacingDecision {
  readonly subSkillId: string;
  readonly dueForReview: boolean;
  readonly overdueness: number;        // >1 = overdue, <1 = not yet due
  readonly nextReviewAt: number;       // epoch ms
}

export class SpacedRepetitionStrategy {
  private readonly config: SpacingConfig;

  constructor(config: Partial<SpacingConfig> = {}) {
    this.config = { ...DEFAULT_SPACING_CONFIG, ...config };
  }

  /**
   * Calculate the next review interval for a skill.
   * Uses exponential spacing with lapse handling.
   */
  calculateInterval(mastery: SkillMastery): number {
    const baseInterval = this.config.minIntervalMs;

    // More consecutive correct → longer spacing
    const factor = Math.pow(this.config.multiplier, mastery.consecutiveCorrect);
    const interval = baseInterval * factor;

    return Math.min(interval, this.config.maxIntervalMs);
  }

  /**
   * Calculate interval after a lapse (wrong answer on review).
   */
  calculateLapseInterval(currentInterval: number): number {
    return Math.max(
      this.config.minIntervalMs,
      currentInterval * this.config.lapseResetFactor,
    );
  }

  /**
   * Get all skills due for review, sorted by most overdue first.
   */
  getDueForReview(
    skills: ReadonlyArray<SkillMastery>,
    now: number,
  ): SpacingDecision[] {
    return skills
      .map((skill) => {
        const interval = this.calculateInterval(skill);
        const nextReviewAt = skill.lastPracticedAt + interval;
        const overdueness = (now - skill.lastPracticedAt) / interval;

        return {
          subSkillId: skill.subSkillId,
          dueForReview: now >= nextReviewAt,
          overdueness,
          nextReviewAt,
        };
      })
      .filter((d) => d.dueForReview)
      .sort((a, b) => b.overdueness - a.overdueness);
  }
}

