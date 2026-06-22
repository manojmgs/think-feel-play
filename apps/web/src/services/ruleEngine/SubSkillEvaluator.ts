/**
 * Sub-Skill Evaluator
 *
 * Evaluates child performance at the sub-skill level.
 * Provides per-subskill mastery calculations, weak sub-skill identification,
 * and recommendations based on sub-skill performance.
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 7: Rule Engine Enhancements
 */

import {
  MAIN_SKILLS,
  EQ_SUB_SKILLS,
  LOGIC_SUB_SKILLS,
  type MainSkillId,
  type SubSkillId,
  type EQSubSkillId,
  type LogicSubSkillId,
  type MasteryLevel,
  getMasteryLevel,
  getSubSkillsForAge,
  getSubSkillDetails,
  MASTERY_THRESHOLDS,
} from '@/config/skillsConfig';
import type { DifficultyLevelValue } from '@/config/questionConfig';
import type {
  SubSkillMetricScore,
  SubSkillScores,
  SubSkillTestResult,
  ExtendedChildMetrics,
  CoverageStatus,
  QuestionSet,
} from '@pequemente/shared/types/skills';
import { subSkillCoverageService } from '../SubSkillCoverageService';
import type { GameResult } from './types';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Result of evaluating a question set
 */
export interface QuestionSetEvaluation {
  overallScore: number;
  subSkillBreakdown: Record<SubSkillId, number>;
  masteredSubSkills: SubSkillId[];
  proficientSubSkills: SubSkillId[];
  needsWorkSubSkills: SubSkillId[];
  recommendations: string[];
  timeSpentMinutes: number;
}

/**
 * Recommendation for next focus area
 */
export interface FocusRecommendation {
  subSkills: SubSkillId[];
  reason: string;
  suggestedDifficulty: DifficultyLevelValue;
  estimatedSessionMinutes: number;
  confidence: number;
}

/**
 * Sub-skill performance snapshot
 */
export interface SubSkillSnapshot {
  subSkillId: SubSkillId;
  mainSkill: MainSkillId;
  name: string;
  icon: string;
  score: number;
  mastery: SubSkillMetricScore['mastery'];
  trend: 'improving' | 'stable' | 'declining';
  needsAttention: boolean;
  dataPoints: number;
  lastTestedAt: number;
}

// ============================================================================
// EVALUATOR CLASS
// ============================================================================

export class SubSkillEvaluator {
  /**
   * Evaluate performance on a specific sub-skill from game results
   */
  evaluateSubSkillPerformance(
    childId: string,
    childAge: number,
    subSkill: SubSkillId,
    results: GameResult[]
  ): SubSkillMetricScore {
    // Filter results relevant to this sub-skill
    const relevantResults = results.filter(r => {
      // Check if the result has sub-skill metadata
      // Game results should have thinkingPatterns or other indicators
      return this.resultRelatesToSubSkill(r, subSkill);
    });

    if (relevantResults.length === 0) {
      // Return empty metrics
      return this.createEmptyMetrics(subSkill);
    }

    // Calculate metrics
    const totalAttempts = relevantResults.reduce((sum, r) => sum + r.totalAttempts, 0);
    const correctAttempts = relevantResults.reduce((sum, r) => sum + r.correctAttempts, 0);
    const totalScore = relevantResults.reduce((sum, r) => sum + r.score, 0);
    const avgScore = totalScore / relevantResults.length;
    const avgTime = relevantResults.reduce((sum, r) => sum + r.timeSpentSeconds, 0) / relevantResults.length;

    // Calculate trend from recent results
    const recentScores = relevantResults.slice(0, 10).map(r => r.score);
    const trend = this.calculateTrend(recentScores);

    // Determine highest difficulty reached
    const difficultyOrder = ['easy', 'medium', 'hard', 'expert'] as const;
    let highestDifficulty: DifficultyLevelValue = 'easy';
    for (const r of relevantResults) {
      if (r.difficulty) {
        const rIdx = difficultyOrder.indexOf(r.difficulty);
        const hIdx = difficultyOrder.indexOf(highestDifficulty);
        if (rIdx > hIdx) {
          highestDifficulty = r.difficulty;
        }
      }
    }

    // Count consecutive successes (score >= 80)
    let consecutiveSuccesses = 0;
    const sortedByTime = [...relevantResults].sort((a, b) => b.timestamp - a.timestamp);
    for (const r of sortedByTime) {
      if (r.score >= 80) {
        consecutiveSuccesses++;
      } else {
        break;
      }
    }

    return {
      subSkillId: subSkill,
      score: Math.round(avgScore),
      trend,
      mastery: getMasteryLevel(avgScore) as SubSkillMetricScore['mastery'],
      totalAttempts,
      correctAttempts,
      avgTimeSeconds: Math.round(avgTime),
      lastTestedAt: sortedByTime[0]?.timestamp || 0,
      difficultyReached: highestDifficulty,
      consecutiveSuccesses,
      needsAttention: avgScore < MASTERY_THRESHOLDS.DEVELOPING.min, // < 60%
      confidence: Math.min(1, relevantResults.length / 10),
      dataPoints: relevantResults.length,
    };
  }

  /**
   * Get complete sub-skill mastery map for a child
   */
  getSubSkillMasteryMap(
    childId: string,
    childAge: number,
    results: GameResult[]
  ): SubSkillScores {
    const eqScores: Partial<Record<EQSubSkillId, SubSkillMetricScore>> = {};
    const logicScores: Partial<Record<LogicSubSkillId, SubSkillMetricScore>> = {};

    // Get applicable sub-skills for age
    const eqSubSkills = getSubSkillsForAge(childAge, MAIN_SKILLS.EQ) as EQSubSkillId[];
    const logicSubSkills = getSubSkillsForAge(childAge, MAIN_SKILLS.LOGIC) as LogicSubSkillId[];

    // Evaluate each EQ sub-skill
    for (const subSkill of eqSubSkills) {
      const metrics = this.evaluateSubSkillPerformance(childId, childAge, subSkill, results);
      eqScores[subSkill] = metrics;
    }

    // Evaluate each Logic sub-skill
    for (const subSkill of logicSubSkills) {
      const metrics = this.evaluateSubSkillPerformance(childId, childAge, subSkill, results);
      logicScores[subSkill] = metrics;
    }

    // Also include data from coverage service (which has localStorage history)
    const coverageMetrics = subSkillCoverageService.getAllSubSkillMetrics(childId);

    // Merge coverage data with game result data
    for (const [id, metric] of Object.entries(coverageMetrics.EQ)) {
      if (metric && !eqScores[id as EQSubSkillId]) {
        eqScores[id as EQSubSkillId] = metric;
      }
    }

    for (const [id, metric] of Object.entries(coverageMetrics.LOGIC)) {
      if (metric && !logicScores[id as LogicSubSkillId]) {
        logicScores[id as LogicSubSkillId] = metric;
      }
    }

    return {
      EQ: eqScores,
      LOGIC: logicScores,
    };
  }

  /**
   * Identify sub-skills needing attention (score < threshold)
   */
  identifyWeakSubSkills(
    childId: string,
    childAge: number,
    results: GameResult[],
    threshold: number = 70
  ): SubSkillId[] {
    const masteryMap = this.getSubSkillMasteryMap(childId, childAge, results);
    const weakSubSkills: { id: SubSkillId; score: number }[] = [];

    // Check EQ sub-skills
    for (const [id, metrics] of Object.entries(masteryMap.EQ)) {
      if (metrics && metrics.score < threshold && metrics.dataPoints > 0) {
        weakSubSkills.push({ id: id as SubSkillId, score: metrics.score });
      }
    }

    // Check Logic sub-skills
    for (const [id, metrics] of Object.entries(masteryMap.LOGIC)) {
      if (metrics && metrics.score < threshold && metrics.dataPoints > 0) {
        weakSubSkills.push({ id: id as SubSkillId, score: metrics.score });
      }
    }

    // Sort by score (weakest first)
    return weakSubSkills
      .sort((a, b) => a.score - b.score)
      .map(w => w.id);
  }

  /**
   * Get adaptive recommendation for next focus area
   */
  recommendNextFocus(
    childId: string,
    childAge: number,
    results: GameResult[],
    mainSkill?: MainSkillId
  ): FocusRecommendation {
    // Get coverage status to prioritize uncovered skills
    const eqCoverage = subSkillCoverageService.getCoverageStatus(childId, childAge, MAIN_SKILLS.EQ);
    const logicCoverage = subSkillCoverageService.getCoverageStatus(childId, childAge, MAIN_SKILLS.LOGIC);

    // Get weak sub-skills
    const allWeakSubSkills = this.identifyWeakSubSkills(childId, childAge, results, 70);

    // Filter by main skill if specified
    let weakSubSkills = allWeakSubSkills;
    if (mainSkill) {
      const prefix = mainSkill === MAIN_SKILLS.EQ ? 'EQ_' : 'LOGIC_';
      weakSubSkills = allWeakSubSkills.filter(s => s.startsWith(prefix));
    }

    // Prioritize:
    // 1. Weak sub-skills that are also uncovered in current cycle
    // 2. Just uncovered sub-skills
    // 3. Just weak sub-skills
    let prioritizedSubSkills: SubSkillId[] = [];
    let reason = '';

    const uncoveredSubSkills = mainSkill
      ? (mainSkill === MAIN_SKILLS.EQ ? eqCoverage.pending : logicCoverage.pending)
      : [...eqCoverage.pending, ...logicCoverage.pending];

    const weakAndUncovered = weakSubSkills.filter(s => uncoveredSubSkills.includes(s));

    if (weakAndUncovered.length > 0) {
      prioritizedSubSkills = weakAndUncovered.slice(0, 3);
      reason = 'Focus on weak sub-skills not yet tested this cycle';
    } else if (uncoveredSubSkills.length > 0) {
      prioritizedSubSkills = uncoveredSubSkills.slice(0, 3) as SubSkillId[];
      reason = 'Continue testing uncovered sub-skills for complete coverage';
    } else if (weakSubSkills.length > 0) {
      prioritizedSubSkills = weakSubSkills.slice(0, 3);
      reason = 'Practice weak sub-skills to improve mastery';
    } else {
      // All good! Pick a random subset for practice
      const allApplicable = [
        ...getSubSkillsForAge(childAge, MAIN_SKILLS.EQ),
        ...getSubSkillsForAge(childAge, MAIN_SKILLS.LOGIC),
      ];
      prioritizedSubSkills = allApplicable.slice(0, 3);
      reason = 'Excellent progress! Continue practicing to maintain skills';
    }

    // Suggest difficulty based on overall performance
    const avgOverallScore = this.calculateOverallAverage(childId, childAge, results);
    let suggestedDifficulty: DifficultyLevelValue = 'medium';
    if (avgOverallScore >= 85) {
      suggestedDifficulty = 'hard';
    } else if (avgOverallScore >= 70) {
      suggestedDifficulty = 'medium';
    } else if (avgOverallScore >= 50) {
      suggestedDifficulty = 'easy';
    } else {
      suggestedDifficulty = 'easy';
    }

    // Estimate session time based on age
    let estimatedMinutes = 15;
    if (childAge <= 5) estimatedMinutes = 10;
    else if (childAge <= 7) estimatedMinutes = 15;
    else if (childAge <= 10) estimatedMinutes = 20;
    else if (childAge <= 13) estimatedMinutes = 25;
    else estimatedMinutes = 30;

    return {
      subSkills: prioritizedSubSkills,
      reason,
      suggestedDifficulty,
      estimatedSessionMinutes: estimatedMinutes,
      confidence: results.length >= 10 ? 0.9 : 0.6,
    };
  }

  /**
   * Evaluate performance on a question set
   */
  evaluateQuestionSetPerformance(
    childId: string,
    childAge: number,
    questionSet: QuestionSet,
    results: SubSkillTestResult[]
  ): QuestionSetEvaluation {
    const subSkillBreakdown: Record<string, number> = {};
    const masteredSubSkills: SubSkillId[] = [];
    const proficientSubSkills: SubSkillId[] = [];
    const needsWorkSubSkills: SubSkillId[] = [];
    const recommendations: string[] = [];

    let totalScore = 0;
    let totalTime = 0;

    for (const result of results) {
      subSkillBreakdown[result.subSkillId] = result.score;
      totalScore += result.score;
      totalTime += result.timeSpentSeconds;

      // Categorize by mastery
      if (result.score >= MASTERY_THRESHOLDS.MASTERED.min) {
        masteredSubSkills.push(result.subSkillId as SubSkillId);
      } else if (result.score >= MASTERY_THRESHOLDS.PROFICIENT.min) {
        proficientSubSkills.push(result.subSkillId as SubSkillId);
      } else {
        needsWorkSubSkills.push(result.subSkillId as SubSkillId);
      }
    }

    const overallScore = results.length > 0 ? Math.round(totalScore / results.length) : 0;

    // Generate recommendations
    if (masteredSubSkills.length === results.length) {
      recommendations.push('Excellent work! Consider trying a harder difficulty level.');
    } else if (needsWorkSubSkills.length > results.length / 2) {
      recommendations.push('Focus on the challenging areas with more practice.');
      for (const subSkill of needsWorkSubSkills.slice(0, 3)) {
        const details = getSubSkillDetails(subSkill);
        if (details) {
          recommendations.push(`Practice more: ${details.name}`);
        }
      }
    } else {
      recommendations.push('Good progress! Keep practicing to strengthen all skills.');
    }

    return {
      overallScore,
      subSkillBreakdown: subSkillBreakdown as Record<SubSkillId, number>,
      masteredSubSkills,
      proficientSubSkills,
      needsWorkSubSkills,
      recommendations,
      timeSpentMinutes: Math.round(totalTime / 60),
    };
  }

  /**
   * Get extended child metrics with sub-skill breakdown
   */
  getExtendedChildMetrics(
    childId: string,
    childAge: number,
    results: GameResult[]
  ): ExtendedChildMetrics {
    const subSkillScores = this.getSubSkillMasteryMap(childId, childAge, results);
    const eqCoverage = subSkillCoverageService.getCoverageStatus(childId, childAge, MAIN_SKILLS.EQ);
    const logicCoverage = subSkillCoverageService.getCoverageStatus(childId, childAge, MAIN_SKILLS.LOGIC);

    const weakSubSkills = this.identifyWeakSubSkills(childId, childAge, results, 70);
    const recommendation = this.recommendNextFocus(childId, childAge, results);

    return {
      childId,
      calculatedAt: Date.now(),
      subSkillScores,
      coverageStatus: {
        EQ: eqCoverage,
        LOGIC: logicCoverage,
      },
      weakSubSkills,
      recommendedFocus: recommendation.subSkills,
      recommendedDifficulty: recommendation.suggestedDifficulty,
    };
  }

  /**
   * Get a snapshot of all sub-skill performance (for UI display)
   */
  getSubSkillSnapshots(
    childId: string,
    childAge: number,
    results: GameResult[],
    mainSkill?: MainSkillId
  ): SubSkillSnapshot[] {
    const masteryMap = this.getSubSkillMasteryMap(childId, childAge, results);
    const snapshots: SubSkillSnapshot[] = [];

    const processSubSkill = (subSkillId: SubSkillId, mainSkillId: MainSkillId) => {
      const details = getSubSkillDetails(subSkillId);
      const metrics = mainSkillId === MAIN_SKILLS.EQ
        ? masteryMap.EQ[subSkillId as EQSubSkillId]
        : masteryMap.LOGIC[subSkillId as LogicSubSkillId];

      if (details) {
        snapshots.push({
          subSkillId,
          mainSkill: mainSkillId,
          name: details.name,
          icon: details.icon,
          score: metrics?.score ?? 0,
          mastery: metrics?.mastery ?? 'NOT_STARTED',
          trend: metrics?.trend ?? 'stable',
          needsAttention: metrics?.needsAttention ?? false,
          dataPoints: metrics?.dataPoints ?? 0,
          lastTestedAt: metrics?.lastTestedAt ?? 0,
        });
      }
    };

    if (!mainSkill || mainSkill === MAIN_SKILLS.EQ) {
      const eqSubSkills = getSubSkillsForAge(childAge, MAIN_SKILLS.EQ);
      for (const subSkill of eqSubSkills) {
        processSubSkill(subSkill, MAIN_SKILLS.EQ);
      }
    }

    if (!mainSkill || mainSkill === MAIN_SKILLS.LOGIC) {
      const logicSubSkills = getSubSkillsForAge(childAge, MAIN_SKILLS.LOGIC);
      for (const subSkill of logicSubSkills) {
        processSubSkill(subSkill, MAIN_SKILLS.LOGIC);
      }
    }

    return snapshots;
  }

  // ============================================================================
  // PRIVATE HELPERS
  // ============================================================================

  /**
   * Check if a game result relates to a specific sub-skill
   * This uses heuristics based on game type and thinking patterns
   */
  private resultRelatesToSubSkill(result: GameResult, subSkill: SubSkillId): boolean {
    // Check explicit sub-skill tag if available
    const resultWithSubSkill = result as GameResult & { subSkill?: SubSkillId };
    if (resultWithSubSkill.subSkill) {
      return resultWithSubSkill.subSkill === subSkill;
    }

    // Map game types to sub-skills
    const gameTypeToSubSkills: Record<string, SubSkillId[]> = {
      'eq-scenario': [
        EQ_SUB_SKILLS.EMOTION_AWARENESS,
        EQ_SUB_SKILLS.SELF_AWARENESS,
        EQ_SUB_SKILLS.EMPATHY,
        EQ_SUB_SKILLS.SOCIAL_SKILLS,
      ],
      'consequence-question': [
        EQ_SUB_SKILLS.EMOTION_UNDERSTANDING,
        EQ_SUB_SKILLS.SELF_REGULATION,
        EQ_SUB_SKILLS.CONFLICT_RESOLUTION,
      ],
      'logic-puzzle': [
        LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
        LOGIC_SUB_SKILLS.DEDUCTIVE,
        LOGIC_SUB_SKILLS.STRATEGIC,
      ],
      'pattern-recognition': [
        LOGIC_SUB_SKILLS.PATTERNS,
        LOGIC_SUB_SKILLS.CLASSIFICATION,
        LOGIC_SUB_SKILLS.COMPARING,
      ],
      'tower-of-hanoi': [
        LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
        LOGIC_SUB_SKILLS.STRATEGIC,
        LOGIC_SUB_SKILLS.CONDITIONAL,
      ],
      'santa-delivery': [
        LOGIC_SUB_SKILLS.STRATEGIC,
        LOGIC_SUB_SKILLS.PROBLEM_SOLVING,
      ],
    };

    const relatedSubSkills = gameTypeToSubSkills[result.gameType] || [];
    return relatedSubSkills.includes(subSkill);
  }

  /**
   * Create empty metrics for a sub-skill with no data
   */
  private createEmptyMetrics(subSkill: SubSkillId): SubSkillMetricScore {
    return {
      subSkillId: subSkill,
      score: 0,
      trend: 'stable',
      mastery: 'NOT_STARTED' as SubSkillMetricScore['mastery'],
      totalAttempts: 0,
      correctAttempts: 0,
      avgTimeSeconds: 0,
      lastTestedAt: 0,
      difficultyReached: 'easy',
      consecutiveSuccesses: 0,
      needsAttention: false,
      confidence: 0,
      dataPoints: 0,
    };
  }

  /**
   * Calculate trend from an array of scores
   */
  private calculateTrend(scores: number[]): 'improving' | 'stable' | 'declining' {
    if (scores.length < 3) return 'stable';

    const mid = Math.floor(scores.length / 2);
    const recentAvg = scores.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
    const olderAvg = scores.slice(mid).reduce((a, b) => a + b, 0) / (scores.length - mid);

    const diff = recentAvg - olderAvg;

    if (diff > 10) return 'improving';
    if (diff < -10) return 'declining';
    return 'stable';
  }

  /**
   * Calculate overall average score
   */
  private calculateOverallAverage(
    childId: string,
    childAge: number,
    results: GameResult[]
  ): number {
    if (results.length === 0) return 0;
    const totalScore = results.reduce((sum, r) => sum + r.score, 0);
    return totalScore / results.length;
  }
}

// Singleton instance
export const subSkillEvaluator = new SubSkillEvaluator();

export default subSkillEvaluator;
