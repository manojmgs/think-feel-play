/**
 * Score Aggregator
 *
 * Aggregates metrics across multiple dimensions:
 * - Combines individual metrics into category scores
 * - Calculates overall child performance
 * - Compares home vs classroom performance
 * - Generates class-wide analytics
 *
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import {
  GameResult,
  ChildMetrics,
  CognitiveMetrics,
  EQMetrics,
  BehavioralMetrics,
  EnvironmentComparison,
  ClassAnalytics,
  PercentileDistribution,
  MetricWeights,
  DEFAULT_WEIGHTS,
  DateRange,
  Environment,
  Trend,
} from './types';
import { MetricsCalculator, metricsCalculator } from './MetricsCalculator';

// ============================================================================
// SCORE AGGREGATOR CLASS
// ============================================================================

export class ScoreAggregator {
  private calculator: MetricsCalculator;
  private weights: MetricWeights;

  constructor(calculator: MetricsCalculator = metricsCalculator, weights: MetricWeights = DEFAULT_WEIGHTS) {
    this.calculator = calculator;
    this.weights = weights;
  }

  /**
   * Calculate complete metrics for a child
   */
  calculateChildMetrics(
    childId: string,
    results: GameResult[],
    dateRange?: DateRange
  ): ChildMetrics {
    const cognitive = this.calculator.calculateCognitiveMetrics(results, dateRange);
    const eq = this.calculator.calculateEQMetrics(results, dateRange);
    const behavioral = this.calculator.calculateBehavioralMetrics(results, dateRange);

    // Calculate overall score using category weights
    const overallScore =
      cognitive.overall.score * this.weights.categories.cognitive +
      eq.overall.score * this.weights.categories.eq +
      behavioral.overall.score * this.weights.categories.behavioral;

    // Determine overall trend
    const overallTrend = this.aggregateTrends([
      cognitive.overall.trend,
      eq.overall.trend,
      behavioral.overall.trend,
    ]);

    return {
      childId,
      calculatedAt: Date.now(),
      cognitive,
      eq,
      behavioral,
      overallScore: Math.round(overallScore),
      overallTrend,
    };
  }

  /**
   * Calculate metrics separately for home and classroom environments
   */
  calculateEnvironmentMetrics(
    childId: string,
    results: GameResult[],
    dateRange?: DateRange
  ): { home: ChildMetrics | null; classroom: ChildMetrics | null } {
    const homeResults = results.filter(r => r.environment === 'home');
    const classroomResults = results.filter(r => r.environment === 'classroom');

    return {
      home: homeResults.length > 0
        ? this.calculateChildMetrics(childId, homeResults, dateRange)
        : null,
      classroom: classroomResults.length > 0
        ? this.calculateChildMetrics(childId, classroomResults, dateRange)
        : null,
    };
  }

  /**
   * Compare performance between home and classroom environments
   */
  compareEnvironments(
    childId: string,
    results: GameResult[],
    dateRange?: DateRange
  ): EnvironmentComparison {
    const { home, classroom } = this.calculateEnvironmentMetrics(childId, results, dateRange);

    // Calculate differences (classroom - home)
    const differences = {
      cognitive: this.calculateDifference(
        classroom?.cognitive.overall.score,
        home?.cognitive.overall.score
      ),
      eq: this.calculateDifference(
        classroom?.eq.overall.score,
        home?.eq.overall.score
      ),
      behavioral: this.calculateDifference(
        classroom?.behavioral.overall.score,
        home?.behavioral.overall.score
      ),
      overall: this.calculateDifference(
        classroom?.overallScore,
        home?.overallScore
      ),
    };

    // Generate insights based on differences
    const insights = this.generateEnvironmentInsights(differences, home, classroom);

    return {
      childId,
      calculatedAt: Date.now(),
      homeMetrics: home,
      classroomMetrics: classroom,
      differences,
      insights,
    };
  }

  /**
   * Calculate class-wide analytics for a teacher
   */
  calculateClassAnalytics(
    teacherId: string,
    studentsData: { childId: string; results: GameResult[] }[],
    dateRange?: DateRange
  ): ClassAnalytics {
    const studentMetrics = studentsData.map(({ childId, results }) =>
      this.calculateChildMetrics(childId, results, dateRange)
    );

    // Filter to only students with data
    const validMetrics = studentMetrics.filter(m => m.overallScore > 0);

    // Calculate active students (played in last 7 days)
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const activeStudents = studentsData.filter(({ results }) =>
      results.some(r => r.timestamp > sevenDaysAgo)
    ).length;

    // Calculate average scores
    const averageScores = {
      cognitive: this.safeAverage(validMetrics.map(m => m.cognitive.overall.score)),
      eq: this.safeAverage(validMetrics.map(m => m.eq.overall.score)),
      behavioral: this.safeAverage(validMetrics.map(m => m.behavioral.overall.score)),
      overall: this.safeAverage(validMetrics.map(m => m.overallScore)),
    };

    // Calculate distributions
    const distributions = {
      cognitive: this.calculatePercentileDistribution(
        validMetrics.map(m => m.cognitive.overall.score)
      ),
      eq: this.calculatePercentileDistribution(
        validMetrics.map(m => m.eq.overall.score)
      ),
      behavioral: this.calculatePercentileDistribution(
        validMetrics.map(m => m.behavioral.overall.score)
      ),
    };

    // Find top performers
    const sortedByScore = [...validMetrics].sort((a, b) => b.overallScore - a.overallScore);
    const topPerformers = sortedByScore.slice(0, 5).map(m => ({
      childId: m.childId,
      score: m.overallScore,
    }));

    // Find students needing attention
    const needsAttention = this.identifyNeedsAttention(validMetrics);

    return {
      teacherId,
      calculatedAt: Date.now(),
      totalStudents: studentsData.length,
      activeStudents,
      averageScores,
      distributions,
      topPerformers,
      needsAttention,
    };
  }

  /**
   * Aggregate scores from multiple children (for parent with multiple kids)
   */
  aggregateChildrenScores(
    childrenMetrics: ChildMetrics[]
  ): {
    averageScores: { cognitive: number; eq: number; behavioral: number; overall: number };
    combined: ChildMetrics | null;
  } {
    if (childrenMetrics.length === 0) {
      return {
        averageScores: { cognitive: 0, eq: 0, behavioral: 0, overall: 0 },
        combined: null,
      };
    }

    const averageScores = {
      cognitive: this.safeAverage(childrenMetrics.map(m => m.cognitive.overall.score)),
      eq: this.safeAverage(childrenMetrics.map(m => m.eq.overall.score)),
      behavioral: this.safeAverage(childrenMetrics.map(m => m.behavioral.overall.score)),
      overall: this.safeAverage(childrenMetrics.map(m => m.overallScore)),
    };

    // For combined, we return the first child's structure with averaged values
    // This is a simplified approach - in real scenarios you might want more complex merging
    const combined = childrenMetrics.length > 0 ? {
      ...childrenMetrics[0],
      childId: 'combined',
      overallScore: Math.round(averageScores.overall),
    } : null;

    return { averageScores, combined };
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  /**
   * Calculate percentile distribution from a list of scores
   */
  private calculatePercentileDistribution(scores: number[]): PercentileDistribution {
    if (scores.length === 0) {
      return { p10: 0, p25: 0, p50: 0, p75: 0, p90: 0, min: 0, max: 0 };
    }

    const sorted = [...scores].sort((a, b) => a - b);
    const n = sorted.length;

    const percentile = (p: number): number => {
      const index = Math.ceil((p / 100) * n) - 1;
      return sorted[Math.max(0, Math.min(n - 1, index))];
    };

    return {
      p10: Math.round(percentile(10)),
      p25: Math.round(percentile(25)),
      p50: Math.round(percentile(50)),
      p75: Math.round(percentile(75)),
      p90: Math.round(percentile(90)),
      min: Math.round(sorted[0]),
      max: Math.round(sorted[n - 1]),
    };
  }

  /**
   * Calculate difference between two optional values
   */
  private calculateDifference(classroom?: number, home?: number): number {
    if (classroom === undefined && home === undefined) return 0;
    if (classroom === undefined) return -100; // Only home data
    if (home === undefined) return 100; // Only classroom data
    return Math.round(classroom - home);
  }

  /**
   * Generate insights based on environment comparison
   */
  private generateEnvironmentInsights(
    differences: { cognitive: number; eq: number; behavioral: number; overall: number },
    home: ChildMetrics | null,
    classroom: ChildMetrics | null
  ): string[] {
    const insights: string[] = [];

    if (!home && !classroom) {
      insights.push('No performance data available yet.');
      return insights;
    }

    if (!home) {
      insights.push('Only classroom data available. Home performance not tracked.');
      return insights;
    }

    if (!classroom) {
      insights.push('Only home data available. Child has not completed classroom assignments.');
      return insights;
    }

    // Analyze differences
    if (differences.overall > 10) {
      insights.push('Performs better in classroom environment (+' + differences.overall + ' points).');
    } else if (differences.overall < -10) {
      insights.push('Performs better at home (' + differences.overall + ' points vs classroom).');
    } else {
      insights.push('Consistent performance across home and classroom environments.');
    }

    // Specific category insights
    if (Math.abs(differences.cognitive) > 15) {
      insights.push(
        differences.cognitive > 0
          ? 'Cognitive skills stronger in structured classroom setting.'
          : 'Cognitive skills stronger in relaxed home environment.'
      );
    }

    if (Math.abs(differences.eq) > 15) {
      insights.push(
        differences.eq > 0
          ? 'Social-emotional engagement higher during school activities.'
          : 'Emotional expression more natural at home.'
      );
    }

    if (Math.abs(differences.behavioral) > 15) {
      insights.push(
        differences.behavioral > 0
          ? 'Better focus and persistence in classroom.'
          : 'More relaxed but engaged behavior at home.'
      );
    }

    return insights;
  }

  /**
   * Identify students who need attention
   */
  private identifyNeedsAttention(
    metrics: ChildMetrics[]
  ): { childId: string; reason: string }[] {
    const needsAttention: { childId: string; reason: string }[] = [];

    metrics.forEach(m => {
      // Low overall score
      if (m.overallScore < 40) {
        needsAttention.push({
          childId: m.childId,
          reason: 'Overall score below 40%',
        });
        return;
      }

      // Declining trend
      if (m.overallTrend === 'declining') {
        needsAttention.push({
          childId: m.childId,
          reason: 'Performance declining over time',
        });
        return;
      }

      // Specific area of concern
      if (m.cognitive.overall.score < 30) {
        needsAttention.push({
          childId: m.childId,
          reason: 'Cognitive skills need support',
        });
        return;
      }

      if (m.eq.overall.score < 30) {
        needsAttention.push({
          childId: m.childId,
          reason: 'Emotional intelligence development needed',
        });
        return;
      }

      if (m.behavioral.overall.score < 30) {
        needsAttention.push({
          childId: m.childId,
          reason: 'Behavioral metrics indicate low engagement',
        });
        return;
      }
    });

    return needsAttention;
  }

  /**
   * Aggregate multiple trends into one
   */
  private aggregateTrends(trends: Trend[]): Trend {
    const counts = { improving: 0, stable: 0, declining: 0 };
    trends.forEach(t => counts[t]++);

    if (counts.improving > counts.declining + counts.stable) return 'improving';
    if (counts.declining > counts.improving + counts.stable) return 'declining';
    return 'stable';
  }

  /**
   * Safe average that handles empty arrays
   */
  private safeAverage(values: number[]): number {
    if (values.length === 0) return 0;
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  }

  /**
   * Update weights for score aggregation
   */
  setWeights(weights: MetricWeights): void {
    this.weights = weights;
  }
}

// Export singleton instance
export const scoreAggregator = new ScoreAggregator();
