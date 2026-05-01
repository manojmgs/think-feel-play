/**
 * Explainability Engine — Engine
 *
 * Generates human-readable insights for the parent dashboard.
 * Parents don't trust black boxes. This converts data → understanding.
 *
 * Examples:
 *   "Your child struggles with planning ahead"
 *   "Improved emotional prediction by 30%"
 *   "Thinks carefully but needs encouragement with harder challenges"
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  ExplainableInsight,
  InsightCategory,
  InsightEvidence,
  SkillNarrative,
  ParentReport,
  ReportPeriod,
} from './types';
import type { LearnerProfile } from '../learner-profile/types';
import type { MicroSkillGraph, MicroSkillMastery } from '../micro-skill-graph/types';
import type { SkillMastery } from '../adaptive-engine/types';
import type { ConfidenceScore } from '../confidence-scoring/types';

export class ExplainabilityEngine {
  /**
   * Generate top insights for a child based on their profile and mastery.
   */
  generateInsights(
    profile: LearnerProfile,
    masteryMap: ReadonlyMap<string, SkillMastery>,
    confidenceScores: readonly ConfidenceScore[],
  ): readonly ExplainableInsight[] {
    const insights: ExplainableInsight[] = [];
    const now = Date.now();

    // Insight: Learning Style
    insights.push(this.buildLearningStyleInsight(profile, now));

    // Insight: Strengths
    const strengths = this.findStrengths(masteryMap);
    if (strengths.length > 0) {
      insights.push(this.buildStrengthInsight(strengths, now));
    }

    // Insight: Growth Areas
    const growthAreas = this.findGrowthAreas(masteryMap);
    if (growthAreas.length > 0) {
      insights.push(this.buildGrowthInsight(growthAreas, now));
    }

    // Insight: Confidence Pattern
    if (confidenceScores.length >= 5) {
      insights.push(this.buildConfidenceInsight(confidenceScores, now));
    }

    // Insight: Recommendation based on needs
    if (profile.needs.length > 0) {
      insights.push(this.buildRecommendation(profile, now));
    }

    return insights.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Build a narrative for a specific sub-skill.
   */
  buildSkillNarrative(
    subSkillId: string,
    skillName: string,
    mastery: SkillMastery | null,
    microMastery: ReadonlyMap<string, MicroSkillMastery> | null,
  ): SkillNarrative {
    const progressValue = mastery?.accuracy ?? 0;
    const trend = this.determineTrend(mastery);

    const strongAreas: string[] = [];
    const growthAreas: string[] = [];

    if (microMastery) {
      for (const [id, mm] of microMastery) {
        if (mm.accuracy >= 0.8) strongAreas.push(id);
        else if (mm.accuracy < 0.5) growthAreas.push(id);
      }
    }

    return {
      subSkillId,
      skillName,
      progressSummary: this.buildProgressSummary(mastery, trend),
      masteryDescription: this.describeMasteryLevel(mastery?.mastery ?? 'novice'),
      strongAreas,
      growthAreas,
      nextSteps: this.suggestNextSteps(mastery, growthAreas),
      progressValue,
      trend,
    };
  }

  /**
   * Compose a complete parent report.
   */
  composeReport(
    profileId: string,
    profile: LearnerProfile,
    insights: readonly ExplainableInsight[],
    narratives: readonly SkillNarrative[],
    period: ReportPeriod,
  ): ParentReport {
    return {
      profileId,
      period,
      insights,
      narratives,
      overallSummary: this.buildOverallSummary(profile, narratives),
      learnerDescription: this.describeLearner(profile),
      generatedAt: Date.now(),
      sessionsCovered: profile.sessionsAnalyzed,
    };
  }

  // ── Private: Insight Builders ──

  private buildLearningStyleInsight(profile: LearnerProfile, now: number): ExplainableInsight {
    return {
      category: 'learning-style',
      title: `Learning Style: ${profile.archetype}`,
      description: this.describeLearner(profile),
      evidence: [{ type: 'behavior-pattern', statement: `Based on ${profile.sessionsAnalyzed} learning sessions.` }],
      confidence: profile.profileConfidence,
      relatedSubSkills: [],
      generatedAt: now,
      priority: 2,
    };
  }

  private buildStrengthInsight(strengths: readonly SkillMastery[], now: number): ExplainableInsight {
    const names = strengths.slice(0, 3).map((s) => s.subSkillId);
    return {
      category: 'strength',
      title: 'Growing Strengths',
      description: `Shows strong understanding in: ${names.join(', ')}. Keep exploring!`,
      evidence: strengths.slice(0, 3).map((s) => ({
        type: 'accuracy-trend' as const,
        statement: `${s.subSkillId}: ${Math.round(s.accuracy * 100)}% accuracy`,
        value: s.accuracy,
      })),
      confidence: 0.85,
      relatedSubSkills: names,
      generatedAt: now,
      priority: 3,
    };
  }

  private buildGrowthInsight(areas: readonly SkillMastery[], now: number): ExplainableInsight {
    const names = areas.slice(0, 3).map((s) => s.subSkillId);
    return {
      category: 'growth-area',
      title: 'Areas for Growth',
      description: `Still developing: ${names.join(', ')}. The system is providing extra support.`,
      evidence: areas.slice(0, 3).map((s) => ({
        type: 'accuracy-trend' as const,
        statement: `${s.subSkillId}: working towards mastery`,
        value: s.accuracy,
      })),
      confidence: 0.8,
      relatedSubSkills: names,
      generatedAt: now,
      priority: 4,
    };
  }

  private buildConfidenceInsight(scores: readonly ConfidenceScore[], now: number): ExplainableInsight {
    const recent = scores.slice(-10);
    const confidentCount = recent.filter((s) => s.category === 'confident-correct').length;
    const ratio = confidentCount / recent.length;

    return {
      category: 'progress',
      title: 'Confidence Level',
      description: ratio > 0.6
        ? 'Your child is answering with growing confidence and understanding!'
        : 'Your child is building confidence. The system is adapting to provide the right level of challenge.',
      evidence: [{ type: 'confidence-pattern', statement: `${Math.round(ratio * 100)}% of recent answers show confident mastery.`, value: ratio }],
      confidence: 0.75,
      relatedSubSkills: [],
      generatedAt: now,
      priority: 5,
    };
  }

  private buildRecommendation(profile: LearnerProfile, now: number): ExplainableInsight {
    const tips = this.getTipsForNeeds(profile.needs);
    return {
      category: 'recommendation',
      title: 'At-Home Tip',
      description: tips[0] ?? 'Keep encouraging regular practice sessions.',
      evidence: [{ type: 'behavior-pattern', statement: `Based on ${profile.archetype} learning style.` }],
      confidence: 0.7,
      relatedSubSkills: [],
      generatedAt: now,
      priority: 6,
    };
  }

  // ── Private: Helpers ──

  private findStrengths(map: ReadonlyMap<string, SkillMastery>): readonly SkillMastery[] {
    return Array.from(map.values()).filter((s) => s.accuracy >= 0.75).sort((a, b) => b.accuracy - a.accuracy);
  }

  private findGrowthAreas(map: ReadonlyMap<string, SkillMastery>): readonly SkillMastery[] {
    return Array.from(map.values()).filter((s) => s.accuracy < 0.5 && s.totalAttempts >= 3).sort((a, b) => a.accuracy - b.accuracy);
  }

  private determineTrend(mastery: SkillMastery | null): 'improving' | 'stable' | 'needs-attention' {
    if (!mastery) return 'stable';
    if (mastery.consecutiveCorrect >= 3) return 'improving';
    if (mastery.accuracy < 0.4 && mastery.totalAttempts >= 5) return 'needs-attention';
    return 'stable';
  }

  private buildProgressSummary(mastery: SkillMastery | null, trend: string): string {
    if (!mastery) return 'Just getting started with this skill.';
    const pct = Math.round(mastery.accuracy * 100);
    if (trend === 'improving') return `Great progress! ${pct}% accuracy and improving.`;
    if (trend === 'needs-attention') return `Building foundations — ${pct}% accuracy with extra support.`;
    return `Steady progress at ${pct}% accuracy.`;
  }

  private describeMasteryLevel(level: string): string {
    const descriptions: Record<string, string> = {
      mastered: 'Deeply understood — can apply flexibly.',
      proficient: 'Strong understanding — building towards mastery.',
      learning: 'Developing — showing growing understanding.',
      novice: 'Just beginning — every question builds the foundation.',
    };
    return descriptions[level] ?? 'In progress.';
  }

  private suggestNextSteps(mastery: SkillMastery | null, growthAreas: readonly string[]): readonly string[] {
    const steps: string[] = [];
    if (!mastery || mastery.mastery === 'novice') {
      steps.push('Practice regularly with short sessions.');
    }
    if (growthAreas.length > 0) {
      steps.push('Focus on one growth area at a time.');
    }
    steps.push('Celebrate effort, not just results.');
    return steps;
  }

  private describeLearner(profile: LearnerProfile): string {
    const descriptions: Record<string, string> = {
      'Careful Thinker': 'Takes time to consider all options before deciding. Thrives with complex challenges.',
      'Quick Explorer': 'Energetic and curious! Benefits from prompts to slow down and explore deeper.',
      'Persistent Builder': 'Never gives up! Builds understanding steadily through practice.',
      'Cautious Learner': 'Thoughtful but may need encouragement to try harder challenges.',
      'Confident Achiever': 'Quick and accurate! Ready for advanced challenges.',
      'Sensitive Explorer': 'Creative thinker who benefits from gentle encouragement and scaffolding.',
      'Balanced Learner': 'Well-rounded approach with steady progress across areas.',
    };
    return descriptions[profile.archetype] ?? 'Unique learning style evolving with each session.';
  }

  private buildOverallSummary(profile: LearnerProfile, narratives: readonly SkillNarrative[]): string {
    const improving = narratives.filter((n) => n.trend === 'improving').length;
    const total = narratives.length;
    return `${profile.archetype} — ${improving} of ${total} skills showing improvement. ${this.describeLearner(profile)}`;
  }

  private getTipsForNeeds(needs: readonly string[]): readonly string[] {
    const tipMap: Record<string, string> = {
      slow_down_prompts: 'Try asking "What do you think will happen?" before making choices together.',
      challenge_boost: 'Your child is ready for more complex scenarios — explore the next level together.',
      encouragement_boost: 'Praise the process: "I love how you thought about that!" builds confidence.',
      scaffold_heavy: 'Break problems into smaller steps when practicing at home.',
      variety_increase: 'Try different types of activities — puzzles, stories, real-life scenarios.',
    };
    return needs.map((n) => tipMap[n]).filter(Boolean) as string[];
  }
}

