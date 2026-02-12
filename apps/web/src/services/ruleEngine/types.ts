/**
 * Rule Engine Types
 *
 * Comprehensive type definitions for tracking and calculating
 * child performance across cognitive, emotional, and behavioral dimensions.
 *
 * @see docs/TEACHER_DASHBOARD_PLAN.md
 */

// ============================================================================
// ENUMS & BASE TYPES
// ============================================================================

export type Trend = 'improving' | 'stable' | 'declining';
export type Environment = 'home' | 'classroom';
export type MetricCategory = 'cognitive' | 'eq' | 'behavioral';

export type GameType =
  | 'logic-puzzle'
  | 'pattern-recognition'
  | 'eq-scenario'
  | 'memory-game'
  | 'good-habits'
  | 'tower-of-hanoi'
  | 'santa-delivery'
  | 'consequence-question';

export type SkillType =
  | 'logical-reasoning'
  | 'pattern-recognition'
  | 'problem-solving'
  | 'critical-thinking'
  | 'self-awareness'
  | 'empathy'
  | 'social-skills'
  | 'emotional-regulation'
  | 'persistence'
  | 'focus'
  | 'good-habits';

// ============================================================================
// RAW GAME DATA (Input to Rule Engine)
// ============================================================================

/**
 * Raw result from a single game session
 * This is what gets stored after each game play
 */
export interface GameResult {
  id: string;

  // Who & When
  childId: string;
  timestamp: number; // ms since epoch
  environment: Environment;

  // What game
  gameType: GameType;
  gameId: string;
  levelId?: string;
  difficulty?: 'easy' | 'medium' | 'hard' | 'expert';

  // Core metrics
  score: number; // 0-100
  accuracy: number; // 0-1 (percentage as decimal)
  timeSpentSeconds: number;

  // Attempt tracking
  totalAttempts: number;
  correctAttempts: number;
  hintsUsed: number;

  // EQ-specific (for consequence questions)
  helpfulnessScore?: number; // 1-5 average
  thinkingPatterns?: string[];

  // Behavioral signals
  retriedAfterFailure?: boolean;
  completedSession?: boolean;

  // Assignment context (if teacher-assigned)
  assignmentId?: string;
  teacherId?: string;
}

/**
 * Task submission (video/audio recording)
 */
export interface TaskSubmission {
  id: string;
  taskId: string;
  childId: string;
  teacherId: string;

  // Media
  mediaType: 'video' | 'audio';
  mediaUrl: string;
  durationSeconds: number;

  // Context
  submittedAt: number;
  environment: Environment;

  // Evaluation (manual)
  manualEvaluation?: {
    score: number; // 0-100
    feedback: string;
    rubricScores?: Record<string, number>;
    evaluatedBy: string;
    evaluatedAt: number;
  };

  // AI Analysis (future)
  aiAnalysis?: {
    speech?: SpeechAnalysis;
    content?: ContentAnalysis;
    emotion?: EmotionAnalysis;
    bodyLanguage?: BodyLanguageAnalysis;
    creditsUsed: number;
    analyzedAt: number;
  };
}

export interface SpeechAnalysis {
  clarity: number; // 0-100
  pronunciation: number;
  fluency: number;
  pace: number;
  confidence: number;
}

export interface ContentAnalysis {
  accuracy: number;
  completeness: number;
  missingParts: string[];
}

export interface EmotionAnalysis {
  expressiveness: number;
  engagement: number;
  dominantEmotion: string;
}

export interface BodyLanguageAnalysis {
  eyeContact: number;
  posture: number;
  gestures: number;
}

// ============================================================================
// CALCULATED METRICS (Output from Rule Engine)
// ============================================================================

/**
 * Base interface for all metric scores
 */
export interface MetricScore {
  score: number; // 0-100 normalized
  trend: Trend;
  confidence: number; // 0-1, how reliable is this score (based on data volume)
  dataPoints: number; // how many game results contributed
  lastUpdated: number;
}

/**
 * Cognitive Metrics
 */
export interface LogicalReasoningMetric extends MetricScore {
  accuracy: number; // 0-100
  avgTimePerProblem: number; // seconds
  gamesPlayed: number;
  difficultyReached: 'easy' | 'medium' | 'hard' | 'expert';
}

export interface PatternRecognitionMetric extends MetricScore {
  sequenceAccuracy: number;
  visualPatternScore: number;
  abstractPatternScore: number;
}

export interface ProblemSolvingMetric extends MetricScore {
  avgAttemptsToSolve: number;
  hintsUsedRate: number; // hints per problem
  completionRate: number; // 0-1
}

export interface CriticalThinkingMetric extends MetricScore {
  analysisDepth: number;
  evaluationAccuracy: number;
}

export interface CognitiveMetrics {
  logicalReasoning: LogicalReasoningMetric;
  patternRecognition: PatternRecognitionMetric;
  problemSolving: ProblemSolvingMetric;
  criticalThinking: CriticalThinkingMetric;
  overall: MetricScore;
}

/**
 * Emotional Intelligence (EQ) Metrics
 */
export interface SelfAwarenessMetric extends MetricScore {
  emotionRecognition: number;
  selfReflectionDepth: number;
}

export interface EmpathyMetric extends MetricScore {
  perspectiveTaking: number;
  emotionalResponsiveness: number;
}

export interface SocialSkillsMetric extends MetricScore {
  cooperationScore: number;
  conflictResolutionScore: number;
}

export interface EmotionalRegulationMetric extends MetricScore {
  frustrationTolerance: number;
  adaptabilityScore: number;
}

export interface EQMetrics {
  selfAwareness: SelfAwarenessMetric;
  empathy: EmpathyMetric;
  socialSkills: SocialSkillsMetric;
  emotionalRegulation: EmotionalRegulationMetric;
  overall: MetricScore;
}

/**
 * Behavioral Metrics
 */
export interface PersistenceMetric extends MetricScore {
  retryRate: number; // 0-1, how often they retry after failure
  avgSessionDuration: number; // minutes
  giveUpRate: number; // 0-1, how often they quit mid-session
}

export interface FocusMetric extends MetricScore {
  avgFocusDuration: number; // minutes of continuous play
  taskCompletionRate: number; // 0-1
  distractionEvents: number; // per session average
}

export interface GoodHabitsMetric extends MetricScore {
  currentStreak: number; // days
  longestStreak: number;
  habitsCompleted: string[];
  consistencyScore: number; // 0-100
}

export interface BehavioralMetrics {
  persistence: PersistenceMetric;
  focus: FocusMetric;
  goodHabits: GoodHabitsMetric;
  overall: MetricScore;
}

/**
 * Complete metrics for a child
 */
export interface ChildMetrics {
  childId: string;
  calculatedAt: number;

  cognitive: CognitiveMetrics;
  eq: EQMetrics;
  behavioral: BehavioralMetrics;

  // Overall combined score
  overallScore: number; // 0-100
  overallTrend: Trend;
}

// ============================================================================
// AGGREGATED & COMPARISON DATA
// ============================================================================

/**
 * Comparison between home and classroom performance
 */
export interface EnvironmentComparison {
  childId: string;
  calculatedAt: number;

  homeMetrics: ChildMetrics | null;
  classroomMetrics: ChildMetrics | null;

  // Differences (classroom - home, positive means better in classroom)
  differences: {
    cognitive: number;
    eq: number;
    behavioral: number;
    overall: number;
  };

  insights: string[];
}

/**
 * Class-wide analytics for teachers
 */
export interface ClassAnalytics {
  teacherId: string;
  calculatedAt: number;

  totalStudents: number;
  activeStudents: number; // played in last 7 days

  // Score distributions
  averageScores: {
    cognitive: number;
    eq: number;
    behavioral: number;
    overall: number;
  };

  // Percentile distributions (for visualizations)
  distributions: {
    cognitive: PercentileDistribution;
    eq: PercentileDistribution;
    behavioral: PercentileDistribution;
  };

  // Top performers and needs-attention
  topPerformers: { childId: string; score: number }[];
  needsAttention: { childId: string; reason: string }[];
}

export interface PercentileDistribution {
  p10: number;
  p25: number;
  p50: number; // median
  p75: number;
  p90: number;
  min: number;
  max: number;
}

// ============================================================================
// INSIGHTS & RECOMMENDATIONS
// ============================================================================

export type InsightType =
  | 'achievement'
  | 'improvement'
  | 'concern'
  | 'recommendation'
  | 'milestone';

export type InsightPriority = 'high' | 'medium' | 'low';

export interface Insight {
  id: string;
  childId: string;
  type: InsightType;
  priority: InsightPriority;

  title: string;
  description: string;

  // What metric triggered this insight
  relatedMetric: SkillType;
  metricValue: number;

  // Optional action suggestion
  suggestedAction?: string;

  createdAt: number;
}

// ============================================================================
// TREND ANALYSIS
// ============================================================================

export interface TrendDataPoint {
  timestamp: number;
  value: number;
}

export interface TrendAnalysis {
  metric: SkillType;
  dataPoints: TrendDataPoint[];

  // Calculated trend
  trend: Trend;
  trendStrength: number; // 0-1, how strong is the trend

  // Regression line (y = slope * x + intercept)
  slope: number;
  intercept: number;

  // Prediction
  predictedNextValue: number;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * Weights for aggregating different metrics
 */
export interface MetricWeights {
  cognitive: {
    logicalReasoning: number;
    patternRecognition: number;
    problemSolving: number;
    criticalThinking: number;
  };
  eq: {
    selfAwareness: number;
    empathy: number;
    socialSkills: number;
    emotionalRegulation: number;
  };
  behavioral: {
    persistence: number;
    focus: number;
    goodHabits: number;
  };
  categories: {
    cognitive: number;
    eq: number;
    behavioral: number;
  };
}

/**
 * Default weights (can be customized by teacher/admin)
 */
export const DEFAULT_WEIGHTS: MetricWeights = {
  cognitive: {
    logicalReasoning: 0.3,
    patternRecognition: 0.25,
    problemSolving: 0.25,
    criticalThinking: 0.2,
  },
  eq: {
    selfAwareness: 0.25,
    empathy: 0.3,
    socialSkills: 0.25,
    emotionalRegulation: 0.2,
  },
  behavioral: {
    persistence: 0.35,
    focus: 0.35,
    goodHabits: 0.3,
  },
  categories: {
    cognitive: 0.35,
    eq: 0.35,
    behavioral: 0.3,
  },
};

/**
 * Thresholds for generating insights
 */
export interface InsightThresholds {
  // Score thresholds
  excellentScore: number; // 85+
  goodScore: number; // 70+
  concernScore: number; // 40-

  // Trend thresholds (slope per week)
  significantImprovement: number; // +5 points/week
  significantDecline: number; // -5 points/week

  // Activity thresholds
  inactiveDays: number; // 7 days without activity
  lowEngagement: number; // less than 3 sessions/week
}

export const DEFAULT_INSIGHT_THRESHOLDS: InsightThresholds = {
  excellentScore: 85,
  goodScore: 70,
  concernScore: 40,
  significantImprovement: 5,
  significantDecline: -5,
  inactiveDays: 7,
  lowEngagement: 3,
};

// ============================================================================
// TIME RANGE HELPERS
// ============================================================================

export interface DateRange {
  start: number; // ms since epoch
  end: number;
}

export const TIME_RANGES = {
  LAST_7_DAYS: () => ({
    start: Date.now() - 7 * 24 * 60 * 60 * 1000,
    end: Date.now(),
  }),
  LAST_30_DAYS: () => ({
    start: Date.now() - 30 * 24 * 60 * 60 * 1000,
    end: Date.now(),
  }),
  LAST_90_DAYS: () => ({
    start: Date.now() - 90 * 24 * 60 * 60 * 1000,
    end: Date.now(),
  }),
  THIS_WEEK: () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    return { start: startOfWeek.getTime(), end: Date.now() };
  },
  THIS_MONTH: () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start: startOfMonth.getTime(), end: Date.now() };
  },
};
