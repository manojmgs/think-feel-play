/**
 * ThinkingPatternService - Phase 4 per MASTER_DESIGN_FRAMEWORK
 *
 * Tracks and analyzes thinking patterns over time, NOT just outcomes.
 *
 * Framework Quote: "Make Thinking Visible"
 * Framework Quote: "Compare only to past self"
 *
 * Key Patterns Tracked:
 * - Decision speed (rushed vs careful)
 * - Strategy changes (adaptive vs rigid)
 * - Reflection quality
 * - Skill growth trends
 */

import { AnalyticsService } from './AnalyticsService';

// Types of thinking patterns we detect
export type ThinkingPatternType =
  | 'rushed-decisions'      // Chooses very quickly without reading
  | 'careful-planner'       // Takes time to consider options
  | 'help-seeker'           // Asks for help appropriately
  | 'communicator'          // Chooses communication-based solutions
  | 'reactive'              // Responds quickly without planning
  | 'adaptive'              // Changes strategy when needed
  | 'persistent'            // Keeps trying after setbacks
  | 'reflective'            // Engages with reflection prompts
  | 'avoidant'              // Tends to avoid difficult choices
  | 'empathetic'            // Considers others' feelings
  | 'logical'               // Uses step-by-step reasoning
  | 'creative'              // Finds novel solutions
  ;

// Trend direction
export type TrendDirection = 'improving' | 'stable' | 'needs-attention';

// Pattern detection result
export interface PatternDetection {
  pattern: ThinkingPatternType;
  confidence: number; // 0-100
  evidenceCount: number;
  trend: TrendDirection;
  lastSeen: number; // timestamp
}

// Session thinking data
export interface SessionThinkingData {
  questionId: string;
  decisionTimeMs: number;
  helpfulness: number;
  thinkingPattern: string;
  reflectionEngaged: boolean;
  strategyChanged: boolean;
  timestamp: number;
}

// User thinking profile
export interface ThinkingProfile {
  userId: string;
  patterns: PatternDetection[];
  recentSessions: SessionThinkingData[];
  insights: ParentInsight[];
  lastUpdated: number;
}

// Parent-worthy insight
export interface ParentInsight {
  id: string;
  type: 'skill-growth' | 'pattern-change' | 'reflection-quality' | 'wow-moment';
  title: string;
  message: string;
  emoji: string;
  evidence: string[];
  timestamp: number;
  shareworthy: boolean;
}

// Local storage key
const THINKING_PROFILE_KEY = 'thinkfeel_thinking_profile';

/**
 * ThinkingPatternService
 * Tracks, analyzes, and generates insights from thinking patterns
 */
export const ThinkingPatternService = {

  /**
   * Get or initialize thinking profile for a user
   */
  getProfile(userId: string): ThinkingProfile {
    try {
      const stored = localStorage.getItem(`${THINKING_PROFILE_KEY}_${userId}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load thinking profile', e);
    }

    // Initialize new profile
    return {
      userId,
      patterns: [],
      recentSessions: [],
      insights: [],
      lastUpdated: Date.now(),
    };
  },

  /**
   * Save thinking profile
   */
  saveProfile(profile: ThinkingProfile): void {
    try {
      profile.lastUpdated = Date.now();
      localStorage.setItem(`${THINKING_PROFILE_KEY}_${profile.userId}`, JSON.stringify(profile));
    } catch (e) {
      console.warn('Failed to save thinking profile', e);
    }
  },

  /**
   * Record a thinking session (called after each consequence-based question)
   */
  recordSession(
    userId: string,
    data: Omit<SessionThinkingData, 'timestamp'>
  ): void {
    const profile = this.getProfile(userId);

    const session: SessionThinkingData = {
      ...data,
      timestamp: Date.now(),
    };

    // Add to recent sessions (keep last 50)
    profile.recentSessions.unshift(session);
    if (profile.recentSessions.length > 50) {
      profile.recentSessions = profile.recentSessions.slice(0, 50);
    }

    // Analyze and detect patterns
    this.analyzePatterns(profile);

    // Generate insights if applicable
    this.generateInsights(profile, session);

    // Save updated profile
    this.saveProfile(profile);

    // Track to analytics
    AnalyticsService.trackEvent('THINKING_SESSION_RECORDED', {
      userId,
      details: {
        ...data,
        patternsDetected: profile.patterns.map(p => p.pattern),
      }
    });
  },

  /**
   * Analyze recent sessions to detect patterns
   */
  analyzePatterns(profile: ThinkingProfile): void {
    const sessions = profile.recentSessions;
    if (sessions.length < 3) return; // Need at least 3 sessions for pattern detection

    const now = Date.now();
    const recentSessions = sessions.filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000); // Last 7 days

    if (recentSessions.length < 3) return;

    // Analyze decision speed
    const avgDecisionTime = recentSessions.reduce((sum, s) => sum + s.decisionTimeMs, 0) / recentSessions.length;
    const rushThreshold = 3000; // 3 seconds
    const carefulThreshold = 8000; // 8 seconds

    if (avgDecisionTime < rushThreshold) {
      this.updatePattern(profile, 'rushed-decisions', 70, recentSessions.length);
    } else if (avgDecisionTime > carefulThreshold) {
      this.updatePattern(profile, 'careful-planner', 80, recentSessions.length);
    }

    // Analyze thinking patterns from choices
    const patternCounts: Record<string, number> = {};
    recentSessions.forEach(s => {
      const pattern = s.thinkingPattern.toLowerCase();
      if (pattern.includes('communication')) {
        patternCounts['communicator'] = (patternCounts['communicator'] || 0) + 1;
      }
      if (pattern.includes('empathy') || pattern.includes('perspective')) {
        patternCounts['empathetic'] = (patternCounts['empathetic'] || 0) + 1;
      }
      if (pattern.includes('help-seeking') || pattern.includes('help')) {
        patternCounts['help-seeker'] = (patternCounts['help-seeker'] || 0) + 1;
      }
      if (pattern.includes('adaptive') || pattern.includes('creative')) {
        patternCounts['adaptive'] = (patternCounts['adaptive'] || 0) + 1;
      }
      if (pattern.includes('reactive')) {
        patternCounts['reactive'] = (patternCounts['reactive'] || 0) + 1;
      }
      if (pattern.includes('logic') || pattern.includes('planning')) {
        patternCounts['logical'] = (patternCounts['logical'] || 0) + 1;
      }
    });

    // Update patterns with significant counts
    Object.entries(patternCounts).forEach(([pattern, count]) => {
      if (count >= 2) { // At least 2 occurrences
        const confidence = Math.min(95, 50 + (count / recentSessions.length) * 50);
        this.updatePattern(profile, pattern as ThinkingPatternType, confidence, count);
      }
    });

    // Analyze reflection engagement
    const reflectionRate = recentSessions.filter(s => s.reflectionEngaged).length / recentSessions.length;
    if (reflectionRate > 0.7) {
      this.updatePattern(profile, 'reflective', 85, recentSessions.length);
    }
  },

  /**
   * Update or add a pattern detection
   */
  updatePattern(
    profile: ThinkingProfile,
    pattern: ThinkingPatternType,
    confidence: number,
    evidenceCount: number
  ): void {
    const existing = profile.patterns.find(p => p.pattern === pattern);

    if (existing) {
      // Calculate trend
      const previousConfidence = existing.confidence;
      let trend: TrendDirection = 'stable';

      // Positive patterns - higher confidence = improving
      const positivePatterns: ThinkingPatternType[] = [
        'careful-planner', 'communicator', 'empathetic', 'adaptive',
        'reflective', 'persistent', 'help-seeker', 'logical', 'creative'
      ];

      if (positivePatterns.includes(pattern)) {
        if (confidence > previousConfidence + 10) trend = 'improving';
        else if (confidence < previousConfidence - 10) trend = 'needs-attention';
      } else {
        // Negative patterns - higher confidence = needs attention
        if (confidence > previousConfidence + 10) trend = 'needs-attention';
        else if (confidence < previousConfidence - 10) trend = 'improving';
      }

      existing.confidence = confidence;
      existing.evidenceCount = evidenceCount;
      existing.trend = trend;
      existing.lastSeen = Date.now();
    } else {
      profile.patterns.push({
        pattern,
        confidence,
        evidenceCount,
        trend: 'stable',
        lastSeen: Date.now(),
      });
    }

    // Keep only top 5 patterns
    profile.patterns = profile.patterns
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);
  },

  /**
   * Generate parent-worthy insights
   */
  generateInsights(profile: ThinkingProfile, latestSession: SessionThinkingData): void {
    const insights = profile.insights;
    const now = Date.now();

    // Don't generate too many insights - max 1 per day
    const todayInsights = insights.filter(i => now - i.timestamp < 24 * 60 * 60 * 1000);
    if (todayInsights.length >= 1) return;

    // Check for skill growth
    const recentHelpful = profile.recentSessions
      .filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000)
      .filter(s => s.helpfulness >= 4);

    if (recentHelpful.length >= 5) {
      const skillCounts: Record<string, number> = {};
      // We don't have skill in SessionThinkingData, so we'll use thinkingPattern
      recentHelpful.forEach(s => {
        if (s.thinkingPattern.toLowerCase().includes('empathy')) {
          skillCounts['empathy'] = (skillCounts['empathy'] || 0) + 1;
        }
        if (s.thinkingPattern.toLowerCase().includes('communication')) {
          skillCounts['communication'] = (skillCounts['communication'] || 0) + 1;
        }
      });

      Object.entries(skillCounts).forEach(([skill, count]) => {
        if (count >= 3) {
          this.addInsight(profile, {
            type: 'skill-growth',
            title: `${skill.charAt(0).toUpperCase() + skill.slice(1)} Growing!`,
            message: `Your child made ${count} helpful choices using ${skill} skills this week.`,
            emoji: skill === 'empathy' ? '❤️' : '🗣️',
            evidence: recentHelpful.slice(0, 3).map(s => s.questionId),
            shareworthy: true,
          });
        }
      });
    }

    // Check for reflection engagement
    if (latestSession.reflectionEngaged) {
      const reflectionCount = profile.recentSessions
        .filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000)
        .filter(s => s.reflectionEngaged).length;

      if (reflectionCount >= 5 && !insights.some(i => i.type === 'reflection-quality')) {
        this.addInsight(profile, {
          type: 'reflection-quality',
          title: 'Deep Thinker!',
          message: 'Your child engaged with reflection prompts 5+ times this week. This builds metacognition!',
          emoji: '🧠',
          evidence: [],
          shareworthy: true,
        });
      }
    }

    // Check for pattern change (improvement)
    const improvingPatterns = profile.patterns.filter(p => p.trend === 'improving');
    if (improvingPatterns.length > 0 && !insights.some(i => i.type === 'pattern-change' && now - i.timestamp < 3 * 24 * 60 * 60 * 1000)) {
      const pattern = improvingPatterns[0];
      this.addInsight(profile, {
        type: 'pattern-change',
        title: 'New Pattern Emerging!',
        message: `Your child is becoming more of a "${pattern.pattern.replace('-', ' ')}" when solving problems.`,
        emoji: '✨',
        evidence: [],
        shareworthy: true,
      });
    }
  },

  /**
   * Add a new insight
   */
  addInsight(profile: ThinkingProfile, insight: Omit<ParentInsight, 'id' | 'timestamp'>): void {
    profile.insights.unshift({
      ...insight,
      id: `insight-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
    });

    // Keep only last 10 insights
    if (profile.insights.length > 10) {
      profile.insights = profile.insights.slice(0, 10);
    }

    // Track to analytics
    AnalyticsService.trackEvent('PARENT_INSIGHT_GENERATED', {
      userId: profile.userId,
      details: {
        insightType: insight.type,
        title: insight.title,
        shareworthy: insight.shareworthy,
      }
    });
  },

  /**
   * Get recent insights for parent dashboard
   */
  getRecentInsights(userId: string, count: number = 5): ParentInsight[] {
    const profile = this.getProfile(userId);
    return profile.insights.slice(0, count);
  },

  /**
   * Get top patterns for display
   */
  getTopPatterns(userId: string, count: number = 3): PatternDetection[] {
    const profile = this.getProfile(userId);
    return profile.patterns
      .filter(p => p.confidence >= 50) // Only show confident patterns
      .slice(0, count);
  },

  /**
   * Get thinking summary for parent dashboard
   */
  getThinkingSummary(userId: string): {
    avgDecisionTime: number;
    helpfulChoiceRate: number;
    reflectionRate: number;
    topPatterns: PatternDetection[];
    recentInsights: ParentInsight[];
    trend: TrendDirection;
  } {
    const profile = this.getProfile(userId);
    const sessions = profile.recentSessions;

    if (sessions.length === 0) {
      return {
        avgDecisionTime: 0,
        helpfulChoiceRate: 0,
        reflectionRate: 0,
        topPatterns: [],
        recentInsights: [],
        trend: 'stable',
      };
    }

    const avgDecisionTime = sessions.reduce((sum, s) => sum + s.decisionTimeMs, 0) / sessions.length;
    const helpfulChoiceRate = sessions.filter(s => s.helpfulness >= 4).length / sessions.length;
    const reflectionRate = sessions.filter(s => s.reflectionEngaged).length / sessions.length;

    // Calculate overall trend
    const improvingPatterns = profile.patterns.filter(p => p.trend === 'improving').length;
    const needsAttentionPatterns = profile.patterns.filter(p => p.trend === 'needs-attention').length;

    let trend: TrendDirection = 'stable';
    if (improvingPatterns > needsAttentionPatterns) trend = 'improving';
    else if (needsAttentionPatterns > improvingPatterns) trend = 'needs-attention';

    return {
      avgDecisionTime,
      helpfulChoiceRate,
      reflectionRate,
      topPatterns: profile.patterns.slice(0, 3),
      recentInsights: profile.insights.slice(0, 3),
      trend,
    };
  },
};

export default ThinkingPatternService;
