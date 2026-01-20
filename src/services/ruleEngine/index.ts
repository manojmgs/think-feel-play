/**
 * Rule Engine - Main Export
 *
 * A comprehensive rule engine for calculating and displaying child performance
 * across cognitive, emotional, and behavioral dimensions.
 *
 * Features:
 * - Calculate individual metric scores from game results
 * - Aggregate scores across multiple dimensions
 * - Compare home vs classroom performance
 * - Analyze trends over time
 * - Generate actionable insights and recommendations
 *
 * @example
 * ```typescript
 * import { RuleEngine } from '@/services/ruleEngine';
 *
 * // Calculate child metrics
 * const metrics = RuleEngine.calculateChildMetrics('child-123', gameResults);
 *
 * // Generate insights
 * const insights = RuleEngine.generateInsights('child-123', metrics, gameResults);
 *
 * // Analyze trends
 * const trends = RuleEngine.analyzeTrends(gameResults);
 *
 * // Compare environments
 * const comparison = RuleEngine.compareEnvironments('child-123', gameResults);
 * ```
 *
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export * from './types';

// ============================================================================
// SERVICE EXPORTS
// ============================================================================

export { MetricsCalculator, metricsCalculator } from './MetricsCalculator';
export { ScoreAggregator, scoreAggregator } from './ScoreAggregator';
export { TrendAnalyzer, trendAnalyzer } from './TrendAnalyzer';
export { InsightGenerator, insightGenerator } from './InsightGenerator';

// ============================================================================
// UNIFIED API
// ============================================================================

import { metricsCalculator, MetricsCalculator } from './MetricsCalculator';
import { scoreAggregator, ScoreAggregator } from './ScoreAggregator';
import { trendAnalyzer, TrendAnalyzer } from './TrendAnalyzer';
import { insightGenerator, InsightGenerator } from './InsightGenerator';
import {
  GameResult,
  ChildMetrics,
  DateRange,
  Insight,
  TrendAnalysis,
  SkillType,
  EnvironmentComparison,
  ClassAnalytics,
  CognitiveMetrics,
  EQMetrics,
  BehavioralMetrics,
  TIME_RANGES,
} from './types';

/**
 * Unified Rule Engine API
 *
 * Provides a simple, high-level interface to all rule engine functionality.
 * Use this for most common operations.
 */
export const RuleEngine = {
  // ============================================================================
  // METRICS CALCULATION
  // ============================================================================

  /**
   * Calculate complete metrics for a child
   */
  calculateChildMetrics(
    childId: string,
    results: GameResult[],
    dateRange?: DateRange
  ): ChildMetrics {
    return scoreAggregator.calculateChildMetrics(childId, results, dateRange);
  },

  /**
   * Calculate cognitive metrics only
   */
  calculateCognitiveMetrics(
    results: GameResult[],
    dateRange?: DateRange
  ): CognitiveMetrics {
    return metricsCalculator.calculateCognitiveMetrics(results, dateRange);
  },

  /**
   * Calculate EQ metrics only
   */
  calculateEQMetrics(
    results: GameResult[],
    dateRange?: DateRange
  ): EQMetrics {
    return metricsCalculator.calculateEQMetrics(results, dateRange);
  },

  /**
   * Calculate behavioral metrics only
   */
  calculateBehavioralMetrics(
    results: GameResult[],
    dateRange?: DateRange
  ): BehavioralMetrics {
    return metricsCalculator.calculateBehavioralMetrics(results, dateRange);
  },

  // ============================================================================
  // ENVIRONMENT COMPARISON
  // ============================================================================

  /**
   * Compare home vs classroom performance
   */
  compareEnvironments(
    childId: string,
    results: GameResult[],
    dateRange?: DateRange
  ): EnvironmentComparison {
    return scoreAggregator.compareEnvironments(childId, results, dateRange);
  },

  /**
   * Calculate metrics separately for each environment
   */
  calculateEnvironmentMetrics(
    childId: string,
    results: GameResult[],
    dateRange?: DateRange
  ): { home: ChildMetrics | null; classroom: ChildMetrics | null } {
    return scoreAggregator.calculateEnvironmentMetrics(childId, results, dateRange);
  },

  // ============================================================================
  // CLASS ANALYTICS (FOR TEACHERS)
  // ============================================================================

  /**
   * Calculate class-wide analytics
   */
  calculateClassAnalytics(
    teacherId: string,
    studentsData: { childId: string; results: GameResult[] }[],
    dateRange?: DateRange
  ): ClassAnalytics {
    return scoreAggregator.calculateClassAnalytics(teacherId, studentsData, dateRange);
  },

  // ============================================================================
  // TREND ANALYSIS
  // ============================================================================

  /**
   * Analyze trend for a specific skill
   */
  analyzeSkillTrend(
    results: GameResult[],
    skill: SkillType,
    dateRange?: DateRange
  ): TrendAnalysis {
    return trendAnalyzer.analyzeSkillTrend(results, skill, dateRange);
  },

  /**
   * Analyze trends for all skills
   */
  analyzeAllTrends(
    results: GameResult[],
    dateRange?: DateRange
  ): Record<SkillType, TrendAnalysis> {
    return trendAnalyzer.analyzeAllTrends(results, dateRange);
  },

  /**
   * Detect significant changes in performance
   */
  detectSignificantChanges(
    results: GameResult[],
    dateRange?: DateRange,
    thresholdPercent?: number
  ): { skill: SkillType; change: number; direction: 'up' | 'down' }[] {
    return trendAnalyzer.detectSignificantChanges(results, dateRange, thresholdPercent);
  },

  /**
   * Get weekly summary
   */
  getWeeklySummary(
    results: GameResult[],
    numWeeks?: number
  ) {
    return trendAnalyzer.getWeeklySummary(results, numWeeks);
  },

  /**
   * Predict future performance
   */
  predictFuture(
    results: GameResult[],
    skill: SkillType,
    daysAhead?: number
  ) {
    return trendAnalyzer.predictFuture(results, skill, daysAhead);
  },

  // ============================================================================
  // INSIGHTS & RECOMMENDATIONS
  // ============================================================================

  /**
   * Generate all insights for a child
   */
  generateInsights(
    childId: string,
    metrics: ChildMetrics,
    results: GameResult[]
  ): Insight[] {
    return insightGenerator.generateInsights(childId, metrics, results);
  },

  /**
   * Generate class-wide insights for teachers
   */
  generateClassInsights(
    teacherId: string,
    studentMetrics: { childId: string; metrics: ChildMetrics }[]
  ): Insight[] {
    return insightGenerator.generateClassInsights(teacherId, studentMetrics);
  },

  // ============================================================================
  // CONVENIENCE METHODS
  // ============================================================================

  /**
   * Get complete analysis for a child (metrics + insights + trends)
   */
  getCompleteAnalysis(
    childId: string,
    results: GameResult[],
    dateRange?: DateRange
  ): {
    metrics: ChildMetrics;
    insights: Insight[];
    trends: Record<SkillType, TrendAnalysis>;
    weeklySummary: ReturnType<typeof trendAnalyzer.getWeeklySummary>;
  } {
    const metrics = this.calculateChildMetrics(childId, results, dateRange);
    const insights = this.generateInsights(childId, metrics, results);
    const trends = this.analyzeAllTrends(results, dateRange);
    const weeklySummary = this.getWeeklySummary(results);

    return { metrics, insights, trends, weeklySummary };
  },

  /**
   * Quick score check for a child
   */
  getQuickScore(
    results: GameResult[]
  ): { cognitive: number; eq: number; behavioral: number; overall: number } {
    const metrics = this.calculateChildMetrics('quick', results);
    return {
      cognitive: metrics.cognitive.overall.score,
      eq: metrics.eq.overall.score,
      behavioral: metrics.behavioral.overall.score,
      overall: metrics.overallScore,
    };
  },

  // ============================================================================
  // TIME RANGE HELPERS
  // ============================================================================

  /**
   * Pre-defined time ranges
   */
  TIME_RANGES,
};

// Default export
export default RuleEngine;
