/**
 * Strategy: Age Band Advisor
 *
 * SRP — cross-age-band adaptive recommendations.
 * Extracted from RuleEngine God Class (Phase 2, Step 2.1).
 *
 * Depends on AdaptiveDifficultyStrategy (Strategy → Strategy composition).
 * Pure logic — no I/O.
 */

import { AdaptiveDifficultyStrategy } from './AdaptiveDifficultyStrategy';
import type {
  DifficultyLevel,
  PerformanceData,
  AgeBandRecommendation,
  AdaptiveRecommendation,
} from '../types/ruleEngine';

const AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;
const MIN_DATA_POINTS = 5;

export class AgeBandAdvisor {
  constructor(private readonly difficulty: AdaptiveDifficultyStrategy) {}

  /**
   * Main entry point — comprehensive adaptive recommendation.
   */
  recommend(
    childAge: number,
    performanceHistory: ReadonlyArray<PerformanceData>,
  ): AdaptiveRecommendation {
    const initialLevel = this.getStartingDifficulty(childAge);

    if (performanceHistory.length === 0) {
      return {
        action: 'continue',
        targetAgeBand: initialLevel.ageBand,
        targetDifficulty: initialLevel.difficulty,
        reason: initialLevel.reason,
        message: `Starting ${childAge}-year-old at ${initialLevel.ageBand} age band, ${initialLevel.difficulty} difficulty`,
      };
    }

    const currentAgeBand = this.ageBandForAge(childAge);
    const currentDifficulty = performanceHistory[performanceHistory.length - 1].difficulty;

    // Check mastery (level up)
    const diffRec = this.difficulty.determine(currentDifficulty, performanceHistory, childAge);

    if (diffRec.recommendation === 'level-up' || diffRec.recommendation === 'skip-ahead') {
      return {
        action: 'level-up',
        targetAgeBand: currentAgeBand,
        targetDifficulty: diffRec.targetDifficulty,
        reason: diffRec.reason,
        message: `🎉 Great progress! Moving to ${diffRec.targetDifficulty} difficulty`,
      };
    }

    // Check struggling (might need younger age band)
    const crossAge = this.recommendForStruggling(
      childAge, currentAgeBand, currentDifficulty, performanceHistory,
    );

    if (crossAge.recommendation === 'younger-age-band') {
      return {
        action: 'change-age-band',
        targetAgeBand: crossAge.targetAgeBand,
        targetDifficulty: crossAge.targetDifficulty,
        reason: crossAge.reason,
        message: `📚 Let's try some ${crossAge.targetAgeBand} content at ${crossAge.targetDifficulty} level to build confidence`,
      };
    }

    if (crossAge.recommendation === 'add-scaffolding') {
      return {
        action: 'add-scaffolding',
        targetAgeBand: currentAgeBand,
        targetDifficulty: 'easy',
        reason: crossAge.reason,
        message: `💪 Let's add extra support and guidance to help you succeed`,
      };
    }

    return {
      action: 'continue',
      targetAgeBand: currentAgeBand,
      targetDifficulty: currentDifficulty,
      reason: 'Performance is appropriate for current level',
      message: `Keep going! You're doing great at this level`,
    };
  }

  /**
   * Get starting difficulty for a new child profile.
   */
  getStartingDifficulty(age: number): { ageBand: string; difficulty: DifficultyLevel; reason: string } {
    const ageBand = this.ageBandForAge(age);

    // Lookup table — replaces nested if/else (lower cyclomatic complexity)
    const startMap: Record<string, { difficulty: DifficultyLevel; reason: string }> = {
      '3-5':   { difficulty: 'easy',   reason: 'Young children start with simple, foundational content' },
      '5-7':   { difficulty: 'easy',   reason: 'Building confidence with age-appropriate easy content' },
      '8-10':  { difficulty: 'easy',   reason: 'Starting at easy to assess baseline, will quickly adapt' },
      '11-13': { difficulty: 'medium', reason: 'Preteens start at medium with option to adjust' },
      '14-17': { difficulty: 'medium', reason: 'Teens start at medium, adapt to hard/expert based on performance' },
    };

    const entry = startMap[ageBand] ?? startMap['8-10'];
    return { ageBand, ...entry };
  }

  /**
   * Cross-age-band recommendation for struggling children.
   */
  recommendForStruggling(
    childAge: number,
    currentAgeBand: string,
    currentDifficulty: DifficultyLevel,
    history: ReadonlyArray<PerformanceData>,
  ): AgeBandRecommendation {
    if (history.length < MIN_DATA_POINTS) {
      return this.continueRec(currentAgeBand, currentDifficulty, 'Not enough performance data yet', 0.5);
    }

    const recent = history.slice(-MIN_DATA_POINTS);
    const avgAttempts = avg(recent.map((p) => p.attempts));
    const avgEfficiency = avg(recent.map((p) => p.efficiency));
    const failureRate = recent.filter((p) => !p.correct).length / recent.length;

    // Doing well
    if (avgEfficiency >= 0.7 && avgAttempts <= 2) {
      return this.continueRec(currentAgeBand, currentDifficulty, `Good progress at age ${currentAgeBand} level`, 0.9);
    }

    // Mild struggling — easier difficulty, same age band
    if (avgEfficiency >= 0.4 && avgEfficiency < 0.7 && currentDifficulty !== 'easy') {
      return {
        recommendation: 'easier-same-age',
        targetAgeBand: currentAgeBand,
        targetDifficulty: this.prevDifficultyOf(currentDifficulty),
        reason: `Needs easier content at ${currentAgeBand} level`,
        confidence: 0.85,
      };
    }

    // Severe struggling — drop to younger age band
    if (avgEfficiency < 0.4 || failureRate >= 0.6 || avgAttempts > 4) {
      const prevBand = this.previousAgeBand(currentAgeBand);

      if (!prevBand) {
        return {
          recommendation: 'add-scaffolding',
          targetAgeBand: currentAgeBand,
          targetDifficulty: 'easy',
          reason: 'At youngest age band — adding maximum support',
          confidence: 0.8,
        };
      }

      return {
        recommendation: 'younger-age-band',
        targetAgeBand: prevBand,
        targetDifficulty: 'hard',
        reason: `Age ${currentAgeBand} content too advanced — trying ${prevBand} content at harder level`,
        confidence: 0.9,
      };
    }

    return this.continueRec(currentAgeBand, currentDifficulty, 'Performance within acceptable range', 0.7);
  }

  // ── Pure helpers ──

  ageBandForAge(age: number): string {
    if (age <= 5) return '3-5';
    if (age <= 7) return '5-7';
    if (age <= 10) return '8-10';
    if (age <= 13) return '11-13';
    return '14-17';
  }

  private previousAgeBand(current: string): string | null {
    const idx = AGE_BANDS.indexOf(current as typeof AGE_BANDS[number]);
    return idx <= 0 ? null : AGE_BANDS[idx - 1];
  }

  private prevDifficultyOf(d: DifficultyLevel): DifficultyLevel {
    const order: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
    return order[Math.max(order.indexOf(d) - 1, 0)];
  }

  private continueRec(
    band: string, diff: DifficultyLevel, reason: string, confidence: number,
  ): AgeBandRecommendation {
    return { recommendation: 'continue', targetAgeBand: band, targetDifficulty: diff, reason, confidence };
  }
}

function avg(nums: readonly number[]): number {
  return nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;
}

