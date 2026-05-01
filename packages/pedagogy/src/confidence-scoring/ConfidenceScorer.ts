/**
 * Confidence Scorer — Engine
 *
 * Derives HOW the child answered, beyond just correctness.
 * Two children both correct ≠ same understanding.
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  ResponseMetrics,
  ConfidenceCategory,
  ConfidenceScore,
  ConfidenceComponents,
  ConfidenceThresholds,
} from './types';
import { DEFAULT_CONFIDENCE_THRESHOLDS } from './types';

export class ConfidenceScorer {
  private readonly thresholds: ConfidenceThresholds;

  constructor(thresholds: Partial<ConfidenceThresholds> = {}) {
    this.thresholds = { ...DEFAULT_CONFIDENCE_THRESHOLDS, ...thresholds };
  }

  /** Score a single response's confidence */
  score(metrics: ResponseMetrics): ConfidenceScore {
    const components = this.computeComponents(metrics);
    const value = this.computeValue(components, metrics.correct);
    const category = this.categorize(metrics, value);
    const reasoning = this.explain(category, components);

    return { category, value, reasoning, components };
  }

  /** Batch score a history of responses */
  batchScore(history: readonly ResponseMetrics[]): readonly ConfidenceScore[] {
    return history.map((m) => this.score(m));
  }

  /** Average confidence value from a set of scores */
  averageConfidence(scores: readonly ConfidenceScore[]): number {
    if (scores.length === 0) return 0;
    return scores.reduce((sum, s) => sum + s.value, 0) / scores.length;
  }

  // ── Private ──

  private computeComponents(metrics: ResponseMetrics): ConfidenceComponents {
    return {
      speedScore: this.computeSpeedScore(metrics.responseTimeMs),
      explorationScore: this.computeExplorationScore(metrics.optionsExamined, metrics.totalOptions),
      independenceScore: this.computeIndependenceScore(metrics.hintsUsed),
      decisivenessScore: this.computeDecisivenessScore(metrics.answerChanges),
    };
  }

  private computeSpeedScore(responseTimeMs: number): number {
    const { fastResponseMs, slowResponseMs } = this.thresholds;
    if (responseTimeMs <= fastResponseMs) return 1.0;
    if (responseTimeMs >= slowResponseMs) return 0.2;
    // Linear interpolation between fast and slow
    const range = slowResponseMs - fastResponseMs;
    return 1.0 - 0.8 * ((responseTimeMs - fastResponseMs) / range);
  }

  private computeExplorationScore(examined: number, total: number): number {
    if (total <= 1) return 1.0;
    return Math.min(examined / Math.max(total - 1, 1), 1.0);
  }

  private computeIndependenceScore(hintsUsed: number): number {
    if (hintsUsed === 0) return 1.0;
    if (hintsUsed === 1) return 0.6;
    if (hintsUsed === 2) return 0.3;
    return 0.1;
  }

  private computeDecisivenessScore(answerChanges: number): number {
    if (answerChanges === 0) return 1.0;
    if (answerChanges === 1) return 0.7;
    return Math.max(0.2, 1.0 - answerChanges * 0.3);
  }

  private computeValue(components: ConfidenceComponents, correct: boolean): number {
    const raw =
      components.speedScore * 0.25 +
      components.explorationScore * 0.25 +
      components.independenceScore * 0.25 +
      components.decisivenessScore * 0.25;
    // Correct answers get a boost; incorrect get a penalty
    return correct ? Math.min(raw * 1.2, 1.0) : raw * 0.5;
  }

  private categorize(metrics: ResponseMetrics, value: number): ConfidenceCategory {
    const { confidentThreshold, strugglingThreshold } = this.thresholds;

    if (!metrics.correct) return 'struggling';

    // Lucky-guess check BEFORE confident: fast + low exploration = guessing
    // even if overall value is high (correct boost inflates it)
    if (metrics.optionsExamined <= 1 && metrics.responseTimeMs < this.thresholds.fastResponseMs) {
      return 'lucky-guess';
    }

    if (value >= confidentThreshold) return 'confident-correct';
    return 'confused-correct';
  }

  private explain(category: ConfidenceCategory, components: ConfidenceComponents): string {
    switch (category) {
      case 'confident-correct':
        return 'Answered correctly with good exploration and independence — true mastery.';
      case 'lucky-guess':
        return 'Answered quickly with minimal exploration — may be guessing.';
      case 'confused-correct':
        return 'Got it right but showed hesitation — knowledge is forming.';
      case 'struggling':
        return 'Having difficulty — needs scaffolding or easier challenge.';
    }
  }
}

