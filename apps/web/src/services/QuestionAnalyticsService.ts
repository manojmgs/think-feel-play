/**
 * Question Analytics Service
 *
 * Tracks and analyzes question effectiveness:
 * - Average attempts, time, efficiency per question
 * - Performance by age group
 * - Recommendations for difficulty adjustments
 * - A/B testing for question versions
 */

import type { QuestionAnalytics, QuestionSource, QuestionCategory } from '@pequemente/shared/types/teacherQuestions';
import type { DifficultyLevel } from '@/data/contentTemplates';
import { questionHistoryService } from './QuestionHistoryService';

interface QuestionPerformance {
  questionId: string;
  attempts: number[];
  times: number[];
  efficiencies: number[];
  successes: number;
  failures: number;
  studentIds: Set<string>;
  ageGroups: Map<string, { attempts: number; successes: number; totalTime: number }>;
}

export class QuestionAnalyticsService {
  private analytics: Map<string, QuestionAnalytics> = new Map();
  private readonly STORAGE_KEY = 'question_analytics_v1';
  private readonly MIN_DATA_POINTS = 10; // Minimum attempts before making recommendations

  constructor() {
    this.loadAnalytics();
  }

  /**
   * Record a question attempt
   */
  recordAttempt(
    questionId: string,
    source: QuestionSource,
    category: QuestionCategory,
    studentId: string,
    ageGroup: string,
    attempts: number,
    timeSpent: number, // seconds
    efficiency: number, // 0-1
    correct: boolean
  ): void {
    let analytics = this.analytics.get(questionId);

    if (!analytics) {
      analytics = {
        questionId,
        source,
        category,
        totalAttempts: 0,
        uniqueStudents: 0,
        averageAttempts: 0,
        averageTimeSpent: 0,
        averageEfficiency: 0,
        successRate: 0,
        performanceByAge: {},
        effectiveness: 'needs-more-data',
        lastUpdated: Date.now(),
        dataPoints: 0,
      };
    }

    // Update totals
    analytics.totalAttempts += attempts;
    analytics.dataPoints++;

    // Update age-specific stats
    if (!analytics.performanceByAge[ageGroup]) {
      analytics.performanceByAge[ageGroup] = {
        attempts: 0,
        successRate: 0,
        avgTime: 0,
      };
    }

    const ageStats = analytics.performanceByAge[ageGroup];
    const prevAttempts = ageStats.attempts;
    ageStats.attempts++;

    // Incremental average updates
    ageStats.avgTime = (ageStats.avgTime * prevAttempts + timeSpent) / ageStats.attempts;
    ageStats.successRate = (ageStats.successRate * prevAttempts + (correct ? 1 : 0)) / ageStats.attempts;

    // Recalculate averages
    this.recalculateAverages(questionId);

    // Determine effectiveness
    this.determineEffectiveness(questionId);

    // Save
    this.analytics.set(questionId, analytics);
    this.saveAnalytics();
  }

  /**
   * Recalculate average metrics from raw data
   */
  private recalculateAverages(questionId: string): void {
    const analytics = this.analytics.get(questionId);
    if (!analytics) return;

    // Calculate overall averages from age-specific data
    const ageGroups = Object.values(analytics.performanceByAge);

    if (ageGroups.length === 0) return;

    const totalAttempts = ageGroups.reduce((sum, ag) => sum + ag.attempts, 0);

    analytics.averageTimeSpent = ageGroups.reduce(
      (sum, ag) => sum + ag.avgTime * ag.attempts,
      0
    ) / totalAttempts;

    analytics.successRate = ageGroups.reduce(
      (sum, ag) => sum + ag.successRate * ag.attempts,
      0
    ) / totalAttempts;

    // Rough estimate for average attempts (would need more detailed tracking)
    analytics.averageAttempts = 1 / Math.max(analytics.successRate, 0.1);

    // Efficiency estimate
    analytics.averageEfficiency = Math.max(0, Math.min(1,
      1 - (analytics.averageAttempts - 1) * 0.2
    ));

    analytics.uniqueStudents = ageGroups.reduce((sum, ag) => sum + ag.attempts, 0);
    analytics.lastUpdated = Date.now();
  }

  /**
   * Determine if question is too easy, optimal, or too hard
   */
  private determineEffectiveness(questionId: string): void {
    const analytics = this.analytics.get(questionId);
    if (!analytics) return;

    if (analytics.dataPoints < this.MIN_DATA_POINTS) {
      analytics.effectiveness = 'needs-more-data';
      return;
    }

    const { successRate, averageAttempts } = analytics;

    // Too easy: >90% success rate, <1.5 average attempts
    if (successRate > 0.9 && averageAttempts < 1.5) {
      analytics.effectiveness = 'too-easy';
      return;
    }

    // Too hard: <40% success rate, >3 average attempts
    if (successRate < 0.4 || averageAttempts > 3) {
      analytics.effectiveness = 'too-hard';
      return;
    }

    // Optimal: 40-90% success rate, 1.5-3 average attempts
    analytics.effectiveness = 'optimal';
  }

  /**
   * Get analytics for a question
   */
  getAnalytics(questionId: string): QuestionAnalytics | undefined {
    return this.analytics.get(questionId);
  }

  /**
   * Get all analytics
   */
  getAllAnalytics(): QuestionAnalytics[] {
    return Array.from(this.analytics.values());
  }

  /**
   * Get analytics by category
   */
  getAnalyticsByCategory(category: QuestionCategory): QuestionAnalytics[] {
    return this.getAllAnalytics().filter(a => a.category === category);
  }

  /**
   * Get questions needing attention (too easy/hard)
   */
  getQuestionsNeedingAttention(): QuestionAnalytics[] {
    return this.getAllAnalytics().filter(
      a => a.effectiveness === 'too-easy' || a.effectiveness === 'too-hard'
    );
  }

  /**
   * Get recommendation for difficulty adjustment
   */
  getDifficultyRecommendation(questionId: string): {
    current: DifficultyLevel | 'unknown';
    recommended: DifficultyLevel | null;
    reason: string;
  } | null {
    const analytics = this.analytics.get(questionId);

    if (!analytics || analytics.effectiveness === 'needs-more-data') {
      return null;
    }

    if (analytics.effectiveness === 'optimal') {
      return {
        current: 'unknown',
        recommended: null,
        reason: 'Question is performing optimally for current difficulty',
      };
    }

    const difficultyMap: Record<DifficultyLevel, DifficultyLevel[]> = {
      easy: ['medium'],
      medium: ['easy', 'hard'],
      hard: ['medium', 'expert'],
      expert: ['hard'],
    };

    if (analytics.effectiveness === 'too-easy') {
      return {
        current: 'unknown',
        recommended: 'hard' as DifficultyLevel,
        reason: `Success rate: ${(analytics.successRate * 100).toFixed(0)}% (too high). Consider increasing difficulty.`,
      };
    }

    if (analytics.effectiveness === 'too-hard') {
      return {
        current: 'unknown',
        recommended: 'easy' as DifficultyLevel,
        reason: `Success rate: ${(analytics.successRate * 100).toFixed(0)}% (too low). Consider decreasing difficulty.`,
      };
    }

    return null;
  }

  /**
   * Get age group recommendation
   */
  getAgeGroupRecommendation(questionId: string): {
    currentPerformance: Record<string, number>;
    bestFitAgeGroup: string | null;
    reason: string;
  } | null {
    const analytics = this.analytics.get(questionId);

    if (!analytics || analytics.dataPoints < this.MIN_DATA_POINTS) {
      return null;
    }

    const performanceByAge: Record<string, number> = {};
    let bestAgeGroup: string | null = null;
    let bestScore = 0;

    Object.entries(analytics.performanceByAge).forEach(([ageGroup, stats]) => {
      // Optimal performance: 50-80% success rate
      const score = 1 - Math.abs(stats.successRate - 0.65);
      performanceByAge[ageGroup] = stats.successRate;

      if (score > bestScore) {
        bestScore = score;
        bestAgeGroup = ageGroup;
      }
    });

    return {
      currentPerformance: performanceByAge,
      bestFitAgeGroup: bestAgeGroup,
      reason: `Best performance in age group ${bestAgeGroup} with ${((performanceByAge[bestAgeGroup || ''] || 0) * 100).toFixed(0)}% success rate`,
    };
  }

  /**
   * Get summary statistics
   */
  getSummaryStats(): {
    totalQuestions: number;
    tooEasy: number;
    optimal: number;
    tooHard: number;
    needsMoreData: number;
    avgDataPoints: number;
  } {
    const all = this.getAllAnalytics();

    return {
      totalQuestions: all.length,
      tooEasy: all.filter(a => a.effectiveness === 'too-easy').length,
      optimal: all.filter(a => a.effectiveness === 'optimal').length,
      tooHard: all.filter(a => a.effectiveness === 'too-hard').length,
      needsMoreData: all.filter(a => a.effectiveness === 'needs-more-data').length,
      avgDataPoints: all.reduce((sum, a) => sum + a.dataPoints, 0) / Math.max(all.length, 1),
    };
  }

  /**
   * Export analytics for backup
   */
  exportAnalytics(): string {
    const data = Array.from(this.analytics.entries());
    return JSON.stringify(data, null, 2);
  }

  /**
   * Import analytics from backup
   */
  importAnalytics(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData) as [string, QuestionAnalytics][];
      this.analytics = new Map(data);
      this.saveAnalytics();
      return true;
    } catch (e) {
      console.error('Failed to import analytics', e);
      return false;
    }
  }

  /**
   * Clear all analytics
   */
  clearAnalytics(): void {
    this.analytics.clear();
    this.saveAnalytics();
  }

  /**
   * Clear analytics for a specific question
   */
  clearQuestionAnalytics(questionId: string): void {
    this.analytics.delete(questionId);
    this.saveAnalytics();
  }

  /**
   * Load analytics from localStorage
   */
  private loadAnalytics(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored) as [string, QuestionAnalytics][];
        this.analytics = new Map(data);
      }
    } catch (e) {
      console.error('Failed to load analytics', e);
      this.analytics = new Map();
    }
  }

  /**
   * Save analytics to localStorage
   */
  private saveAnalytics(): void {
    try {
      const data = Array.from(this.analytics.entries());
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save analytics', e);
    }
  }
}

// Singleton instance
export const questionAnalyticsService = new QuestionAnalyticsService();

export default questionAnalyticsService;
