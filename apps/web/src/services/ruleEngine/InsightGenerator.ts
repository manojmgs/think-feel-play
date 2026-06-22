/**
 * Insight Generator
 *
 * Generates actionable insights and recommendations based on child performance:
 * - Achievement recognition
 * - Concern detection
 * - Personalized recommendations
 * - Milestone tracking
 *
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

import {
  ChildMetrics,
  Insight,
  InsightType,
  InsightPriority,
  SkillType,
  InsightThresholds,
  DEFAULT_INSIGHT_THRESHOLDS,
  GameResult,
  TrendAnalysis,
} from './types';
import { TrendAnalyzer, trendAnalyzer } from './TrendAnalyzer';

// ============================================================================
// INSIGHT TEMPLATES
// ============================================================================

const ACHIEVEMENT_TEMPLATES = {
  excellentOverall: (score: number) => ({
    title: '🌟 Outstanding Performance!',
    description: `Overall score of ${score}% shows excellent progress across all areas.`,
  }),
  cognitiveExcellence: (score: number) => ({
    title: '🧠 Cognitive Champion!',
    description: `Cognitive skills score of ${score}% demonstrates strong logical thinking.`,
  }),
  eqExcellence: (score: number) => ({
    title: '💖 Emotional Intelligence Star!',
    description: `EQ score of ${score}% shows exceptional emotional understanding.`,
  }),
  behavioralExcellence: (score: number) => ({
    title: '🎯 Focus Master!',
    description: `Behavioral score of ${score}% reflects great persistence and habits.`,
  }),
  improvingTrend: (metric: string) => ({
    title: '📈 Improvement Detected!',
    description: `${metric} is showing consistent improvement over time.`,
  }),
  streakMilestone: (streak: number) => ({
    title: '🔥 Streak Achievement!',
    description: `${streak}-day streak! Consistency is building great habits.`,
  }),
};

const CONCERN_TEMPLATES = {
  lowOverall: (score: number) => ({
    title: '⚠️ Support Needed',
    description: `Overall score of ${score}% suggests additional support may help.`,
  }),
  decliningTrend: (metric: string) => ({
    title: '📉 Declining Trend Noticed',
    description: `${metric} has been declining. Consider reviewing recent activities.`,
  }),
  lowEngagement: (days: number) => ({
    title: '💤 Low Activity',
    description: `No activity in the last ${days} days. Encouragement may help.`,
  }),
  strugglingSKill: (skill: string, score: number) => ({
    title: `📚 ${skill} Needs Practice`,
    description: `Score of ${score}% in ${skill}. Try focusing on this area.`,
  }),
};

const RECOMMENDATION_TEMPLATES = {
  focusOnSkill: (skill: string) => ({
    title: `💡 Recommendation: Focus on ${skill}`,
    description: `Activities targeting ${skill} could boost overall performance.`,
  }),
  increaseEngagement: () => ({
    title: '💡 Recommendation: Increase Play Time',
    description: 'More frequent sessions will help build learning momentum.',
  }),
  tryNewGames: () => ({
    title: '💡 Recommendation: Explore New Games',
    description: 'Trying different game types can develop well-rounded skills.',
  }),
  celebrateProgress: () => ({
    title: '🎉 Celebrate This Progress!',
    description: 'Acknowledging achievements motivates continued effort.',
  }),
};

// ============================================================================
// INSIGHT GENERATOR CLASS
// ============================================================================

export class InsightGenerator {
  private thresholds: InsightThresholds;
  private analyzer: TrendAnalyzer;

  constructor(
    thresholds: InsightThresholds = DEFAULT_INSIGHT_THRESHOLDS,
    analyzer: TrendAnalyzer = trendAnalyzer
  ) {
    this.thresholds = thresholds;
    this.analyzer = analyzer;
  }

  /**
   * Generate all insights for a child
   */
  generateInsights(
    childId: string,
    metrics: ChildMetrics,
    results: GameResult[]
  ): Insight[] {
    const insights: Insight[] = [];

    // Generate different types of insights
    insights.push(...this.generateAchievementInsights(childId, metrics));
    insights.push(...this.generateConcernInsights(childId, metrics, results));
    insights.push(...this.generateRecommendations(childId, metrics, results));
    insights.push(...this.generateMilestoneInsights(childId, metrics, results));

    // Sort by priority (high first) then by timestamp (newest first)
    return insights.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return b.createdAt - a.createdAt;
    });
  }

  /**
   * Generate achievement-related insights
   */
  generateAchievementInsights(
    childId: string,
    metrics: ChildMetrics
  ): Insight[] {
    const insights: Insight[] = [];
    const { excellentScore } = this.thresholds;

    // Overall excellence
    if (metrics.overallScore >= excellentScore) {
      const template = ACHIEVEMENT_TEMPLATES.excellentOverall(metrics.overallScore);
      insights.push(this.createInsight(childId, 'achievement', 'medium', template, 'logical-reasoning', metrics.overallScore));
    }

    // Category excellence
    if (metrics.cognitive.overall.score >= excellentScore) {
      const template = ACHIEVEMENT_TEMPLATES.cognitiveExcellence(metrics.cognitive.overall.score);
      insights.push(this.createInsight(childId, 'achievement', 'low', template, 'logical-reasoning', metrics.cognitive.overall.score));
    }

    if (metrics.eq.overall.score >= excellentScore) {
      const template = ACHIEVEMENT_TEMPLATES.eqExcellence(metrics.eq.overall.score);
      insights.push(this.createInsight(childId, 'achievement', 'low', template, 'empathy', metrics.eq.overall.score));
    }

    if (metrics.behavioral.overall.score >= excellentScore) {
      const template = ACHIEVEMENT_TEMPLATES.behavioralExcellence(metrics.behavioral.overall.score);
      insights.push(this.createInsight(childId, 'achievement', 'low', template, 'persistence', metrics.behavioral.overall.score));
    }

    // Improving trends
    if (metrics.cognitive.overall.trend === 'improving') {
      const template = ACHIEVEMENT_TEMPLATES.improvingTrend('Cognitive skills');
      insights.push(this.createInsight(childId, 'improvement', 'medium', template, 'logical-reasoning', metrics.cognitive.overall.score));
    }

    if (metrics.eq.overall.trend === 'improving') {
      const template = ACHIEVEMENT_TEMPLATES.improvingTrend('Emotional intelligence');
      insights.push(this.createInsight(childId, 'improvement', 'medium', template, 'empathy', metrics.eq.overall.score));
    }

    if (metrics.behavioral.overall.trend === 'improving') {
      const template = ACHIEVEMENT_TEMPLATES.improvingTrend('Behavioral habits');
      insights.push(this.createInsight(childId, 'improvement', 'medium', template, 'persistence', metrics.behavioral.overall.score));
    }

    // Streak achievements
    const streak = metrics.behavioral.goodHabits.currentStreak;
    if (streak >= 7) {
      const template = ACHIEVEMENT_TEMPLATES.streakMilestone(streak);
      insights.push(this.createInsight(childId, 'milestone', 'medium', template, 'good-habits', streak));
    }

    return insights;
  }

  /**
   * Generate concern-related insights
   */
  generateConcernInsights(
    childId: string,
    metrics: ChildMetrics,
    results: GameResult[]
  ): Insight[] {
    const insights: Insight[] = [];
    const { concernScore, inactiveDays } = this.thresholds;

    // Low overall score
    if (metrics.overallScore <= concernScore) {
      const template = CONCERN_TEMPLATES.lowOverall(metrics.overallScore);
      insights.push(this.createInsight(childId, 'concern', 'high', template, 'logical-reasoning', metrics.overallScore));
    }

    // Declining trends
    if (metrics.cognitive.overall.trend === 'declining') {
      const template = CONCERN_TEMPLATES.decliningTrend('Cognitive skills');
      insights.push(this.createInsight(childId, 'concern', 'high', template, 'logical-reasoning', metrics.cognitive.overall.score));
    }

    if (metrics.eq.overall.trend === 'declining') {
      const template = CONCERN_TEMPLATES.decliningTrend('Emotional intelligence');
      insights.push(this.createInsight(childId, 'concern', 'high', template, 'empathy', metrics.eq.overall.score));
    }

    if (metrics.behavioral.overall.trend === 'declining') {
      const template = CONCERN_TEMPLATES.decliningTrend('Behavioral habits');
      insights.push(this.createInsight(childId, 'concern', 'high', template, 'persistence', metrics.behavioral.overall.score));
    }

    // Check for inactivity
    const daysSinceLastActivity = this.calculateDaysSinceLastActivity(results);
    if (daysSinceLastActivity >= inactiveDays) {
      const template = CONCERN_TEMPLATES.lowEngagement(daysSinceLastActivity);
      insights.push(this.createInsight(childId, 'concern', 'medium', template, 'focus', 0));
    }

    // Specific skill struggles
    const skillsToCheck: { skill: string; score: number; type: SkillType }[] = [
      { skill: 'Logical Reasoning', score: metrics.cognitive.logicalReasoning.score, type: 'logical-reasoning' },
      { skill: 'Pattern Recognition', score: metrics.cognitive.patternRecognition.score, type: 'pattern-recognition' },
      { skill: 'Problem Solving', score: metrics.cognitive.problemSolving.score, type: 'problem-solving' },
      { skill: 'Self Awareness', score: metrics.eq.selfAwareness.score, type: 'self-awareness' },
      { skill: 'Empathy', score: metrics.eq.empathy.score, type: 'empathy' },
      { skill: 'Persistence', score: metrics.behavioral.persistence.score, type: 'persistence' },
      { skill: 'Focus', score: metrics.behavioral.focus.score, type: 'focus' },
    ];

    skillsToCheck.forEach(({ skill, score, type }) => {
      if (score <= concernScore && score > 0) {
        const template = CONCERN_TEMPLATES.strugglingSKill(skill, score);
        insights.push(this.createInsight(childId, 'concern', 'medium', template, type, score));
      }
    });

    return insights;
  }

  /**
   * Generate recommendation insights
   */
  generateRecommendations(
    childId: string,
    metrics: ChildMetrics,
    results: GameResult[]
  ): Insight[] {
    const insights: Insight[] = [];
    const { goodScore, lowEngagement } = this.thresholds;

    // Find weakest skill
    const skillScores = [
      { skill: 'Logical Reasoning', score: metrics.cognitive.logicalReasoning.score, type: 'logical-reasoning' as SkillType },
      { skill: 'Pattern Recognition', score: metrics.cognitive.patternRecognition.score, type: 'pattern-recognition' as SkillType },
      { skill: 'Empathy', score: metrics.eq.empathy.score, type: 'empathy' as SkillType },
      { skill: 'Self Awareness', score: metrics.eq.selfAwareness.score, type: 'self-awareness' as SkillType },
      { skill: 'Persistence', score: metrics.behavioral.persistence.score, type: 'persistence' as SkillType },
    ];

    const weakest = skillScores
      .filter(s => s.score > 0 && s.score < goodScore)
      .sort((a, b) => a.score - b.score)[0];

    if (weakest) {
      const template = RECOMMENDATION_TEMPLATES.focusOnSkill(weakest.skill);
      insights.push(this.createInsight(childId, 'recommendation', 'low', template, weakest.type, weakest.score));
    }

    // Check for low engagement
    const recentResults = results.filter(r =>
      r.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
    );

    if (recentResults.length < lowEngagement) {
      const template = RECOMMENDATION_TEMPLATES.increaseEngagement();
      insights.push(this.createInsight(childId, 'recommendation', 'low', template, 'focus', recentResults.length));
    }

    // Check for limited game variety
    const gameTypesPlayed = new Set(recentResults.map(r => r.gameType)).size;
    if (gameTypesPlayed < 3 && recentResults.length > 5) {
      const template = RECOMMENDATION_TEMPLATES.tryNewGames();
      insights.push(this.createInsight(childId, 'recommendation', 'low', template, 'logical-reasoning', gameTypesPlayed));
    }

    // Celebrate progress if improving
    if (metrics.overallTrend === 'improving' && metrics.overallScore >= goodScore) {
      const template = RECOMMENDATION_TEMPLATES.celebrateProgress();
      insights.push(this.createInsight(childId, 'recommendation', 'low', template, 'persistence', metrics.overallScore));
    }

    return insights;
  }

  /**
   * Generate milestone insights
   */
  generateMilestoneInsights(
    childId: string,
    metrics: ChildMetrics,
    results: GameResult[]
  ): Insight[] {
    const insights: Insight[] = [];

    // Games played milestones
    const gamesPlayed = results.length;
    const milestones = [10, 25, 50, 100, 250, 500];

    for (const milestone of milestones) {
      if (gamesPlayed >= milestone && gamesPlayed < milestone + 5) {
        insights.push(this.createInsight(
          childId,
          'milestone',
          'low',
          {
            title: `🏆 ${milestone} Games Completed!`,
            description: `Amazing! You've played ${milestone} games. Keep up the great work!`,
          },
          'persistence',
          gamesPlayed
        ));
        break; // Only show one games played milestone
      }
    }

    // Score milestones
    const scoreMilestones = [50, 70, 80, 90];
    for (const milestone of scoreMilestones) {
      if (metrics.overallScore >= milestone && metrics.overallScore < milestone + 5) {
        insights.push(this.createInsight(
          childId,
          'milestone',
          'medium',
          {
            title: `🎯 ${milestone}% Overall Score Reached!`,
            description: `You've achieved an overall score of ${milestone}% or higher!`,
          },
          'logical-reasoning',
          metrics.overallScore
        ));
        break;
      }
    }

    // First time achievements
    if (gamesPlayed === 1) {
      insights.push(this.createInsight(
        childId,
        'milestone',
        'medium',
        {
          title: '🎉 First Game Completed!',
          description: 'Welcome! You\'ve completed your first game. The learning journey begins!',
        },
        'logical-reasoning',
        1
      ));
    }

    return insights;
  }

  /**
   * Generate insights for a teacher viewing class data
   */
  generateClassInsights(
    teacherId: string,
    studentMetrics: { childId: string; metrics: ChildMetrics }[]
  ): Insight[] {
    const insights: Insight[] = [];

    const validMetrics = studentMetrics.filter(s => s.metrics.overallScore > 0);

    if (validMetrics.length === 0) {
      insights.push({
        id: `${teacherId}-no-data`,
        childId: teacherId,
        type: 'concern',
        priority: 'high',
        title: '📊 No Student Data Yet',
        description: 'No students have completed activities. Assign some games to get started!',
        relatedMetric: 'logical-reasoning',
        metricValue: 0,
        createdAt: Date.now(),
      });
      return insights;
    }

    // Class average insight
    const avgScore = Math.round(
      validMetrics.reduce((sum, s) => sum + s.metrics.overallScore, 0) / validMetrics.length
    );

    insights.push({
      id: `${teacherId}-class-avg`,
      childId: teacherId,
      type: avgScore >= 70 ? 'achievement' : 'concern',
      priority: 'medium',
      title: `📊 Class Average: ${avgScore}%`,
      description: avgScore >= 70
        ? 'Great job! Your class is performing well overall.'
        : 'The class average suggests some students may need additional support.',
      relatedMetric: 'logical-reasoning',
      metricValue: avgScore,
      createdAt: Date.now(),
    });

    // Students needing attention
    const needsAttention = validMetrics.filter(s =>
      s.metrics.overallScore < 40 || s.metrics.overallTrend === 'declining'
    );

    if (needsAttention.length > 0) {
      insights.push({
        id: `${teacherId}-needs-attention`,
        childId: teacherId,
        type: 'concern',
        priority: 'high',
        title: `⚠️ ${needsAttention.length} Student${needsAttention.length > 1 ? 's' : ''} Need${needsAttention.length === 1 ? 's' : ''} Attention`,
        description: 'Some students have low scores or declining performance. Review their individual progress.',
        relatedMetric: 'logical-reasoning',
        metricValue: needsAttention.length,
        suggestedAction: 'View individual student reports for details.',
        createdAt: Date.now(),
      });
    }

    // Top performers
    const topPerformers = validMetrics
      .filter(s => s.metrics.overallScore >= 85)
      .length;

    if (topPerformers > 0) {
      insights.push({
        id: `${teacherId}-top-performers`,
        childId: teacherId,
        type: 'achievement',
        priority: 'low',
        title: `🌟 ${topPerformers} Top Performer${topPerformers > 1 ? 's' : ''}`,
        description: `${topPerformers} student${topPerformers > 1 ? 's are' : ' is'} excelling with 85%+ overall scores.`,
        relatedMetric: 'logical-reasoning',
        metricValue: topPerformers,
        createdAt: Date.now(),
      });
    }

    return insights;
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  /**
   * Create an insight object
   */
  private createInsight(
    childId: string,
    type: InsightType,
    priority: InsightPriority,
    template: { title: string; description: string },
    relatedMetric: SkillType,
    metricValue: number,
    suggestedAction?: string
  ): Insight {
    return {
      id: `${childId}-${type}-${relatedMetric}-${Date.now()}`,
      childId,
      type,
      priority,
      title: template.title,
      description: template.description,
      relatedMetric,
      metricValue,
      suggestedAction,
      createdAt: Date.now(),
    };
  }

  /**
   * Calculate days since last activity
   */
  private calculateDaysSinceLastActivity(results: GameResult[]): number {
    if (results.length === 0) return 999;

    const lastActivity = Math.max(...results.map(r => r.timestamp));
    const daysSince = (Date.now() - lastActivity) / (24 * 60 * 60 * 1000);
    return Math.floor(daysSince);
  }

  /**
   * Update thresholds
   */
  setThresholds(thresholds: Partial<InsightThresholds>): void {
    this.thresholds = { ...this.thresholds, ...thresholds };
  }
}

// Export singleton instance
export const insightGenerator = new InsightGenerator();
