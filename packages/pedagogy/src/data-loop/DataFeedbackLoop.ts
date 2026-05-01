/**
 * Data Feedback Loop — Engine
 *
 * The self-learning system. Analyzes aggregate question performance
 * to discover: which questions fail, which patterns emerge, which
 * interventions work.
 *
 * Over time: the system becomes smarter than its initial design.
 *
 * Pure logic — no I/O, no side effects.
 * Receives aggregated data, returns insights + recommendations.
 */

import type {
  QuestionDiagnostic,
  PatternInsight,
  InterventionEffectiveness,
  SystemLearning,
  SystemAction,
} from './types';
import type { InterventionRecord } from '../intervention/types';

/** Failure rate above this → flag question for review */
const FAILURE_FLAG_THRESHOLD = 0.60;
/** Min attempts before a question diagnostic is meaningful */
const MIN_ATTEMPTS_FOR_DIAGNOSTIC = 10;
/** Rage tap count above this → bad UX on this question */
const RAGE_TAP_FLAG_THRESHOLD = 3;

export class DataFeedbackLoop {
  /**
   * Analyze per-question performance across all children.
   * Input: aggregated answer records grouped by question.
   */
  analyzeQuestions(
    questionStats: readonly QuestionStat[],
  ): readonly QuestionDiagnostic[] {
    return questionStats
      .filter((q) => q.totalAttempts >= MIN_ATTEMPTS_FOR_DIAGNOSTIC)
      .map((q) => this.diagnoseQuestion(q));
  }

  /**
   * Discover patterns from question diagnostics.
   */
  discoverPatterns(diagnostics: readonly QuestionDiagnostic[]): readonly PatternInsight[] {
    const insights: PatternInsight[] = [];
    const now = Date.now();

    // Pattern: failure clusters (multiple questions in same sub-skill failing)
    const bySubSkill = this.groupBy(diagnostics, (d) => d.subSkillId);
    for (const [subSkillId, group] of bySubSkill) {
      const flagged = group.filter((d) => d.flaggedForReview);
      if (flagged.length >= 2) {
        insights.push({
          id: `cluster-${subSkillId}-${now}`,
          type: 'failure-cluster',
          frequency: flagged.length,
          affectedSubSkills: [subSkillId],
          description: `${flagged.length} questions in ${subSkillId} have high failure rates.`,
          confidence: Math.min(flagged.length / 4, 0.95),
          recommendedAction: 'Review and recalibrate difficulty for this sub-skill.',
          discoveredAt: now,
        });
      }
    }

    // Pattern: difficulty mismatch (questions too easy OR too hard across the board)
    const tooEasy = diagnostics.filter((d) => d.failureRate < 0.1 && d.totalAttempts >= 20);
    if (tooEasy.length >= 3) {
      insights.push({
        id: `too-easy-${now}`,
        type: 'difficulty-mismatch',
        frequency: tooEasy.length,
        affectedSubSkills: [...new Set(tooEasy.map((d) => d.subSkillId))],
        description: `${tooEasy.length} questions are too easy (< 10% failure).`,
        confidence: 0.8,
        recommendedAction: 'Consider increasing difficulty or retiring these questions.',
        discoveredAt: now,
      });
    }

    return insights;
  }

  /**
   * Analyze intervention effectiveness from records.
   */
  analyzeInterventions(records: readonly InterventionRecord[]): readonly InterventionEffectiveness[] {
    const byAction = this.groupBy(records, (r) => r.strategy.action);
    const results: InterventionEffectiveness[] = [];

    for (const [action, group] of byAction) {
      const effective = group.filter((r) => r.effective === true);
      const evaluated = group.filter((r) => r.effective !== null);

      results.push({
        action,
        triggerType: group[0]?.strategy.trigger.type ?? 'unknown',
        usageCount: group.length,
        successRate: evaluated.length > 0 ? effective.length / evaluated.length : 0,
        avgAccuracyImprovement: 0, // would need pre/post data
        avgEngagementImprovement: 0,
      });
    }

    return results;
  }

  /**
   * Generate complete system learning from all inputs.
   */
  generateLearnings(
    questionStats: readonly QuestionStat[],
    interventionRecords: readonly InterventionRecord[],
  ): SystemLearning {
    const diagnostics = this.analyzeQuestions(questionStats);
    const insights = this.discoverPatterns(diagnostics);
    const effectiveness = this.analyzeInterventions(interventionRecords);
    const actions = this.generateActions(diagnostics, insights);

    return {
      questionDiagnostics: diagnostics,
      patternInsights: insights,
      interventionEffectiveness: effectiveness,
      recommendedActions: actions,
      computedAt: Date.now(),
      dataPointsAnalyzed: questionStats.reduce((s, q) => s + q.totalAttempts, 0),
    };
  }

  // ── Private ──

  private diagnoseQuestion(stat: QuestionStat): QuestionDiagnostic {
    const failureRate = stat.incorrectCount / stat.totalAttempts;
    const flagged = failureRate >= FAILURE_FLAG_THRESHOLD || stat.rageTapCount >= RAGE_TAP_FLAG_THRESHOLD;
    const qualityScore = this.computeQualityScore(failureRate, stat.avgResponseTimeMs, stat.rageTapCount);

    return {
      questionId: stat.questionId,
      subSkillId: stat.subSkillId,
      moduleId: stat.moduleId,
      failureRate,
      avgResponseTimeMs: stat.avgResponseTimeMs,
      commonWrongChoiceId: stat.commonWrongChoiceId,
      avgConfidence: stat.avgConfidence,
      totalAttempts: stat.totalAttempts,
      rageTapCount: stat.rageTapCount,
      flaggedForReview: flagged,
      qualityScore,
    };
  }

  private computeQualityScore(failureRate: number, avgTime: number, rageTaps: number): number {
    // Ideal: 30-50% failure (challenging but fair), moderate time, no rage taps
    let score = 1.0;
    if (failureRate > 0.7) score -= 0.4;
    else if (failureRate < 0.1) score -= 0.2;
    if (rageTaps > 0) score -= Math.min(rageTaps * 0.1, 0.3);
    if (avgTime > 30_000) score -= 0.1;
    return Math.max(0, score);
  }

  private generateActions(
    diagnostics: readonly QuestionDiagnostic[],
    insights: readonly PatternInsight[],
  ): readonly SystemAction[] {
    const actions: SystemAction[] = [];

    for (const d of diagnostics) {
      if (d.failureRate > 0.8) {
        actions.push({ type: 'flag-question', targetId: d.questionId, priority: 1, reason: `Extreme failure rate (${Math.round(d.failureRate * 100)}%).`, confidence: 0.9 });
      } else if (d.rageTapCount >= RAGE_TAP_FLAG_THRESHOLD) {
        actions.push({ type: 'adjust-difficulty', targetId: d.questionId, priority: 2, reason: `High rage-tap count (${d.rageTapCount}).`, confidence: 0.85 });
      }
    }

    for (const i of insights) {
      if (i.type === 'failure-cluster') {
        actions.push({ type: 'reorder-set', targetId: i.affectedSubSkills[0], priority: 3, reason: i.description, confidence: i.confidence });
      }
    }

    return actions.sort((a, b) => a.priority - b.priority);
  }

  private groupBy<T>(items: readonly T[], key: (item: T) => string): Map<string, T[]> {
    const map = new Map<string, T[]>();
    for (const item of items) {
      const k = key(item);
      const group = map.get(k) ?? [];
      group.push(item);
      map.set(k, group);
    }
    return map;
  }
}

/** Input format for question statistics (aggregated from answer records) */
export interface QuestionStat {
  readonly questionId: string;
  readonly subSkillId: string;
  readonly moduleId: string;
  readonly totalAttempts: number;
  readonly incorrectCount: number;
  readonly avgResponseTimeMs: number;
  readonly avgConfidence: number;
  readonly rageTapCount: number;
  readonly commonWrongChoiceId: string | null;
}

