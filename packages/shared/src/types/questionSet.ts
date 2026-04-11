/**
 * Question Set Types
 *
 * Interfaces for question sets that ensure complete sub-skill coverage.
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 3: Question Set Architecture
 */

// TODO: Move these to shared config instead of web app config
export type DifficultyLevelValue = 'easy' | 'medium' | 'hard' | 'expert';
export type AgeGroupValue = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
export type MainSkillId = string;
export type SubSkillId = string;

// Re-export core types from skills.ts
export type {
  QuestionSet,
  QuestionSetType,
  QuestionReference,
  QuestionSetConfig,
  QuestionSetProgress,
  SubSkillTestResult,
} from './skills';

// ============================================================================
// QUESTION SET BUILDER TYPES
// ============================================================================

/**
 * Options for building a question set
 */
export interface BuildQuestionSetOptions {
  childId: string;
  childAge: number;
  mainSkill: MainSkillId;
  difficulty: DifficultyLevelValue;
  setType: 'full' | 'partial' | 'remedial';

  // Optional context for prioritization
  teacherId?: string;
  parentId?: string;

  // Custom configuration (overrides defaults)
  customConfig?: Partial<{
    targetSubSkills: SubSkillId[];  // Override auto-selected sub-skills
    maxQuestions: number;
    minCoveragePercent: number;
    shuffleQuestions: boolean;
    focusSubSkills: SubSkillId[];   // Prioritize these sub-skills
  }>;
}

/**
 * Result of building a question set
 */
export interface BuildQuestionSetResult {
  success: boolean;
  set?: import('./skills').QuestionSet;

  // Coverage info
  requestedSubSkills: number;
  foundQuestions: number;
  coveragePercent: number;

  // Gaps (sub-skills without questions)
  missingSubSkills: SubSkillId[];

  // Warnings
  warnings: string[];
}

// ============================================================================
// QUESTION WITH PRIORITY
// ============================================================================

/**
 * A question with computed priority score
 */
export interface QuestionWithPriority {
  id: string;
  subSkill: SubSkillId;
  priority: number;                 // 100 = teacher, 90 = parent, 80 = never-seen, 50 = least-recent
  source: 'system' | 'teacher' | 'parent';

  // Original question data
  questionData: Record<string, unknown>;

  // Metadata
  lastSeenAt?: number;
  timesPlayed?: number;
  avgScore?: number;
}

// ============================================================================
// SET COMPLETION TYPES
// ============================================================================

/**
 * Results from completing a question set
 */
export interface QuestionSetCompletionResult {
  setId: string;
  profileId: string;
  mainSkill: MainSkillId;
  ageGroup: AgeGroupValue;
  difficulty: DifficultyLevelValue;

  // Overall performance
  totalQuestions: number;
  correctAnswers: number;
  overallScore: number;             // 0-100
  totalTimeSeconds: number;

  // Per sub-skill breakdown
  subSkillResults: Array<{
    subSkillId: SubSkillId;
    questionId: string;
    score: number;                  // 0-100
    attempts: number;
    timeSeconds: number;
    helpfulness?: number;           // 1-5 for consequence questions
  }>;

  // Mastery updates
  masteryChanges: Array<{
    subSkillId: SubSkillId;
    previousMastery: string;
    newMastery: string;
    previousScore: number;
    newScore: number;
  }>;

  // Cycle impact
  cycleProgress: {
    beforePercent: number;
    afterPercent: number;
    cycleCompleted: boolean;
  };

  // Recommendations
  recommendations: string[];
  nextFocusSubSkills: SubSkillId[];
  suggestedDifficulty: DifficultyLevelValue;

  // Timestamps
  startedAt: number;
  completedAt: number;
}

// ============================================================================
// SESSION STATE
// ============================================================================

/**
 * State for an active question set session
 */
export interface QuestionSetSessionState {
  setId: string;
  profileId: string;

  // Current progress
  currentIndex: number;
  totalQuestions: number;

  // Results collected so far
  results: Array<{
    questionId: string;
    subSkillId: SubSkillId;
    selectedChoiceId: string;
    helpfulness: number;
    attempts: number;
    timeSpentMs: number;
    consequenceViewed: boolean;
    reflectionTriggered: boolean;
  }>;

  // Timing
  sessionStartedAt: number;
  questionStartedAt: number;
  isPaused: boolean;
  pausedAt?: number;
  totalPausedMs: number;

  // For resume capability
  canResume: boolean;
  lastSavedAt: number;
}

// ============================================================================
// ANALYTICS
// ============================================================================

/**
 * Analytics for question set performance over time
 */
export interface QuestionSetAnalytics {
  profileId: string;
  mainSkill: MainSkillId;

  // Aggregate stats
  totalSetsCompleted: number;
  totalQuestionsAnswered: number;
  avgSetScore: number;
  avgTimePerSet: number;

  // Trend data (last 10 sets)
  recentScores: number[];
  scoreTrend: 'improving' | 'stable' | 'declining';

  // Sub-skill breakdown
  subSkillPerformance: Record<string, {
    timesTestedTotal: number;
    avgScore: number;
    trend: 'improving' | 'stable' | 'declining';
    lastTestedAt: number;
  }>;

  // Best/worst areas
  strongestSubSkills: SubSkillId[];
  weakestSubSkills: SubSkillId[];

  // Cycle stats
  cyclesCompleted: number;
  avgCycleDuration: number;         // in days

  lastUpdatedAt: number;
}
