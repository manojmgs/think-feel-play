/**
 * Learner Profile Engine — Engine
 *
 * Builds dynamic per-child profiles from session history.
 * Identifies cognitive style, behavioral style, emotional style.
 * Updates incrementally after each session.
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  CognitiveStyle,
  BehavioralStyle,
  EmotionalStyle,
  LearnerProfile,
  LearnerArchetype,
  AdaptationNeed,
  ThinkingSpeed,
  ThinkingApproach,
  DecisionStyle,
  PersistenceLevel,
  FrustrationTolerance,
  ConfidenceLevel,
} from './types';
import type { ConfidenceScore } from '../confidence-scoring/types';
import type { HistoryEntry } from '../adaptive-engine/types';

/** Min sessions before profile has meaningful confidence */
const MIN_SESSIONS_FOR_CONFIDENCE = 3;
/** Min data points per style assessment */
const MIN_DATA_POINTS = 10;

export class LearnerProfileEngine {
  /**
   * Build a complete learner profile from session history + confidence scores.
   */
  buildProfile(
    profileId: string,
    history: readonly HistoryEntry[],
    confidenceScores: readonly ConfidenceScore[],
    sessionsAnalyzed: number,
  ): LearnerProfile {
    const cognitive = this.assessCognitive(history);
    const behavioral = this.assessBehavioral(history, confidenceScores);
    const emotional = this.assessEmotional(history, confidenceScores);
    const archetype = this.deriveArchetype(cognitive, behavioral, emotional);
    const needs = this.deriveNeeds(cognitive, behavioral, emotional);
    const profileConfidence = Math.min(sessionsAnalyzed / 10, 1.0);

    return {
      profileId,
      cognitive,
      behavioral,
      emotional,
      archetype,
      needs,
      sessionsAnalyzed,
      updatedAt: Date.now(),
      profileConfidence,
    };
  }

  /**
   * Update an existing profile with new session data.
   */
  updateProfile(
    existing: LearnerProfile,
    newHistory: readonly HistoryEntry[],
    newConfidenceScores: readonly ConfidenceScore[],
  ): LearnerProfile {
    // Combine — weight recent data more heavily via rebuild
    return this.buildProfile(
      existing.profileId,
      newHistory,
      newConfidenceScores,
      existing.sessionsAnalyzed + 1,
    );
  }

  // ── Cognitive Style Assessment ──

  private assessCognitive(history: readonly HistoryEntry[]): CognitiveStyle {
    if (history.length < MIN_DATA_POINTS) {
      return { thinkingSpeed: 'moderate', thinkingApproach: 'mixed', avgResponseTimeMs: 0, confidence: 0.2 };
    }

    const avgTime = this.avg(history.map((h) => h.responseTimeMs));
    const thinkingSpeed = this.classifySpeed(avgTime);
    const thinkingApproach = this.classifyApproach(history);
    const confidence = Math.min(history.length / 30, 0.9);

    return { thinkingSpeed, thinkingApproach, avgResponseTimeMs: avgTime, confidence };
  }

  private classifySpeed(avgMs: number): ThinkingSpeed {
    if (avgMs < 4_000) return 'fast';
    if (avgMs > 12_000) return 'slow';
    return 'moderate';
  }

  private classifyApproach(history: readonly HistoryEntry[]): ThinkingApproach {
    // Pattern seekers: accuracy improves rapidly after seeing similar problems
    // Step-by-step: consistent time, steady improvement
    const times = history.map((h) => h.responseTimeMs);
    const variance = this.computeVariance(times);
    const avgTime = this.avg(times);

    // High time variance = adapts strategy per question = pattern-seeker
    if (variance > avgTime * 0.5) return 'pattern-seeker';
    // Low variance = consistent approach = step-by-step
    if (variance < avgTime * 0.2) return 'step-by-step';
    return 'mixed';
  }

  // ── Behavioral Style Assessment ──

  private assessBehavioral(
    history: readonly HistoryEntry[],
    scores: readonly ConfidenceScore[],
  ): BehavioralStyle {
    if (history.length < MIN_DATA_POINTS) {
      return { decisionStyle: 'balanced', persistence: 'persists', changeRate: 0, avgHintsPerQuestion: 0, confidence: 0.2 };
    }

    const decisionStyle = this.classifyDecision(scores);
    const persistence = this.classifyPersistence(history);
    const changeRate = this.computeChangeRate(scores);
    const avgHints = this.avg(scores.map((s) => s.components.independenceScore));
    const confidence = Math.min(scores.length / 20, 0.9);

    return { decisionStyle, persistence, changeRate, avgHintsPerQuestion: 1 - avgHints, confidence };
  }

  private classifyDecision(scores: readonly ConfidenceScore[]): DecisionStyle {
    const luckyGuesses = scores.filter((s) => s.category === 'lucky-guess').length;
    const ratio = luckyGuesses / Math.max(scores.length, 1);
    if (ratio > 0.3) return 'impulsive';
    const confused = scores.filter((s) => s.category === 'confused-correct').length;
    if (confused / Math.max(scores.length, 1) > 0.3) return 'reflective';
    return 'balanced';
  }

  private classifyPersistence(history: readonly HistoryEntry[]): PersistenceLevel {
    // Check if accuracy improves over difficult sequences
    const difficultRuns = this.findDifficultRuns(history);
    if (difficultRuns.length === 0) return 'persists';

    const avgLength = this.avg(difficultRuns.map((r) => r.length));
    if (avgLength >= 4) return 'highly-persistent';
    if (avgLength >= 2) return 'persists';
    return 'gives-up';
  }

  private findDifficultRuns(history: readonly HistoryEntry[]): readonly (readonly HistoryEntry[])[] {
    const runs: HistoryEntry[][] = [];
    let current: HistoryEntry[] = [];

    for (const h of history) {
      if (!h.correct) {
        current.push(h);
      } else {
        if (current.length > 0) {
          runs.push([...current]);
          current = [];
        }
      }
    }
    if (current.length > 0) runs.push(current);
    return runs;
  }

  private computeChangeRate(scores: readonly ConfidenceScore[]): number {
    const indecisive = scores.filter((s) => s.components.decisivenessScore < 0.5);
    return indecisive.length / Math.max(scores.length, 1);
  }

  // ── Emotional Style Assessment ──

  private assessEmotional(
    history: readonly HistoryEntry[],
    scores: readonly ConfidenceScore[],
  ): EmotionalStyle {
    if (history.length < MIN_DATA_POINTS) {
      return { frustrationTolerance: 'moderate', confidenceLevel: 'balanced', engagementDropRate: 0, confidence: 0.2 };
    }

    const frustrationTolerance = this.classifyFrustration(history);
    const confidenceLevel = this.classifyConfidence(scores);
    const engagementDropRate = this.computeEngagementDrop(history);
    const confidence = Math.min(history.length / 25, 0.9);

    return { frustrationTolerance, confidenceLevel, engagementDropRate, confidence };
  }

  private classifyFrustration(history: readonly HistoryEntry[]): FrustrationTolerance {
    const runs = this.findDifficultRuns(history);
    if (runs.length === 0) return 'high';
    const avgRun = this.avg(runs.map((r) => r.length));
    // If they keep going through long wrong streaks, high tolerance
    if (avgRun >= 4) return 'high';
    if (avgRun >= 2) return 'moderate';
    return 'low';
  }

  private classifyConfidence(scores: readonly ConfidenceScore[]): ConfidenceLevel {
    const avgValue = this.avg(scores.map((s) => s.value));
    if (avgValue > 0.8) return 'over-confident';
    if (avgValue < 0.4) return 'under-confident';
    return 'balanced';
  }

  private computeEngagementDrop(history: readonly HistoryEntry[]): number {
    if (history.length < 10) return 0;
    // Compare first half accuracy to second half
    const mid = Math.floor(history.length / 2);
    const firstHalf = history.slice(0, mid).filter((h) => h.correct).length / mid;
    const secondHalf = history.slice(mid).filter((h) => h.correct).length / (history.length - mid);
    return Math.max(0, firstHalf - secondHalf);
  }

  // ── Archetype Derivation ──

  private deriveArchetype(cog: CognitiveStyle, beh: BehavioralStyle, emo: EmotionalStyle): LearnerArchetype {
    if (cog.thinkingSpeed === 'slow' && beh.decisionStyle === 'reflective' && emo.frustrationTolerance === 'high') {
      return 'Careful Thinker';
    }
    if (cog.thinkingSpeed === 'fast' && beh.decisionStyle === 'impulsive') {
      return 'Quick Explorer';
    }
    if (beh.persistence === 'highly-persistent' && emo.frustrationTolerance === 'high') {
      return 'Persistent Builder';
    }
    if (cog.thinkingSpeed === 'slow' && emo.frustrationTolerance === 'low') {
      return 'Cautious Learner';
    }
    if (cog.thinkingSpeed === 'fast' && beh.decisionStyle === 'reflective') {
      return 'Confident Achiever';
    }
    if (beh.persistence === 'gives-up' || emo.frustrationTolerance === 'low') {
      return 'Sensitive Explorer';
    }
    return 'Balanced Learner';
  }

  // ── Needs Derivation ──

  private deriveNeeds(cog: CognitiveStyle, beh: BehavioralStyle, emo: EmotionalStyle): readonly AdaptationNeed[] {
    const needs: AdaptationNeed[] = [];

    if (beh.decisionStyle === 'impulsive') needs.push('slow_down_prompts');
    if (cog.thinkingSpeed === 'slow' && emo.frustrationTolerance === 'high') needs.push('challenge_boost');
    if (emo.frustrationTolerance === 'low') needs.push('encouragement_boost');
    if (beh.persistence === 'gives-up') needs.push('scaffold_heavy');
    if (emo.confidenceLevel === 'under-confident') needs.push('encouragement_boost');
    if (emo.confidenceLevel === 'over-confident') needs.push('challenge_boost');
    if (cog.thinkingApproach === 'pattern-seeker') needs.push('variety_increase');
    if (cog.thinkingApproach === 'step-by-step') needs.push('consistency_increase');

    return [...new Set(needs)]; // deduplicate
  }

  // ── Utilities ──

  private avg(nums: readonly number[]): number {
    return nums.length === 0 ? 0 : nums.reduce((a, b) => a + b, 0) / nums.length;
  }

  private computeVariance(values: readonly number[]): number {
    if (values.length <= 1) return 0;
    const mean = this.avg(values);
    return values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  }
}

