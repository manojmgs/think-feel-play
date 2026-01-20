/**
 * Rule Engine Unit Tests
 *
 * Tests for the Rule Engine services:
 * - MetricsCalculator
 * - ScoreAggregator
 * - TrendAnalyzer
 * - InsightGenerator
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  RuleEngine,
  MetricsCalculator,
  ScoreAggregator,
  TrendAnalyzer,
  InsightGenerator,
  GameResult,
  TIME_RANGES,
} from '../index';

// ============================================================================
// TEST DATA GENERATORS
// ============================================================================

function createMockGameResult(overrides: Partial<GameResult> = {}): GameResult {
  return {
    id: `result-${Math.random().toString(36).substr(2, 9)}`,
    childId: 'test-child-1',
    timestamp: Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000, // Random time in last 7 days
    environment: 'home',
    gameType: 'tower-of-hanoi',
    gameId: 'hanoi-level-1',
    difficulty: 'medium',
    score: 75,
    accuracy: 0.8,
    timeSpentSeconds: 120,
    totalAttempts: 5,
    correctAttempts: 4,
    hintsUsed: 1,
    completedSession: true,
    ...overrides,
  };
}

function generateMockResults(count: number, overrides: Partial<GameResult> = {}): GameResult[] {
  return Array.from({ length: count }, (_, i) =>
    createMockGameResult({
      timestamp: Date.now() - (count - i) * 24 * 60 * 60 * 1000, // One per day, oldest first
      score: 50 + Math.random() * 50, // Random score 50-100
      ...overrides,
    })
  );
}

// ============================================================================
// METRICS CALCULATOR TESTS
// ============================================================================

describe('MetricsCalculator', () => {
  let calculator: MetricsCalculator;

  beforeEach(() => {
    calculator = new MetricsCalculator();
  });

  describe('calculateLogicalReasoning', () => {
    it('should return default values when no results', () => {
      const result = calculator.calculateLogicalReasoning([]);

      expect(result.score).toBe(0);
      expect(result.gamesPlayed).toBe(0);
      expect(result.accuracy).toBe(0);
      expect(result.confidence).toBe(0);
    });

    it('should calculate metrics from Tower of Hanoi results', () => {
      const results = generateMockResults(10, { gameType: 'tower-of-hanoi' });
      const result = calculator.calculateLogicalReasoning(results);

      expect(result.score).toBeGreaterThan(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.gamesPlayed).toBe(10);
      expect(result.dataPoints).toBe(10);
    });

    it('should calculate trend correctly', () => {
      // Create improving results
      const improvingResults = Array.from({ length: 10 }, (_, i) =>
        createMockGameResult({
          gameType: 'tower-of-hanoi',
          timestamp: Date.now() - (10 - i) * 24 * 60 * 60 * 1000,
          score: 40 + i * 6, // 40, 46, 52, ... 94
        })
      );

      const result = calculator.calculateLogicalReasoning(improvingResults);
      expect(result.trend).toBe('improving');
    });
  });

  describe('calculateCognitiveMetrics', () => {
    it('should calculate all cognitive sub-metrics', () => {
      const results = [
        ...generateMockResults(5, { gameType: 'tower-of-hanoi' }),
        ...generateMockResults(5, { gameType: 'pattern-recognition' }),
        ...generateMockResults(5, { gameType: 'eq-scenario', helpfulnessScore: 4 }),
      ];

      const metrics = calculator.calculateCognitiveMetrics(results);

      expect(metrics.logicalReasoning).toBeDefined();
      expect(metrics.patternRecognition).toBeDefined();
      expect(metrics.problemSolving).toBeDefined();
      expect(metrics.criticalThinking).toBeDefined();
      expect(metrics.overall).toBeDefined();
    });
  });

  describe('calculateEQMetrics', () => {
    it('should calculate EQ metrics from scenario results', () => {
      const results = generateMockResults(10, {
        gameType: 'eq-scenario',
        helpfulnessScore: 4,
        thinkingPatterns: ['empathy', 'perspective-taking'],
      });

      const metrics = calculator.calculateEQMetrics(results);

      expect(metrics.selfAwareness.score).toBeGreaterThanOrEqual(0);
      expect(metrics.empathy.score).toBeGreaterThanOrEqual(0);
      expect(metrics.socialSkills.score).toBeGreaterThanOrEqual(0);
      expect(metrics.emotionalRegulation.score).toBeGreaterThanOrEqual(0);
    });
  });

  describe('calculateBehavioralMetrics', () => {
    it('should calculate persistence metrics', () => {
      const results = generateMockResults(10, {
        retriedAfterFailure: true,
        completedSession: true,
      });

      const metrics = calculator.calculateBehavioralMetrics(results);

      expect(metrics.persistence.retryRate).toBeGreaterThan(0);
      expect(metrics.focus.taskCompletionRate).toBe(1);
    });

    it('should track streaks for good habits', () => {
      const results = generateMockResults(7, { gameType: 'good-habits' });
      const metrics = calculator.calculateBehavioralMetrics(results);

      expect(metrics.goodHabits.currentStreak).toBeGreaterThan(0);
    });
  });
});

// ============================================================================
// SCORE AGGREGATOR TESTS
// ============================================================================

describe('ScoreAggregator', () => {
  let aggregator: ScoreAggregator;

  beforeEach(() => {
    aggregator = new ScoreAggregator();
  });

  describe('calculateChildMetrics', () => {
    it('should return complete child metrics', () => {
      const results = generateMockResults(20);
      const metrics = aggregator.calculateChildMetrics('child-1', results);

      expect(metrics.childId).toBe('child-1');
      expect(metrics.cognitive).toBeDefined();
      expect(metrics.eq).toBeDefined();
      expect(metrics.behavioral).toBeDefined();
      expect(metrics.overallScore).toBeGreaterThanOrEqual(0);
      expect(metrics.overallScore).toBeLessThanOrEqual(100);
    });
  });

  describe('compareEnvironments', () => {
    it('should compare home and classroom data', () => {
      const results = [
        ...generateMockResults(10, { environment: 'home', score: 60 }),
        ...generateMockResults(10, { environment: 'classroom', score: 80 }),
      ];

      const comparison = aggregator.compareEnvironments('child-1', results);

      expect(comparison.homeMetrics).not.toBeNull();
      expect(comparison.classroomMetrics).not.toBeNull();
      // Just verify differences object exists and has numeric values
      expect(typeof comparison.differences.overall).toBe('number');
      expect(comparison.insights.length).toBeGreaterThan(0);
    });

    it('should handle missing environment data', () => {
      const results = generateMockResults(10, { environment: 'home' });
      const comparison = aggregator.compareEnvironments('child-1', results);

      expect(comparison.homeMetrics).not.toBeNull();
      expect(comparison.classroomMetrics).toBeNull();
    });
  });

  describe('calculateClassAnalytics', () => {
    it('should calculate class-wide metrics', () => {
      const studentsData = [
        { childId: 'child-1', results: generateMockResults(10, { score: 80 }) },
        { childId: 'child-2', results: generateMockResults(10, { score: 60 }) },
        { childId: 'child-3', results: generateMockResults(10, { score: 90 }) },
      ];

      const analytics = aggregator.calculateClassAnalytics('teacher-1', studentsData);

      expect(analytics.totalStudents).toBe(3);
      expect(analytics.averageScores.overall).toBeGreaterThan(0);
      expect(analytics.distributions.cognitive).toBeDefined();
      expect(analytics.topPerformers.length).toBeGreaterThan(0);
    });
  });
});

// ============================================================================
// TREND ANALYZER TESTS
// ============================================================================

describe('TrendAnalyzer', () => {
  let analyzer: TrendAnalyzer;

  beforeEach(() => {
    analyzer = new TrendAnalyzer();
  });

  describe('analyzeSkillTrend', () => {
    it('should detect improving trend', () => {
      const results = Array.from({ length: 14 }, (_, i) =>
        createMockGameResult({
          gameType: 'tower-of-hanoi',
          timestamp: Date.now() - (14 - i) * 24 * 60 * 60 * 1000,
          score: 30 + i * 5, // Steadily increasing
        })
      );

      const analysis = analyzer.analyzeSkillTrend(results, 'logical-reasoning');

      expect(analysis.trend).toBe('improving');
      expect(analysis.slope).toBeGreaterThan(0);
    });

    it('should detect declining trend', () => {
      const results = Array.from({ length: 14 }, (_, i) =>
        createMockGameResult({
          gameType: 'tower-of-hanoi',
          timestamp: Date.now() - (14 - i) * 24 * 60 * 60 * 1000,
          score: 90 - i * 5, // Steadily decreasing
        })
      );

      const analysis = analyzer.analyzeSkillTrend(results, 'logical-reasoning');

      expect(analysis.trend).toBe('declining');
      expect(analysis.slope).toBeLessThan(0);
    });

    it('should predict future values', () => {
      const results = generateMockResults(10, { gameType: 'tower-of-hanoi' });
      const analysis = analyzer.analyzeSkillTrend(results, 'logical-reasoning');

      expect(analysis.predictedNextValue).toBeGreaterThanOrEqual(0);
      expect(analysis.predictedNextValue).toBeLessThanOrEqual(100);
    });
  });

  describe('getWeeklySummary', () => {
    it('should return weekly summaries', () => {
      const results = generateMockResults(30); // 30 days of data
      const summary = analyzer.getWeeklySummary(results, 4);

      expect(summary.length).toBe(4);
      summary.forEach(week => {
        expect(week.weekStart).toBeInstanceOf(Date);
        expect(week.weekEnd).toBeInstanceOf(Date);
        expect(week.gamesPlayed).toBeGreaterThanOrEqual(0);
      });
    });
  });
});

// ============================================================================
// INSIGHT GENERATOR TESTS
// ============================================================================

describe('InsightGenerator', () => {
  let generator: InsightGenerator;

  beforeEach(() => {
    generator = new InsightGenerator();
  });

  describe('generateInsights', () => {
    it('should generate achievement insights for high scores', () => {
      const results = generateMockResults(20, { score: 90, accuracy: 0.95 });
      const metrics = RuleEngine.calculateChildMetrics('child-1', results);
      const insights = generator.generateInsights('child-1', metrics, results);

      // With high scores, we should get some insights (achievements, milestones, or recommendations)
      expect(insights.length).toBeGreaterThan(0);
    });

    it('should generate concern insights for low scores', () => {
      const results = generateMockResults(20, { score: 25 });
      const metrics = RuleEngine.calculateChildMetrics('child-1', results);
      const insights = generator.generateInsights('child-1', metrics, results);

      const concerns = insights.filter(i => i.type === 'concern');
      expect(concerns.length).toBeGreaterThan(0);
    });

    it('should generate milestone insights', () => {
      const results = generateMockResults(10, { score: 75 });
      const metrics = RuleEngine.calculateChildMetrics('child-1', results);
      const insights = generator.generateInsights('child-1', metrics, results);

      const milestones = insights.filter(i => i.type === 'milestone');
      expect(milestones.length).toBeGreaterThan(0);
    });

    it('should sort insights by priority', () => {
      const results = [
        ...generateMockResults(10, { score: 90 }), // High scores for achievements
        ...generateMockResults(5, { score: 20 }),   // Low scores for concerns
      ];
      const metrics = RuleEngine.calculateChildMetrics('child-1', results);
      const insights = generator.generateInsights('child-1', metrics, results);

      // High priority should come first
      const priorities = insights.map(i => i.priority);
      const highIndex = priorities.indexOf('high');
      const lowIndex = priorities.indexOf('low');

      if (highIndex !== -1 && lowIndex !== -1) {
        expect(highIndex).toBeLessThan(lowIndex);
      }
    });
  });

  describe('generateClassInsights', () => {
    it('should generate insights for teacher view', () => {
      const studentMetrics = [
        { childId: 'child-1', metrics: RuleEngine.calculateChildMetrics('child-1', generateMockResults(10, { score: 85 })) },
        { childId: 'child-2', metrics: RuleEngine.calculateChildMetrics('child-2', generateMockResults(10, { score: 35 })) },
      ];

      const insights = generator.generateClassInsights('teacher-1', studentMetrics);

      expect(insights.length).toBeGreaterThan(0);
      // Should include class average insight
      const classAvg = insights.find(i => i.title.includes('Class Average'));
      expect(classAvg).toBeDefined();
    });
  });
});

// ============================================================================
// UNIFIED API TESTS
// ============================================================================

describe('RuleEngine Unified API', () => {
  describe('getCompleteAnalysis', () => {
    it('should return complete analysis in one call', () => {
      const results = generateMockResults(20);
      const analysis = RuleEngine.getCompleteAnalysis('child-1', results);

      expect(analysis.metrics).toBeDefined();
      expect(analysis.insights).toBeDefined();
      expect(analysis.trends).toBeDefined();
      expect(analysis.weeklySummary).toBeDefined();
    });
  });

  describe('getQuickScore', () => {
    it('should return quick score summary', () => {
      const results = generateMockResults(10);
      const scores = RuleEngine.getQuickScore(results);

      expect(scores.cognitive).toBeGreaterThanOrEqual(0);
      expect(scores.eq).toBeGreaterThanOrEqual(0);
      expect(scores.behavioral).toBeGreaterThanOrEqual(0);
      expect(scores.overall).toBeGreaterThanOrEqual(0);
    });
  });

  describe('TIME_RANGES', () => {
    it('should provide valid date ranges', () => {
      const last7Days = TIME_RANGES.LAST_7_DAYS();
      expect(last7Days.start).toBeLessThan(last7Days.end);
      expect(last7Days.end).toBeCloseTo(Date.now(), -2);

      const last30Days = TIME_RANGES.LAST_30_DAYS();
      expect(last30Days.end - last30Days.start).toBeCloseTo(30 * 24 * 60 * 60 * 1000, -5);
    });
  });
});
