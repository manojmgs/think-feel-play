/**
 * Sub-Skill Coverage Service
 *
 * Tracks which sub-skills a child has been tested on across sessions.
 * Ensures complete coverage of all applicable sub-skills before repeating any.
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 4: Sub-Skill Coverage Tracking
 */

import {
  MAIN_SKILLS,
  type MainSkillId,
  type SubSkillId,
  getSubSkillsForAge,
  getMasteryLevel,
} from '@/config/skillsConfig';
import type {
  CoverageStatus,
  SubSkillTestResult,
  CycleReport,
  SubSkillMetricScore,
} from '@pequemente/shared/types/skills';

// ============================================================================
// STORAGE
// ============================================================================

const STORAGE_KEY_PREFIX = 'subskill_coverage_';
const MAX_HISTORY_PER_SKILL = 50; // Keep last 50 results per sub-skill

interface StoredCoverageData {
  childId: string;
  cycles: {
    EQ: CycleData;
    LOGIC: CycleData;
  };
  subSkillHistory: Record<string, SubSkillHistoryEntry[]>;
  lastUpdated: number;
}

interface CycleData {
  cycleNumber: number;
  cycleStartedAt: number;
  covered: string[];
  results: Record<string, SubSkillTestResult>;
}

interface SubSkillHistoryEntry {
  result: SubSkillTestResult;
  cycleNumber: number;
}

// ============================================================================
// SERVICE
// ============================================================================

export class SubSkillCoverageService {
  private cache: Map<string, StoredCoverageData> = new Map();

  // ============================================
  // PUBLIC API
  // ============================================

  /**
   * Get current coverage status for a main skill
   */
  getCoverageStatus(childId: string, childAge: number, mainSkill: MainSkillId): CoverageStatus {
    const data = this.loadData(childId);
    const cycleData = data.cycles[mainSkill];

    // Get all applicable sub-skills for this child's age
    const applicableSubSkills = getSubSkillsForAge(childAge, mainSkill);

    // Filter covered to only include applicable sub-skills
    const covered = cycleData.covered.filter(s =>
      applicableSubSkills.includes(s as SubSkillId)
    ) as SubSkillId[];

    // Pending = applicable but not yet covered
    const pending = applicableSubSkills.filter(s => !covered.includes(s));

    const total = applicableSubSkills.length;
    const percentComplete = total > 0 ? Math.round((covered.length / total) * 100) : 0;

    return {
      mainSkill,
      covered,
      pending,
      cycleNumber: cycleData.cycleNumber,
      cycleStartedAt: cycleData.cycleStartedAt,
      percentComplete,
      totalSubSkills: total,
    };
  }

  /**
   * Get next sub-skills to test, prioritizing:
   * 1. Uncovered sub-skills from current cycle
   * 2. Weak sub-skills from previous cycles (if starting new cycle)
   */
  getNextSubSkillsToTest(
    childId: string,
    childAge: number,
    mainSkill: MainSkillId,
    count: number,
    focusSubSkills?: SubSkillId[]
  ): SubSkillId[] {
    const coverage = this.getCoverageStatus(childId, childAge, mainSkill);
    const weakSubSkills = this.getWeakSubSkills(childId, mainSkill);

    const result: SubSkillId[] = [];

    // First, prioritize focus sub-skills if specified
    if (focusSubSkills && focusSubSkills.length > 0) {
      const pendingFocus = focusSubSkills.filter(s => coverage.pending.includes(s));
      result.push(...pendingFocus.slice(0, count));
    }

    // Next, prioritize weak sub-skills that are pending
    const pendingWeak = weakSubSkills.filter(s =>
      coverage.pending.includes(s) && !result.includes(s)
    );
    result.push(...pendingWeak.slice(0, count - result.length));

    // Fill remaining with other pending sub-skills
    const remainingPending = coverage.pending.filter(
      (s): s is SubSkillId => !result.includes(s as SubSkillId)
    );
    result.push(...remainingPending.slice(0, count - result.length));

    return result;
  }

  /**
   * Mark a sub-skill as tested with result
   */
  markSubSkillTested(
    childId: string,
    childAge: number,
    result: SubSkillTestResult
  ): void {
    const data = this.loadData(childId);
    const mainSkill = result.subSkillId.startsWith('EQ_')
      ? MAIN_SKILLS.EQ
      : MAIN_SKILLS.LOGIC;

    const cycleData = data.cycles[mainSkill];

    // Add to covered if not already
    if (!cycleData.covered.includes(result.subSkillId)) {
      cycleData.covered.push(result.subSkillId);
    }

    // Store result for this cycle
    cycleData.results[result.subSkillId] = result;

    // Add to history
    if (!data.subSkillHistory[result.subSkillId]) {
      data.subSkillHistory[result.subSkillId] = [];
    }

    data.subSkillHistory[result.subSkillId].unshift({
      result,
      cycleNumber: cycleData.cycleNumber,
    });

    // Trim history if too long
    if (data.subSkillHistory[result.subSkillId].length > MAX_HISTORY_PER_SKILL) {
      data.subSkillHistory[result.subSkillId] =
        data.subSkillHistory[result.subSkillId].slice(0, MAX_HISTORY_PER_SKILL);
    }

    data.lastUpdated = Date.now();
    this.saveData(childId, data);

    // Check if cycle is complete
    this.checkAndResetCycleIfComplete(childId, childAge, mainSkill);
  }

  /**
   * Check if cycle is complete and return report if so
   */
  checkCycleCompletion(
    childId: string,
    childAge: number,
    mainSkill: MainSkillId
  ): { isComplete: boolean; cycleReport?: CycleReport } {
    const coverage = this.getCoverageStatus(childId, childAge, mainSkill);

    if (coverage.percentComplete >= 100) {
      const report = this.generateCycleReport(childId, childAge, mainSkill);
      return { isComplete: true, cycleReport: report };
    }

    return { isComplete: false };
  }

  /**
   * Get weak sub-skills from previous cycles (score < 60%)
   */
  getWeakSubSkills(
    childId: string,
    mainSkill: MainSkillId,
    threshold: number = 60
  ): SubSkillId[] {
    const data = this.loadData(childId);
    const weakSkills: SubSkillId[] = [];

    for (const [subSkillId, history] of Object.entries(data.subSkillHistory)) {
      // Only check sub-skills for this main skill
      if (mainSkill === MAIN_SKILLS.EQ && !subSkillId.startsWith('EQ_')) continue;
      if (mainSkill === MAIN_SKILLS.LOGIC && !subSkillId.startsWith('LOGIC_')) continue;

      if (history.length > 0) {
        // Calculate average score from recent history
        const recentResults = history.slice(0, 5);
        const avgScore = recentResults.reduce((sum, h) => sum + h.result.score, 0) / recentResults.length;

        if (avgScore < threshold) {
          weakSkills.push(subSkillId as SubSkillId);
        }
      }
    }

    // Sort by score (weakest first)
    return weakSkills.sort((a, b) => {
      const aScore = this.getAvgScoreForSubSkill(childId, a);
      const bScore = this.getAvgScoreForSubSkill(childId, b);
      return aScore - bScore;
    });
  }

  /**
   * Get mastery metrics for a specific sub-skill
   */
  getSubSkillMetrics(childId: string, subSkillId: SubSkillId): SubSkillMetricScore | null {
    const data = this.loadData(childId);
    const history = data.subSkillHistory[subSkillId];

    if (!history || history.length === 0) {
      return null;
    }

    const recentResults = history.slice(0, 10);
    const allResults = history.map(h => h.result);

    // Calculate metrics
    const totalAttempts = allResults.reduce((sum, r) => sum + r.attempts, 0);
    const totalScore = allResults.reduce((sum, r) => sum + r.score, 0);
    const avgScore = totalScore / allResults.length;
    const avgTime = allResults.reduce((sum, r) => sum + r.timeSpentSeconds, 0) / allResults.length;

    // Calculate trend from recent results
    const trend = this.calculateTrend(recentResults.map(r => r.result.score));

    // Count consecutive successes (score >= 80)
    let consecutiveSuccesses = 0;
    for (const h of recentResults) {
      if (h.result.score >= 80) {
        consecutiveSuccesses++;
      } else {
        break;
      }
    }

    // Determine highest difficulty reached
    const difficultyReached: SubSkillMetricScore['difficultyReached'] = 'easy';
    // Note: We don't have difficulty in SubSkillTestResult yet, default to 'easy'

    return {
      subSkillId,
      score: Math.round(avgScore),
      trend,
      mastery: getMasteryLevel(avgScore) as SubSkillMetricScore['mastery'],
      totalAttempts,
      correctAttempts: allResults.filter(r => r.score >= 60).length,
      avgTimeSeconds: Math.round(avgTime),
      lastTestedAt: allResults[0]?.testedAt || 0,
      difficultyReached,
      consecutiveSuccesses,
      needsAttention: avgScore < 60,
      confidence: Math.min(1, allResults.length / 10),
      dataPoints: allResults.length,
    };
  }

  /**
   * Get all sub-skill metrics for a child organized by main skill
   */
  getAllSubSkillMetrics(childId: string): {
    EQ: Partial<Record<SubSkillId, SubSkillMetricScore>>;
    LOGIC: Partial<Record<SubSkillId, SubSkillMetricScore>>;
  } {
    const data = this.loadData(childId);
    const result = {
      EQ: {} as Partial<Record<SubSkillId, SubSkillMetricScore>>,
      LOGIC: {} as Partial<Record<SubSkillId, SubSkillMetricScore>>,
    };

    for (const subSkillId of Object.keys(data.subSkillHistory)) {
      const metrics = this.getSubSkillMetrics(childId, subSkillId as SubSkillId);
      if (metrics) {
        if (subSkillId.startsWith('EQ_')) {
          result.EQ[subSkillId as SubSkillId] = metrics;
        } else {
          result.LOGIC[subSkillId as SubSkillId] = metrics;
        }
      }
    }

    return result;
  }

  /**
   * Force reset a cycle (for admin/testing)
   */
  resetCycle(childId: string, mainSkill: MainSkillId): void {
    const data = this.loadData(childId);
    const cycleData = data.cycles[mainSkill];

    cycleData.cycleNumber++;
    cycleData.cycleStartedAt = Date.now();
    cycleData.covered = [];
    cycleData.results = {};

    data.lastUpdated = Date.now();
    this.saveData(childId, data);
  }

  /**
   * Clear all data for a child (for testing)
   */
  clearData(childId: string): void {
    localStorage.removeItem(STORAGE_KEY_PREFIX + childId);
    this.cache.delete(childId);
  }

  // ============================================
  // PRIVATE HELPERS
  // ============================================

  private loadData(childId: string): StoredCoverageData {
    // Check cache first
    if (this.cache.has(childId)) {
      return this.cache.get(childId)!;
    }

    // Load from localStorage
    const stored = localStorage.getItem(STORAGE_KEY_PREFIX + childId);
    if (stored) {
      try {
        const data = JSON.parse(stored) as StoredCoverageData;
        this.cache.set(childId, data);
        return data;
      } catch (e) {
        console.error('[SubSkillCoverageService] Failed to parse stored data:', e);
      }
    }

    // Create new data
    const newData = this.createEmptyData(childId);
    this.cache.set(childId, newData);
    return newData;
  }

  private saveData(childId: string, data: StoredCoverageData): void {
    this.cache.set(childId, data);
    try {
      localStorage.setItem(STORAGE_KEY_PREFIX + childId, JSON.stringify(data));
    } catch (e) {
      console.error('[SubSkillCoverageService] Failed to save data:', e);
    }
  }

  private createEmptyData(childId: string): StoredCoverageData {
    const now = Date.now();
    return {
      childId,
      cycles: {
        EQ: {
          cycleNumber: 1,
          cycleStartedAt: now,
          covered: [],
          results: {},
        },
        LOGIC: {
          cycleNumber: 1,
          cycleStartedAt: now,
          covered: [],
          results: {},
        },
      },
      subSkillHistory: {},
      lastUpdated: now,
    };
  }

  private checkAndResetCycleIfComplete(
    childId: string,
    childAge: number,
    mainSkill: MainSkillId
  ): void {
    const coverage = this.getCoverageStatus(childId, childAge, mainSkill);

    if (coverage.percentComplete >= 100) {
      // Generate report before resetting
      const report = this.generateCycleReport(childId, childAge, mainSkill);

      // Emit event or store report (could be extended to notify parent dashboard)
      console.log('[SubSkillCoverageService] Cycle completed:', report);

      // Reset cycle
      this.resetCycle(childId, mainSkill);
    }
  }

  private generateCycleReport(
    childId: string,
    childAge: number,
    mainSkill: MainSkillId
  ): CycleReport {
    const data = this.loadData(childId);
    const cycleData = data.cycles[mainSkill];
    const coverage = this.getCoverageStatus(childId, childAge, mainSkill);

    // Collect all results from this cycle
    const subSkillResults: SubSkillMetricScore[] = [];
    const masteredSubSkills: SubSkillId[] = [];
    const proficientSubSkills: SubSkillId[] = [];
    const developingSubSkills: SubSkillId[] = [];
    const needsWorkSubSkills: SubSkillId[] = [];

    let totalScore = 0;

    for (const subSkillId of coverage.covered) {
      const result = cycleData.results[subSkillId];
      if (result) {
        const metrics = this.getSubSkillMetrics(childId, subSkillId as SubSkillId);
        if (metrics) {
          subSkillResults.push(metrics);
          totalScore += result.score;

          // Categorize by mastery
          if (result.score >= 80) {
            masteredSubSkills.push(subSkillId as SubSkillId);
          } else if (result.score >= 60) {
            proficientSubSkills.push(subSkillId as SubSkillId);
          } else if (result.score >= 40) {
            developingSubSkills.push(subSkillId as SubSkillId);
          } else {
            needsWorkSubSkills.push(subSkillId as SubSkillId);
          }
        }
      }
    }

    const overallScore = coverage.covered.length > 0
      ? Math.round(totalScore / coverage.covered.length)
      : 0;

    // Determine priority sub-skills for next cycle (weak ones first)
    const prioritySubSkills = [...needsWorkSubSkills, ...developingSubSkills]
      .slice(0, 5) as SubSkillId[];

    // Recommend difficulty based on overall performance
    let recommendedDifficulty: 'easy' | 'medium' | 'hard' | 'expert' = 'easy';
    if (overallScore >= 85) recommendedDifficulty = 'hard';
    else if (overallScore >= 70) recommendedDifficulty = 'medium';

    return {
      childId,
      mainSkill,
      cycleNumber: cycleData.cycleNumber,
      totalSubSkills: coverage.totalSubSkills,
      subSkillsTested: coverage.covered.length,
      overallScore,
      subSkillResults,
      masteredSubSkills,
      proficientSubSkills,
      developingSubSkills,
      needsWorkSubSkills,
      cycleStartedAt: cycleData.cycleStartedAt,
      cycleCompletedAt: Date.now(),
      totalSessionsInCycle: Object.keys(cycleData.results).length,
      prioritySubSkills,
      recommendedDifficulty,
    };
  }

  private getAvgScoreForSubSkill(childId: string, subSkillId: SubSkillId): number {
    const data = this.loadData(childId);
    const history = data.subSkillHistory[subSkillId];

    if (!history || history.length === 0) return 0;

    const recentResults = history.slice(0, 5);
    return recentResults.reduce((sum, h) => sum + h.result.score, 0) / recentResults.length;
  }

  private calculateTrend(scores: number[]): 'improving' | 'stable' | 'declining' {
    if (scores.length < 3) return 'stable';

    // Compare first half average to second half average
    const mid = Math.floor(scores.length / 2);
    const recentAvg = scores.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
    const olderAvg = scores.slice(mid).reduce((a, b) => a + b, 0) / (scores.length - mid);

    const diff = recentAvg - olderAvg;

    if (diff > 10) return 'improving';
    if (diff < -10) return 'declining';
    return 'stable';
  }
}

// Singleton instance
export const subSkillCoverageService = new SubSkillCoverageService();

export default subSkillCoverageService;
