/**
 * Trend Analyzer
 *
 * Analyzes performance trends over time using statistical methods:
 * - Linear regression for trend detection
 * - Moving averages for smoothing
 * - Prediction for future performance
 *
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import {
  GameResult,
  TrendAnalysis,
  TrendDataPoint,
  Trend,
  SkillType,
  DateRange,
  GameType,
} from './types';

// ============================================================================
// CONSTANTS
// ============================================================================

// Mapping of skill types to game types
const SKILL_TO_GAMES: Record<SkillType, GameType[]> = {
  'logical-reasoning': ['tower-of-hanoi', 'logic-puzzle'],
  'pattern-recognition': ['pattern-recognition', 'memory-game'],
  'problem-solving': ['tower-of-hanoi', 'logic-puzzle', 'santa-delivery'],
  'critical-thinking': ['consequence-question', 'eq-scenario'],
  'self-awareness': ['eq-scenario', 'consequence-question'],
  'empathy': ['eq-scenario', 'consequence-question'],
  'social-skills': ['eq-scenario', 'consequence-question'],
  'emotional-regulation': ['eq-scenario', 'consequence-question'],
  'persistence': ['tower-of-hanoi', 'logic-puzzle', 'santa-delivery'],
  'focus': ['tower-of-hanoi', 'logic-puzzle', 'memory-game'],
  'good-habits': ['good-habits'],
};

// ============================================================================
// TREND ANALYZER CLASS
// ============================================================================

export class TrendAnalyzer {
  /**
   * Analyze trend for a specific skill type
   */
  analyzeSkillTrend(
    results: GameResult[],
    skill: SkillType,
    dateRange?: DateRange,
    windowSize: number = 7 // days
  ): TrendAnalysis {
    const gameTypes = SKILL_TO_GAMES[skill];
    const filteredResults = this.filterAndSortResults(results, gameTypes, dateRange);

    if (filteredResults.length < 3) {
      return this.createEmptyTrendAnalysis(skill);
    }

    // Aggregate data points by day
    const dailyPoints = this.aggregateByDay(filteredResults);

    // Apply moving average for smoothing
    const smoothedPoints = this.applyMovingAverage(dailyPoints, windowSize);

    // Calculate linear regression
    const { slope, intercept, trend, trendStrength } = this.calculateLinearRegression(smoothedPoints);

    // Predict next value
    const lastX = smoothedPoints.length;
    const predictedNextValue = Math.max(0, Math.min(100, slope * lastX + intercept));

    return {
      metric: skill,
      dataPoints: smoothedPoints,
      trend,
      trendStrength,
      slope,
      intercept,
      predictedNextValue: Math.round(predictedNextValue),
    };
  }

  /**
   * Analyze trends for all skill types
   */
  analyzeAllTrends(
    results: GameResult[],
    dateRange?: DateRange
  ): Record<SkillType, TrendAnalysis> {
    const skills: SkillType[] = [
      'logical-reasoning',
      'pattern-recognition',
      'problem-solving',
      'critical-thinking',
      'self-awareness',
      'empathy',
      'social-skills',
      'emotional-regulation',
      'persistence',
      'focus',
      'good-habits',
    ];

    const trends: Partial<Record<SkillType, TrendAnalysis>> = {};

    skills.forEach(skill => {
      trends[skill] = this.analyzeSkillTrend(results, skill, dateRange);
    });

    return trends as Record<SkillType, TrendAnalysis>;
  }

  /**
   * Detect significant changes in performance
   */
  detectSignificantChanges(
    results: GameResult[],
    dateRange?: DateRange,
    thresholdPercent: number = 15
  ): { skill: SkillType; change: number; direction: 'up' | 'down' }[] {
    const trends = this.analyzeAllTrends(results, dateRange);
    const changes: { skill: SkillType; change: number; direction: 'up' | 'down' }[] = [];

    Object.entries(trends).forEach(([skill, analysis]) => {
      if (analysis.dataPoints.length >= 5) {
        const firstHalf = analysis.dataPoints.slice(0, Math.floor(analysis.dataPoints.length / 2));
        const secondHalf = analysis.dataPoints.slice(Math.floor(analysis.dataPoints.length / 2));

        const firstAvg = this.average(firstHalf.map(p => p.value));
        const secondAvg = this.average(secondHalf.map(p => p.value));

        const changePercent = ((secondAvg - firstAvg) / Math.max(firstAvg, 1)) * 100;

        if (Math.abs(changePercent) >= thresholdPercent) {
          changes.push({
            skill: skill as SkillType,
            change: Math.round(changePercent),
            direction: changePercent > 0 ? 'up' : 'down',
          });
        }
      }
    });

    return changes.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  }

  /**
   * Compare trends between two time periods
   */
  comparePeriods(
    results: GameResult[],
    period1: DateRange,
    period2: DateRange
  ): {
    skill: SkillType;
    period1Score: number;
    period2Score: number;
    change: number;
  }[] {
    const skills: SkillType[] = Object.keys(SKILL_TO_GAMES) as SkillType[];
    const comparisons: {
      skill: SkillType;
      period1Score: number;
      period2Score: number;
      change: number;
    }[] = [];

    skills.forEach(skill => {
      const gameTypes = SKILL_TO_GAMES[skill];

      const period1Results = this.filterAndSortResults(results, gameTypes, period1);
      const period2Results = this.filterAndSortResults(results, gameTypes, period2);

      const period1Score = this.average(period1Results.map(r => r.score));
      const period2Score = this.average(period2Results.map(r => r.score));

      comparisons.push({
        skill,
        period1Score: Math.round(period1Score),
        period2Score: Math.round(period2Score),
        change: Math.round(period2Score - period1Score),
      });
    });

    return comparisons;
  }

  /**
   * Get weekly summary of performance
   */
  getWeeklySummary(
    results: GameResult[],
    numWeeks: number = 4
  ): {
    weekStart: Date;
    weekEnd: Date;
    gamesPlayed: number;
    averageScore: number;
    trend: Trend;
  }[] {
    const weeks: {
      weekStart: Date;
      weekEnd: Date;
      gamesPlayed: number;
      averageScore: number;
      trend: Trend;
    }[] = [];

    const now = new Date();

    for (let i = 0; i < numWeeks; i++) {
      const weekEnd = new Date(now);
      weekEnd.setDate(now.getDate() - (i * 7));
      weekEnd.setHours(23, 59, 59, 999);

      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekEnd.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);

      const weekResults = results.filter(r =>
        r.timestamp >= weekStart.getTime() && r.timestamp <= weekEnd.getTime()
      );

      const scores = weekResults.map(r => r.score);

      weeks.push({
        weekStart,
        weekEnd,
        gamesPlayed: weekResults.length,
        averageScore: Math.round(this.average(scores)),
        trend: this.calculateTrendFromScores(scores),
      });
    }

    return weeks.reverse(); // Oldest first
  }

  /**
   * Predict performance for next N days
   */
  predictFuture(
    results: GameResult[],
    skill: SkillType,
    daysAhead: number = 7
  ): TrendDataPoint[] {
    const analysis = this.analyzeSkillTrend(results, skill);
    const predictions: TrendDataPoint[] = [];

    if (analysis.dataPoints.length === 0) {
      return predictions;
    }

    const lastTimestamp = analysis.dataPoints[analysis.dataPoints.length - 1].timestamp;
    const dayMs = 24 * 60 * 60 * 1000;

    for (let i = 1; i <= daysAhead; i++) {
      const futureTimestamp = lastTimestamp + (i * dayMs);
      const x = analysis.dataPoints.length + i;
      const predictedValue = analysis.slope * x + analysis.intercept;

      predictions.push({
        timestamp: futureTimestamp,
        value: Math.max(0, Math.min(100, Math.round(predictedValue))),
      });
    }

    return predictions;
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  /**
   * Filter and sort results by game types and date range
   */
  private filterAndSortResults(
    results: GameResult[],
    gameTypes: GameType[],
    dateRange?: DateRange
  ): GameResult[] {
    return results
      .filter(r => {
        const matchesType = gameTypes.includes(r.gameType);
        const matchesDate = !dateRange ||
          (r.timestamp >= dateRange.start && r.timestamp <= dateRange.end);
        return matchesType && matchesDate;
      })
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * Aggregate results by day, taking the average score
   */
  private aggregateByDay(results: GameResult[]): TrendDataPoint[] {
    const dayMap = new Map<string, { timestamp: number; scores: number[] }>();

    results.forEach(r => {
      const dateKey = new Date(r.timestamp).toDateString();

      if (!dayMap.has(dateKey)) {
        // Use start of day as timestamp
        const dayStart = new Date(r.timestamp);
        dayStart.setHours(0, 0, 0, 0);
        dayMap.set(dateKey, { timestamp: dayStart.getTime(), scores: [] });
      }

      dayMap.get(dateKey)!.scores.push(r.score);
    });

    return Array.from(dayMap.values())
      .map(({ timestamp, scores }) => ({
        timestamp,
        value: this.average(scores),
      }))
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * Apply moving average to smooth data
   */
  private applyMovingAverage(
    points: TrendDataPoint[],
    windowSize: number
  ): TrendDataPoint[] {
    if (points.length <= windowSize) {
      return points;
    }

    const smoothed: TrendDataPoint[] = [];

    for (let i = 0; i < points.length; i++) {
      const start = Math.max(0, i - Math.floor(windowSize / 2));
      const end = Math.min(points.length, i + Math.ceil(windowSize / 2));
      const window = points.slice(start, end);

      smoothed.push({
        timestamp: points[i].timestamp,
        value: this.average(window.map(p => p.value)),
      });
    }

    return smoothed;
  }

  /**
   * Calculate linear regression on data points
   */
  private calculateLinearRegression(points: TrendDataPoint[]): {
    slope: number;
    intercept: number;
    trend: Trend;
    trendStrength: number;
  } {
    if (points.length < 2) {
      return { slope: 0, intercept: 0, trend: 'stable', trendStrength: 0 };
    }

    const n = points.length;
    const values = points.map(p => p.value);

    // X values are indices (0, 1, 2, ...)
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    let sumY2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += values[i];
      sumXY += i * values[i];
      sumX2 += i * i;
      sumY2 += values[i] * values[i];
    }

    const denominator = n * sumX2 - sumX * sumX;

    if (denominator === 0) {
      return { slope: 0, intercept: this.average(values), trend: 'stable', trendStrength: 0 };
    }

    const slope = (n * sumXY - sumX * sumY) / denominator;
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared (coefficient of determination)
    const yMean = sumY / n;
    let ssTotal = 0;
    let ssResidual = 0;

    for (let i = 0; i < n; i++) {
      const predicted = slope * i + intercept;
      ssTotal += Math.pow(values[i] - yMean, 2);
      ssResidual += Math.pow(values[i] - predicted, 2);
    }

    const rSquared = ssTotal === 0 ? 0 : 1 - (ssResidual / ssTotal);

    // Determine trend and strength
    // Slope threshold: ~0.5 points per day = noticeable trend
    let trend: Trend = 'stable';
    if (slope > 0.3) trend = 'improving';
    else if (slope < -0.3) trend = 'declining';

    // Trend strength based on R-squared and slope magnitude
    const trendStrength = Math.min(1, Math.abs(slope) / 2 * Math.sqrt(rSquared));

    return { slope, intercept, trend, trendStrength };
  }

  /**
   * Create empty trend analysis for skills with no data
   */
  private createEmptyTrendAnalysis(skill: SkillType): TrendAnalysis {
    return {
      metric: skill,
      dataPoints: [],
      trend: 'stable',
      trendStrength: 0,
      slope: 0,
      intercept: 0,
      predictedNextValue: 0,
    };
  }

  /**
   * Calculate trend from a series of scores
   */
  private calculateTrendFromScores(scores: number[]): Trend {
    if (scores.length < 3) return 'stable';

    const points = scores.map((value, index) => ({ timestamp: index, value }));
    const { trend } = this.calculateLinearRegression(points);
    return trend;
  }

  /**
   * Safe average calculation
   */
  private average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  }
}

// Export singleton instance
export const trendAnalyzer = new TrendAnalyzer();
