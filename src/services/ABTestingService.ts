/**
 * A/B Testing Service - Phase 7 per MASTER_DESIGN_FRAMEWORK
 *
 * Measures engagement difference between:
 * - MCQ mode (original)
 * - Consequence-based mode (new)
 *
 * Key Metrics Tracked:
 * - Session duration
 * - Questions completed
 * - Reflection engagement rate
 * - Helpful choice rate
 * - Return rate (sessions per user)
 * - Drop-off points
 */

import { AnalyticsService } from './AnalyticsService';

// Experiment variants
export type ExperimentVariant = 'control' | 'treatment';

// Experiment configuration
export interface ABExperiment {
  id: string;
  name: string;
  description: string;
  controlFeature: string;
  treatmentFeature: string;
  trafficAllocation: number; // 0-100, percentage going to treatment
  startDate: string;
  endDate?: string;
  status: 'active' | 'paused' | 'completed';
}

// User assignment
export interface UserAssignment {
  experimentId: string;
  variant: ExperimentVariant;
  assignedAt: number;
  userId: string;
}

// Session metrics
export interface SessionMetrics {
  experimentId: string;
  variant: ExperimentVariant;
  userId: string;
  sessionId: string;
  startTime: number;
  endTime?: number;
  questionsStarted: number;
  questionsCompleted: number;
  reflectionsEngaged: number;
  helpfulChoices: number;
  totalChoices: number;
  dropOffPoint?: string;
}

// Active experiments
const EXPERIMENTS: ABExperiment[] = [
  {
    id: 'consequence-vs-mcq-v1',
    name: 'Consequence-Based vs MCQ',
    description: 'Tests whether consequence-based questions increase engagement vs traditional MCQ',
    controlFeature: 'mcq-questions',
    treatmentFeature: 'consequence-questions',
    trafficAllocation: 50, // 50% get new consequence mode
    startDate: '2026-01-17',
    status: 'active',
  },
];

// Storage keys
const ASSIGNMENT_KEY = 'abtest_assignments';
const METRICS_KEY = 'abtest_metrics';

/**
 * A/B Testing Service
 */
export const ABTestingService = {

  /**
   * Get user's variant for an experiment
   * Uses deterministic assignment based on user ID for consistency
   */
  getVariant(experimentId: string, userId: string): ExperimentVariant {
    // Check for existing assignment
    const assignments = this.getAssignments();
    const existing = assignments.find(
      a => a.experimentId === experimentId && a.userId === userId
    );

    if (existing) {
      return existing.variant;
    }

    // Get experiment config
    const experiment = EXPERIMENTS.find(e => e.id === experimentId);
    if (!experiment || experiment.status !== 'active') {
      return 'control'; // Default to control if experiment not found/active
    }

    // Deterministic assignment based on user ID hash
    const variant = this.assignVariant(userId, experiment.trafficAllocation);

    // Store assignment
    this.saveAssignment({
      experimentId,
      variant,
      assignedAt: Date.now(),
      userId,
    });

    // Track assignment
    AnalyticsService.trackEvent('AB_TEST_ASSIGNMENT', {
      userId,
      details: {
        experimentId,
        variant,
        experimentName: experiment.name,
      }
    });

    return variant;
  },

  /**
   * Deterministic variant assignment using hash
   */
  assignVariant(userId: string, treatmentPercent: number): ExperimentVariant {
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }

    // Convert to 0-100 range
    const bucket = Math.abs(hash) % 100;

    return bucket < treatmentPercent ? 'treatment' : 'control';
  },

  /**
   * Check if user should see consequence-based questions
   */
  shouldUseConsequenceMode(userId: string): boolean {
    const variant = this.getVariant('consequence-vs-mcq-v1', userId);
    return variant === 'treatment';
  },

  /**
   * Start tracking a session
   */
  startSession(experimentId: string, userId: string): string {
    const variant = this.getVariant(experimentId, userId);
    const sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const metrics: SessionMetrics = {
      experimentId,
      variant,
      userId,
      sessionId,
      startTime: Date.now(),
      questionsStarted: 0,
      questionsCompleted: 0,
      reflectionsEngaged: 0,
      helpfulChoices: 0,
      totalChoices: 0,
    };

    this.saveSessionMetrics(metrics);

    AnalyticsService.trackEvent('AB_TEST_SESSION_START', {
      userId,
      details: {
        experimentId,
        variant,
        sessionId,
      }
    });

    return sessionId;
  },

  /**
   * Update session metrics
   */
  updateSession(sessionId: string, updates: Partial<SessionMetrics>): void {
    const allMetrics = this.getAllSessionMetrics();
    const index = allMetrics.findIndex(m => m.sessionId === sessionId);

    if (index >= 0) {
      allMetrics[index] = { ...allMetrics[index], ...updates };
      this.saveAllSessionMetrics(allMetrics);
    }
  },

  /**
   * End a session
   */
  endSession(sessionId: string, dropOffPoint?: string): void {
    const allMetrics = this.getAllSessionMetrics();
    const session = allMetrics.find(m => m.sessionId === sessionId);

    if (session) {
      session.endTime = Date.now();
      if (dropOffPoint) {
        session.dropOffPoint = dropOffPoint;
      }

      this.saveAllSessionMetrics(allMetrics);

      // Track completion
      const duration = session.endTime - session.startTime;
      const completionRate = session.questionsStarted > 0
        ? session.questionsCompleted / session.questionsStarted
        : 0;
      const reflectionRate = session.questionsCompleted > 0
        ? session.reflectionsEngaged / session.questionsCompleted
        : 0;
      const helpfulRate = session.totalChoices > 0
        ? session.helpfulChoices / session.totalChoices
        : 0;

      AnalyticsService.trackEvent('AB_TEST_SESSION_END', {
        userId: session.userId,
        details: {
          experimentId: session.experimentId,
          variant: session.variant,
          sessionId,
          durationMs: duration,
          questionsCompleted: session.questionsCompleted,
          completionRate,
          reflectionRate,
          helpfulRate,
          dropOffPoint,
        }
      });
    }
  },

  /**
   * Record a question interaction
   */
  recordQuestionInteraction(
    sessionId: string,
    data: {
      started?: boolean;
      completed?: boolean;
      reflectionEngaged?: boolean;
      wasHelpful?: boolean;
    }
  ): void {
    const allMetrics = this.getAllSessionMetrics();
    const session = allMetrics.find(m => m.sessionId === sessionId);

    if (session) {
      if (data.started) session.questionsStarted++;
      if (data.completed) session.questionsCompleted++;
      if (data.reflectionEngaged) session.reflectionsEngaged++;
      if (data.wasHelpful !== undefined) {
        session.totalChoices++;
        if (data.wasHelpful) session.helpfulChoices++;
      }

      this.saveAllSessionMetrics(allMetrics);
    }
  },

  /**
   * Get experiment results summary
   */
  getExperimentResults(experimentId: string): {
    control: ExperimentSummary;
    treatment: ExperimentSummary;
    significance: string;
  } {
    const allMetrics = this.getAllSessionMetrics()
      .filter(m => m.experimentId === experimentId && m.endTime);

    const controlSessions = allMetrics.filter(m => m.variant === 'control');
    const treatmentSessions = allMetrics.filter(m => m.variant === 'treatment');

    return {
      control: this.calculateSummary(controlSessions),
      treatment: this.calculateSummary(treatmentSessions),
      significance: this.calculateSignificance(controlSessions, treatmentSessions),
    };
  },

  /**
   * Calculate summary metrics for a variant
   */
  calculateSummary(sessions: SessionMetrics[]): ExperimentSummary {
    if (sessions.length === 0) {
      return {
        sessions: 0,
        avgDuration: 0,
        avgQuestionsCompleted: 0,
        completionRate: 0,
        reflectionRate: 0,
        helpfulRate: 0,
        dropOffRate: 0,
      };
    }

    const durations = sessions
      .filter(s => s.endTime)
      .map(s => s.endTime! - s.startTime);

    const avgDuration = durations.length > 0
      ? durations.reduce((a, b) => a + b, 0) / durations.length
      : 0;

    const avgQuestionsCompleted = sessions.reduce((sum, s) => sum + s.questionsCompleted, 0) / sessions.length;

    const completionRates = sessions
      .filter(s => s.questionsStarted > 0)
      .map(s => s.questionsCompleted / s.questionsStarted);
    const completionRate = completionRates.length > 0
      ? completionRates.reduce((a, b) => a + b, 0) / completionRates.length
      : 0;

    const reflectionRates = sessions
      .filter(s => s.questionsCompleted > 0)
      .map(s => s.reflectionsEngaged / s.questionsCompleted);
    const reflectionRate = reflectionRates.length > 0
      ? reflectionRates.reduce((a, b) => a + b, 0) / reflectionRates.length
      : 0;

    const helpfulRates = sessions
      .filter(s => s.totalChoices > 0)
      .map(s => s.helpfulChoices / s.totalChoices);
    const helpfulRate = helpfulRates.length > 0
      ? helpfulRates.reduce((a, b) => a + b, 0) / helpfulRates.length
      : 0;

    const dropOffCount = sessions.filter(s => s.dropOffPoint).length;
    const dropOffRate = dropOffCount / sessions.length;

    return {
      sessions: sessions.length,
      avgDuration,
      avgQuestionsCompleted,
      completionRate,
      reflectionRate,
      helpfulRate,
      dropOffRate,
    };
  },

  /**
   * Simple significance calculation (would use proper stats in production)
   */
  calculateSignificance(control: SessionMetrics[], treatment: SessionMetrics[]): string {
    if (control.length < 10 || treatment.length < 10) {
      return 'insufficient-data';
    }

    // Simple comparison of completion rates
    const controlRate = this.calculateSummary(control).completionRate;
    const treatmentRate = this.calculateSummary(treatment).completionRate;

    const diff = Math.abs(treatmentRate - controlRate);

    if (diff < 0.05) return 'no-difference';
    if (diff < 0.10) return 'marginal';
    if (diff < 0.20) return 'significant';
    return 'highly-significant';
  },

  // Storage helpers
  getAssignments(): UserAssignment[] {
    try {
      const stored = localStorage.getItem(ASSIGNMENT_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  saveAssignment(assignment: UserAssignment): void {
    const assignments = this.getAssignments();
    assignments.push(assignment);
    localStorage.setItem(ASSIGNMENT_KEY, JSON.stringify(assignments));
  },

  getAllSessionMetrics(): SessionMetrics[] {
    try {
      const stored = localStorage.getItem(METRICS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  saveSessionMetrics(metrics: SessionMetrics): void {
    const all = this.getAllSessionMetrics();
    all.push(metrics);
    // Keep only last 100 sessions to avoid storage bloat
    const trimmed = all.slice(-100);
    localStorage.setItem(METRICS_KEY, JSON.stringify(trimmed));
  },

  saveAllSessionMetrics(metrics: SessionMetrics[]): void {
    const trimmed = metrics.slice(-100);
    localStorage.setItem(METRICS_KEY, JSON.stringify(trimmed));
  },

  /**
   * Get active experiments
   */
  getActiveExperiments(): ABExperiment[] {
    return EXPERIMENTS.filter(e => e.status === 'active');
  },
};

// Summary type
interface ExperimentSummary {
  sessions: number;
  avgDuration: number;
  avgQuestionsCompleted: number;
  completionRate: number;
  reflectionRate: number;
  helpfulRate: number;
  dropOffRate: number;
}

export default ABTestingService;
