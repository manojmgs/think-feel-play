/**
 * Metrics Calculator
 *
 * Calculates individual metric scores from raw game results.
 * Handles each metric type (cognitive, EQ, behavioral) with specific algorithms.
 *
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import {
  GameResult,
  MetricScore,
  Trend,
  LogicalReasoningMetric,
  PatternRecognitionMetric,
  ProblemSolvingMetric,
  CriticalThinkingMetric,
  CognitiveMetrics,
  SelfAwarenessMetric,
  EmpathyMetric,
  SocialSkillsMetric,
  EmotionalRegulationMetric,
  EQMetrics,
  PersistenceMetric,
  FocusMetric,
  GoodHabitsMetric,
  BehavioralMetrics,
  DateRange,
  GameType,
  DEFAULT_WEIGHTS,
} from './types';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Filter game results by type and date range
 */
function filterResults(
  results: GameResult[],
  gameTypes: GameType[],
  dateRange?: DateRange
): GameResult[] {
  return results.filter(r => {
    const matchesType = gameTypes.includes(r.gameType);
    const matchesDate = !dateRange ||
      (r.timestamp >= dateRange.start && r.timestamp <= dateRange.end);
    return matchesType && matchesDate;
  });
}

/**
 * Calculate trend from a series of values
 */
function calculateTrend(values: number[]): Trend {
  if (values.length < 3) return 'stable';

  // Use simple linear regression
  const n = values.length;
  const xSum = (n * (n - 1)) / 2;
  const xSquaredSum = (n * (n - 1) * (2 * n - 1)) / 6;
  const ySum = values.reduce((a, b) => a + b, 0);
  const xySum = values.reduce((sum, y, x) => sum + x * y, 0);

  const slope = (n * xySum - xSum * ySum) / (n * xSquaredSum - xSum * xSum);

  // Thresholds for trend detection
  if (slope > 0.5) return 'improving';
  if (slope < -0.5) return 'declining';
  return 'stable';
}

/**
 * Calculate confidence based on data volume
 */
function calculateConfidence(dataPoints: number): number {
  // More data = higher confidence, caps at 30 data points
  return Math.min(1, dataPoints / 30);
}

/**
 * Safe average that handles empty arrays
 */
function safeAverage(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Create a default metric score for when no data is available
 */
function createDefaultMetricScore(): MetricScore {
  return {
    score: 0,
    trend: 'stable',
    confidence: 0,
    dataPoints: 0,
    lastUpdated: Date.now(),
  };
}

// ============================================================================
// METRICS CALCULATOR CLASS
// ============================================================================

export class MetricsCalculator {
  /**
   * Calculate all cognitive metrics from game results
   */
  calculateCognitiveMetrics(
    results: GameResult[],
    dateRange?: DateRange
  ): CognitiveMetrics {
    const logicalReasoning = this.calculateLogicalReasoning(results, dateRange);
    const patternRecognition = this.calculatePatternRecognition(results, dateRange);
    const problemSolving = this.calculateProblemSolving(results, dateRange);
    const criticalThinking = this.calculateCriticalThinking(results, dateRange);

    // Calculate overall cognitive score
    const weights = DEFAULT_WEIGHTS.cognitive;
    const overallScore =
      logicalReasoning.score * weights.logicalReasoning +
      patternRecognition.score * weights.patternRecognition +
      problemSolving.score * weights.problemSolving +
      criticalThinking.score * weights.criticalThinking;

    const allDataPoints = [
      logicalReasoning.dataPoints,
      patternRecognition.dataPoints,
      problemSolving.dataPoints,
      criticalThinking.dataPoints,
    ];

    return {
      logicalReasoning,
      patternRecognition,
      problemSolving,
      criticalThinking,
      overall: {
        score: overallScore,
        trend: this.aggregateTrends([
          logicalReasoning.trend,
          patternRecognition.trend,
          problemSolving.trend,
          criticalThinking.trend,
        ]),
        confidence: safeAverage(allDataPoints.map(d => calculateConfidence(d))),
        dataPoints: allDataPoints.reduce((a, b) => a + b, 0),
        lastUpdated: Date.now(),
      },
    };
  }

  /**
   * Calculate logical reasoning metric
   * Based on: Tower of Hanoi, logic puzzles
   */
  calculateLogicalReasoning(
    results: GameResult[],
    dateRange?: DateRange
  ): LogicalReasoningMetric {
    const filtered = filterResults(
      results,
      ['tower-of-hanoi', 'logic-puzzle'],
      dateRange
    );

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        accuracy: 0,
        avgTimePerProblem: 0,
        gamesPlayed: 0,
        difficultyReached: 'easy',
      } as LogicalReasoningMetric;
    }

    const accuracies = filtered.map(r => r.accuracy * 100);
    const times = filtered.map(r => r.timeSpentSeconds / Math.max(r.totalAttempts, 1));
    const scores = filtered.map(r => r.score);

    // Calculate weighted score
    // 40% accuracy + 20% speed (inverted) + 20% consistency + 20% improvement
    const accuracyScore = safeAverage(accuracies);
    const speedScore = this.calculateSpeedScore(times);
    const consistencyScore = this.calculateConsistency(scores);
    const improvementScore = this.calculateImprovement(scores);

    const finalScore =
      accuracyScore * 0.4 +
      speedScore * 0.2 +
      consistencyScore * 0.2 +
      improvementScore * 0.2;

    // Find highest difficulty reached
    const difficulties = ['easy', 'medium', 'hard', 'expert'] as const;
    const highestDifficulty = difficulties.reduce((highest, diff) => {
      const hasThisDiff = filtered.some(r => r.difficulty === diff && r.accuracy >= 0.7);
      return hasThisDiff ? diff : highest;
    }, 'easy' as typeof difficulties[number]);

    return {
      score: Math.round(finalScore),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      accuracy: Math.round(accuracyScore),
      avgTimePerProblem: Math.round(safeAverage(times)),
      gamesPlayed: filtered.length,
      difficultyReached: highestDifficulty,
    };
  }

  /**
   * Calculate pattern recognition metric
   * Based on: Pattern games, sequence games
   */
  calculatePatternRecognition(
    results: GameResult[],
    dateRange?: DateRange
  ): PatternRecognitionMetric {
    const filtered = filterResults(
      results,
      ['pattern-recognition', 'memory-game'],
      dateRange
    );

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        sequenceAccuracy: 0,
        visualPatternScore: 0,
        abstractPatternScore: 0,
      } as PatternRecognitionMetric;
    }

    const scores = filtered.map(r => r.score);
    const accuracies = filtered.map(r => r.accuracy * 100);

    return {
      score: Math.round(safeAverage(scores)),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      sequenceAccuracy: Math.round(safeAverage(accuracies)),
      visualPatternScore: Math.round(safeAverage(scores) * 0.9), // Placeholder calculation
      abstractPatternScore: Math.round(safeAverage(scores) * 0.8), // Placeholder calculation
    };
  }

  /**
   * Calculate problem solving metric
   * Based on: All games with attempts and hints
   */
  calculateProblemSolving(
    results: GameResult[],
    dateRange?: DateRange
  ): ProblemSolvingMetric {
    const filtered = filterResults(
      results,
      ['tower-of-hanoi', 'logic-puzzle', 'santa-delivery'],
      dateRange
    );

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        avgAttemptsToSolve: 0,
        hintsUsedRate: 0,
        completionRate: 0,
      } as ProblemSolvingMetric;
    }

    const avgAttempts = safeAverage(filtered.map(r => r.totalAttempts / Math.max(r.correctAttempts, 1)));
    const hintsPerProblem = safeAverage(filtered.map(r => r.hintsUsed));
    const completionRate = filtered.filter(r => r.completedSession).length / filtered.length;

    // Lower attempts and hints = better score
    const attemptsScore = Math.max(0, 100 - (avgAttempts - 1) * 20);
    const hintsScore = Math.max(0, 100 - hintsPerProblem * 15);
    const completionScore = completionRate * 100;

    const finalScore = attemptsScore * 0.4 + hintsScore * 0.3 + completionScore * 0.3;

    return {
      score: Math.round(finalScore),
      trend: calculateTrend(filtered.map(r => r.score)),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      avgAttemptsToSolve: Math.round(avgAttempts * 10) / 10,
      hintsUsedRate: Math.round(hintsPerProblem * 10) / 10,
      completionRate: Math.round(completionRate * 100) / 100,
    };
  }

  /**
   * Calculate critical thinking metric
   * Based on: Consequence questions, EQ scenarios
   */
  calculateCriticalThinking(
    results: GameResult[],
    dateRange?: DateRange
  ): CriticalThinkingMetric {
    const filtered = filterResults(
      results,
      ['consequence-question', 'eq-scenario'],
      dateRange
    );

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        analysisDepth: 0,
        evaluationAccuracy: 0,
      } as CriticalThinkingMetric;
    }

    // Use helpfulness scores (1-5 scale, convert to 0-100)
    const helpfulnessScores = filtered
      .filter(r => r.helpfulnessScore !== undefined)
      .map(r => ((r.helpfulnessScore! - 1) / 4) * 100);

    const scores = filtered.map(r => r.score);

    return {
      score: Math.round(safeAverage(scores)),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      analysisDepth: Math.round(safeAverage(helpfulnessScores)),
      evaluationAccuracy: Math.round(safeAverage(filtered.map(r => r.accuracy * 100))),
    };
  }

  /**
   * Calculate all EQ metrics from game results
   */
  calculateEQMetrics(
    results: GameResult[],
    dateRange?: DateRange
  ): EQMetrics {
    const selfAwareness = this.calculateSelfAwareness(results, dateRange);
    const empathy = this.calculateEmpathy(results, dateRange);
    const socialSkills = this.calculateSocialSkills(results, dateRange);
    const emotionalRegulation = this.calculateEmotionalRegulation(results, dateRange);

    const weights = DEFAULT_WEIGHTS.eq;
    const overallScore =
      selfAwareness.score * weights.selfAwareness +
      empathy.score * weights.empathy +
      socialSkills.score * weights.socialSkills +
      emotionalRegulation.score * weights.emotionalRegulation;

    const allDataPoints = [
      selfAwareness.dataPoints,
      empathy.dataPoints,
      socialSkills.dataPoints,
      emotionalRegulation.dataPoints,
    ];

    return {
      selfAwareness,
      empathy,
      socialSkills,
      emotionalRegulation,
      overall: {
        score: overallScore,
        trend: this.aggregateTrends([
          selfAwareness.trend,
          empathy.trend,
          socialSkills.trend,
          emotionalRegulation.trend,
        ]),
        confidence: safeAverage(allDataPoints.map(d => calculateConfidence(d))),
        dataPoints: allDataPoints.reduce((a, b) => a + b, 0),
        lastUpdated: Date.now(),
      },
    };
  }

  /**
   * Calculate self-awareness metric
   * Based on: EQ scenarios focusing on identifying own emotions
   */
  calculateSelfAwareness(
    results: GameResult[],
    dateRange?: DateRange
  ): SelfAwarenessMetric {
    const filtered = filterResults(
      results,
      ['eq-scenario', 'consequence-question'],
      dateRange
    );

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        emotionRecognition: 0,
        selfReflectionDepth: 0,
      } as SelfAwarenessMetric;
    }

    // Look for thinking patterns related to self-awareness
    const selfAwarePatterns = ['self-reflection', 'emotion-identification', 'self-awareness'];
    const patternsFound = filtered.filter(r =>
      r.thinkingPatterns?.some(p =>
        selfAwarePatterns.some(sp => p.toLowerCase().includes(sp))
      )
    );

    const scores = filtered.map(r => r.score);
    const emotionRecognition = (patternsFound.length / Math.max(filtered.length, 1)) * 100;

    return {
      score: Math.round(safeAverage(scores)),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      emotionRecognition: Math.round(emotionRecognition),
      selfReflectionDepth: Math.round(safeAverage(scores) * 0.85),
    };
  }

  /**
   * Calculate empathy metric
   * Based on: EQ scenarios focusing on understanding others
   */
  calculateEmpathy(
    results: GameResult[],
    dateRange?: DateRange
  ): EmpathyMetric {
    const filtered = filterResults(
      results,
      ['eq-scenario', 'consequence-question'],
      dateRange
    );

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        perspectiveTaking: 0,
        emotionalResponsiveness: 0,
      } as EmpathyMetric;
    }

    // Look for empathy-related thinking patterns
    const empathyPatterns = ['perspective-taking', 'empathy', 'understanding-others', 'compassion'];
    const patternsFound = filtered.filter(r =>
      r.thinkingPatterns?.some(p =>
        empathyPatterns.some(ep => p.toLowerCase().includes(ep))
      )
    );

    const scores = filtered.map(r => r.score);
    const perspectiveTaking = (patternsFound.length / Math.max(filtered.length, 1)) * 100;

    // Use helpfulness as proxy for emotional responsiveness
    const helpfulnessScores = filtered
      .filter(r => r.helpfulnessScore !== undefined)
      .map(r => ((r.helpfulnessScore! - 1) / 4) * 100);

    return {
      score: Math.round(safeAverage(scores)),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      perspectiveTaking: Math.round(perspectiveTaking),
      emotionalResponsiveness: Math.round(safeAverage(helpfulnessScores) || safeAverage(scores) * 0.8),
    };
  }

  /**
   * Calculate social skills metric
   */
  calculateSocialSkills(
    results: GameResult[],
    dateRange?: DateRange
  ): SocialSkillsMetric {
    const filtered = filterResults(
      results,
      ['eq-scenario', 'consequence-question'],
      dateRange
    );

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        cooperationScore: 0,
        conflictResolutionScore: 0,
      } as SocialSkillsMetric;
    }

    const scores = filtered.map(r => r.score);

    // Look for social skill patterns
    const socialPatterns = ['cooperation', 'sharing', 'teamwork', 'conflict-resolution', 'communication'];
    const patternsFound = filtered.filter(r =>
      r.thinkingPatterns?.some(p =>
        socialPatterns.some(sp => p.toLowerCase().includes(sp))
      )
    );

    const socialScore = (patternsFound.length / Math.max(filtered.length, 1)) * 100;

    return {
      score: Math.round(safeAverage(scores)),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      cooperationScore: Math.round(socialScore),
      conflictResolutionScore: Math.round(safeAverage(scores) * 0.85),
    };
  }

  /**
   * Calculate emotional regulation metric
   * Based on: Retry behavior, frustration patterns
   */
  calculateEmotionalRegulation(
    results: GameResult[],
    dateRange?: DateRange
  ): EmotionalRegulationMetric {
    const filtered = results.filter(r => {
      const matchesDate = !dateRange ||
        (r.timestamp >= dateRange.start && r.timestamp <= dateRange.end);
      return matchesDate;
    });

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        frustrationTolerance: 0,
        adaptabilityScore: 0,
      } as EmotionalRegulationMetric;
    }

    // Frustration tolerance: measured by retry after failure
    const retriedAfterFail = filtered.filter(r => r.retriedAfterFailure).length;
    const failedResults = filtered.filter(r => r.accuracy < 0.5);
    const frustrationTolerance = failedResults.length > 0
      ? (retriedAfterFail / failedResults.length) * 100
      : 80; // Default to good if no failures

    // Adaptability: improvement after repeated attempts
    const sessionGroups = this.groupBySession(filtered);
    let adaptabilitySum = 0;
    let adaptabilityCount = 0;

    Object.values(sessionGroups).forEach(session => {
      if (session.length > 1) {
        const firstScore = session[0].score;
        const lastScore = session[session.length - 1].score;
        if (lastScore > firstScore) {
          adaptabilitySum += 100;
        } else if (lastScore === firstScore) {
          adaptabilitySum += 50;
        }
        adaptabilityCount++;
      }
    });

    const adaptabilityScore = adaptabilityCount > 0
      ? adaptabilitySum / adaptabilityCount
      : 50;

    const scores = filtered.map(r => r.score);
    const finalScore = frustrationTolerance * 0.5 + adaptabilityScore * 0.5;

    return {
      score: Math.round(finalScore),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      frustrationTolerance: Math.round(frustrationTolerance),
      adaptabilityScore: Math.round(adaptabilityScore),
    };
  }

  /**
   * Calculate all behavioral metrics from game results
   */
  calculateBehavioralMetrics(
    results: GameResult[],
    dateRange?: DateRange
  ): BehavioralMetrics {
    const persistence = this.calculatePersistence(results, dateRange);
    const focus = this.calculateFocus(results, dateRange);
    const goodHabits = this.calculateGoodHabits(results, dateRange);

    const weights = DEFAULT_WEIGHTS.behavioral;
    const overallScore =
      persistence.score * weights.persistence +
      focus.score * weights.focus +
      goodHabits.score * weights.goodHabits;

    const allDataPoints = [
      persistence.dataPoints,
      focus.dataPoints,
      goodHabits.dataPoints,
    ];

    return {
      persistence,
      focus,
      goodHabits,
      overall: {
        score: overallScore,
        trend: this.aggregateTrends([
          persistence.trend,
          focus.trend,
          goodHabits.trend,
        ]),
        confidence: safeAverage(allDataPoints.map(d => calculateConfidence(d))),
        dataPoints: allDataPoints.reduce((a, b) => a + b, 0),
        lastUpdated: Date.now(),
      },
    };
  }

  /**
   * Calculate persistence metric
   * Based on: Retry behavior, session duration, completion rate
   */
  calculatePersistence(
    results: GameResult[],
    dateRange?: DateRange
  ): PersistenceMetric {
    const filtered = results.filter(r => {
      const matchesDate = !dateRange ||
        (r.timestamp >= dateRange.start && r.timestamp <= dateRange.end);
      return matchesDate;
    });

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        retryRate: 0,
        avgSessionDuration: 0,
        giveUpRate: 0,
      } as PersistenceMetric;
    }

    // Retry rate: how often they retry after failure
    const failedResults = filtered.filter(r => r.accuracy < 0.5);
    const retriedAfterFail = filtered.filter(r => r.retriedAfterFailure).length;
    const retryRate = failedResults.length > 0
      ? retriedAfterFail / failedResults.length
      : 0.8;

    // Average session duration (in minutes)
    const avgSessionDuration = safeAverage(filtered.map(r => r.timeSpentSeconds / 60));

    // Give up rate: started but didn't complete
    const giveUpRate = 1 - (filtered.filter(r => r.completedSession).length / filtered.length);

    // Score: higher retry rate = better, lower give up = better
    const retryScore = retryRate * 100;
    const durationScore = Math.min(avgSessionDuration * 10, 100); // Up to 10 min = 100
    const completionScore = (1 - giveUpRate) * 100;

    const finalScore = retryScore * 0.4 + durationScore * 0.3 + completionScore * 0.3;

    return {
      score: Math.round(finalScore),
      trend: calculateTrend(filtered.map(r => r.completedSession ? 1 : 0)),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      retryRate: Math.round(retryRate * 100) / 100,
      avgSessionDuration: Math.round(avgSessionDuration * 10) / 10,
      giveUpRate: Math.round(giveUpRate * 100) / 100,
    };
  }

  /**
   * Calculate focus metric
   * Based on: Session continuity, task completion
   */
  calculateFocus(
    results: GameResult[],
    dateRange?: DateRange
  ): FocusMetric {
    const filtered = results.filter(r => {
      const matchesDate = !dateRange ||
        (r.timestamp >= dateRange.start && r.timestamp <= dateRange.end);
      return matchesDate;
    });

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        avgFocusDuration: 0,
        taskCompletionRate: 0,
        distractionEvents: 0,
      } as FocusMetric;
    }

    // Average focus duration (time per session)
    const avgFocusDuration = safeAverage(filtered.map(r => r.timeSpentSeconds / 60));

    // Task completion rate
    const taskCompletionRate = filtered.filter(r => r.completedSession).length / filtered.length;

    // Distraction events: placeholder (would need more detailed tracking)
    const distractionEvents = Math.max(0, 3 - taskCompletionRate * 3);

    // Score calculation
    const durationScore = Math.min(avgFocusDuration * 15, 100);
    const completionScore = taskCompletionRate * 100;
    const distractionScore = Math.max(0, 100 - distractionEvents * 20);

    const finalScore = durationScore * 0.3 + completionScore * 0.5 + distractionScore * 0.2;

    return {
      score: Math.round(finalScore),
      trend: calculateTrend(filtered.map(r => r.completedSession ? 100 : 0)),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      avgFocusDuration: Math.round(avgFocusDuration * 10) / 10,
      taskCompletionRate: Math.round(taskCompletionRate * 100) / 100,
      distractionEvents: Math.round(distractionEvents * 10) / 10,
    };
  }

  /**
   * Calculate good habits metric
   * Based on: Streak data, consistency
   */
  calculateGoodHabits(
    results: GameResult[],
    dateRange?: DateRange
  ): GoodHabitsMetric {
    const filtered = filterResults(results, ['good-habits'], dateRange);

    if (filtered.length === 0) {
      return {
        ...createDefaultMetricScore(),
        currentStreak: 0,
        longestStreak: 0,
        habitsCompleted: [],
        consistencyScore: 0,
      } as GoodHabitsMetric;
    }

    // Sort by timestamp
    const sorted = [...filtered].sort((a, b) => a.timestamp - b.timestamp);

    // Calculate streaks (consecutive days with activity)
    let currentStreak = 0;
    let longestStreak = 0;
    let lastDate: string | null = null;

    sorted.forEach(result => {
      const date = new Date(result.timestamp).toDateString();
      if (lastDate) {
        const lastDateObj = new Date(lastDate);
        const currentDateObj = new Date(date);
        const dayDiff = Math.floor((currentDateObj.getTime() - lastDateObj.getTime()) / (24 * 60 * 60 * 1000));

        if (dayDiff === 1) {
          currentStreak++;
        } else if (dayDiff > 1) {
          if (currentStreak > longestStreak) {
            longestStreak = currentStreak;
          }
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }
      lastDate = date;
    });

    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }

    // Unique habits completed (from game IDs or other identifiers)
    const habitsCompleted = [...new Set(filtered.map(r => r.gameId))];

    // Consistency: activity spread across the date range
    const uniqueDays = new Set(filtered.map(r => new Date(r.timestamp).toDateString())).size;
    const totalDays = dateRange
      ? Math.ceil((dateRange.end - dateRange.start) / (24 * 60 * 60 * 1000))
      : 30;
    const consistencyScore = Math.min((uniqueDays / totalDays) * 100, 100);

    const scores = filtered.map(r => r.score);
    const finalScore = (currentStreak * 5 + consistencyScore) / 2;

    return {
      score: Math.round(Math.min(finalScore, 100)),
      trend: calculateTrend(scores),
      confidence: calculateConfidence(filtered.length),
      dataPoints: filtered.length,
      lastUpdated: Date.now(),
      currentStreak,
      longestStreak,
      habitsCompleted,
      consistencyScore: Math.round(consistencyScore),
    };
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  /**
   * Calculate speed score (faster = higher, with normalization)
   */
  private calculateSpeedScore(times: number[]): number {
    if (times.length === 0) return 50;
    const avgTime = safeAverage(times);
    // Assume 60 seconds is average, faster = better
    // Score of 100 at 30 seconds, 50 at 60 seconds, 0 at 120+ seconds
    return Math.max(0, Math.min(100, 150 - avgTime * (100 / 60)));
  }

  /**
   * Calculate consistency (low variance = higher)
   */
  private calculateConsistency(scores: number[]): number {
    if (scores.length < 2) return 50;
    const mean = safeAverage(scores);
    const variance = safeAverage(scores.map(s => Math.pow(s - mean, 2)));
    const stdDev = Math.sqrt(variance);
    // Lower std dev = more consistent
    return Math.max(0, 100 - stdDev);
  }

  /**
   * Calculate improvement (positive trend = higher)
   */
  private calculateImprovement(scores: number[]): number {
    if (scores.length < 2) return 50;
    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));
    const firstAvg = safeAverage(firstHalf);
    const secondAvg = safeAverage(secondHalf);
    const improvement = secondAvg - firstAvg;
    // +20 improvement = 100, 0 = 50, -20 = 0
    return Math.max(0, Math.min(100, 50 + improvement * 2.5));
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
   * Group results by session (same day, same game)
   */
  private groupBySession(results: GameResult[]): Record<string, GameResult[]> {
    const groups: Record<string, GameResult[]> = {};

    results.forEach(r => {
      const date = new Date(r.timestamp).toDateString();
      const key = `${date}-${r.gameType}`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(r);
    });

    // Sort each group by timestamp
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => a.timestamp - b.timestamp);
    });

    return groups;
  }
}

// Export singleton instance
export const metricsCalculator = new MetricsCalculator();
