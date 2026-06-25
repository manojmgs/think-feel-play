/**
 * Skill Types
 *
 * TypeScript interfaces and types for the skill-based question system.
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md
 * @see src/config/skillsConfig.ts
 */

// TODO: Move these to shared config instead of web app config
export type DifficultyLevelValue = 'easy' | 'medium' | 'hard' | 'expert';
export type AgeGroupValue = '3-5' | '6-7' | '8-10' | '11-13' | '14-18';
export type MainSkillId = string;
export type SubSkillId = string;
export type EQSubSkillId = string;
export type LogicSubSkillId = string;
export type MasteryLevel = 1 | 2 | 3 | 4 | 5 | 'NOT_STARTED' | 'DEVELOPING' | 'PROFICIENT' | 'MASTERED' | string;


// ============================================================================
// SUB-SKILL METRICS
// ============================================================================

/**
 * Trend direction for metrics
 */
export type MetricTrend = 'improving' | 'stable' | 'declining';

/**
 * Performance metrics for a single sub-skill
 */
export interface SubSkillMetricScore {
  subSkillId: SubSkillId;
  score: number;                    // 0-100
  trend: MetricTrend;
  mastery: MasteryLevel;

  // Tracking
  totalAttempts: number;
  correctAttempts: number;
  avgTimeSeconds: number;
  lastTestedAt: number;             // timestamp

  // For adaptive learning
  difficultyReached: DifficultyLevelValue;
  consecutiveSuccesses: number;
  needsAttention: boolean;          // True if < 60%

  // Confidence in this score (based on data volume)
  confidence: number;               // 0-1
  dataPoints: number;               // how many results contributed
}

/**
 * Complete sub-skill scores organized by main skill
 */
export interface SubSkillScores {
  EQ: Partial<Record<EQSubSkillId, SubSkillMetricScore>>;
  LOGIC: Partial<Record<LogicSubSkillId, SubSkillMetricScore>>;
}

// ============================================================================
// COVERAGE TRACKING
// ============================================================================

/**
 * Coverage status for a main skill
 */
export interface CoverageStatus {
  mainSkill: MainSkillId;
  covered: SubSkillId[];            // Already tested this cycle
  pending: SubSkillId[];            // Not yet tested
  cycleNumber: number;              // Current cycle (1, 2, 3...)
  cycleStartedAt: number;           // timestamp
  percentComplete: number;          // 0-100
  totalSubSkills: number;           // Total applicable for age
}

/**
 * Result from testing a sub-skill
 */
export interface SubSkillTestResult {
  subSkillId: SubSkillId;
  questionId: string;
  score: number;                    // 0-100 for this question
  attempts: number;
  timeSpentSeconds: number;
  helpfulnessScore?: number;        // 1-5 for consequence questions
  thinkingPattern?: string;
  testedAt: number;                 // timestamp
}

/**
 * Cycle completion report
 */
export interface CycleReport {
  childId: string;
  mainSkill: MainSkillId;
  cycleNumber: number;

  // Summary
  totalSubSkills: number;
  subSkillsTested: number;
  overallScore: number;             // Average across all sub-skills

  // Breakdown
  subSkillResults: SubSkillMetricScore[];
  masteredSubSkills: SubSkillId[];  // ≥80%
  proficientSubSkills: SubSkillId[]; // 60-79%
  developingSubSkills: SubSkillId[]; // 40-59%
  needsWorkSubSkills: SubSkillId[]; // <40%

  // Timing
  cycleStartedAt: number;
  cycleCompletedAt: number;
  totalSessionsInCycle: number;

  // Recommendations for next cycle
  prioritySubSkills: SubSkillId[];  // Weak sub-skills to focus on
  recommendedDifficulty: DifficultyLevelValue;
}

// ============================================================================
// QUESTION SET TYPES
// ============================================================================

/**
 * Question set types
 */
export type QuestionSetType = 'full' | 'partial' | 'remedial' | 'teacher-assigned';

/**
 * Reference to a question within a set
 */
export interface QuestionReference {
  questionId: string;
  subSkill: SubSkillId;
  source: 'system' | 'teacher' | 'parent';
  priority: number;                 // 100 for teacher, 90 parent, 80/50 system
}

/**
 * Configuration for a question set (customizable by teacher/parent)
 */
export interface QuestionSetConfig {
  minCoveragePercent: number;       // Default 80%
  allowPartialCompletion: boolean;  // Ages 3-7: true
  estimatedMinutes: number;
  shuffleQuestions: boolean;        // Default true
  maxQuestionsPerSession?: number;  // Optional limit
}

/**
 * A question set for a game session
 */
export interface QuestionSet {
  id: string;
  mainSkill: MainSkillId;
  ageGroup: AgeGroupValue;
  difficulty: DifficultyLevelValue;
  setType: QuestionSetType;

  // Coverage
  targetSubSkills: SubSkillId[];
  questions: QuestionReference[];
  coverageMap: Record<string, string>; // subSkill → questionId

  // Configuration
  config: QuestionSetConfig;

  // Metadata
  createdBy: 'system' | 'teacher' | 'parent';
  creatorId?: string;
  createdAt: number;
}

/**
 * Progress tracking for an in-progress question set
 */
export interface QuestionSetProgress {
  setId: string;
  profileId: string;

  // Progress
  totalQuestions: number;
  completedQuestions: number;
  currentQuestionIndex: number;

  // Results so far
  results: SubSkillTestResult[];

  // State
  isPaused: boolean;
  startedAt: number;
  lastActivityAt: number;

  // For resuming
  remainingQuestionIds: string[];
}

// ============================================================================
// PRIORITY CONFIGURATION
// ============================================================================

/**
 * Configurable priority weights for question selection
 */
export interface QuestionPriorityConfig {
  teacherAssignmentWeight: number;  // Default: 1.0
  parentQuestionWeight: number;     // Default: 0.9
  neverSeenWeight: number;          // Default: 0.8
  leastRecentWeight: number;        // Default: 0.5
  minGapBeforeRepeat?: number;      // Override age-based default
  allowFallback: boolean;           // Default: true
}

/**
 * Teacher's question settings (can apply to class or specific student)
 */
export interface TeacherQuestionSettings {
  teacherId: string;
  studentId?: string;               // null = applies to all students
  classId?: string;                 // null = applies to all classes

  priorityConfig: Partial<QuestionPriorityConfig>;

  // Which sub-skills to emphasize
  focusSubSkills?: SubSkillId[];

  // Custom set size override
  customSetSize?: number;
  preferredSetType?: QuestionSetType;

  // Metadata
  createdAt: number;
  updatedAt: number;
}

/**
 * Parent's question settings (per child profile)
 */
export interface ParentQuestionSettings {
  parentId: string;
  profileId: string;                // Child profile ID

  priorityConfig: Partial<QuestionPriorityConfig>;

  // Sub-skills to prioritize for this child
  focusSubSkills?: SubSkillId[];

  // Session preferences
  preferredSetType: QuestionSetType;
  maxQuestionsPerSession?: number;

  // Metadata
  createdAt: number;
  updatedAt: number;
}

// ============================================================================
// TRANSLATION TYPES
// ============================================================================

/**
 * Translation status for a custom question
 */
export type TranslationStatus =
  | 'original-only'
  | 'pending-review'
  | 'approved';

/**
 * Translation request priority
 */
export type TranslationPriority = 'high' | 'medium' | 'low';

/**
 * Translation request status
 */
export type TranslationRequestStatus =
  | 'pending'
  | 'in-progress'
  | 'completed'
  | 'rejected';

/**
 * A request for translation
 */
export interface TranslationRequest {
  id: string;
  questionId: string;
  questionSource: 'system' | 'teacher' | 'parent';
  targetLanguage: string;
  status: TranslationRequestStatus;
  priority: TranslationPriority;

  // Request info
  requestedBy: string;
  requestedByType: 'teacher' | 'parent' | 'system';
  requestedAt: number;
  studentCount: number;             // How many students need this

  // Translation info
  translatedBy?: string;
  translatedAt?: number;
  reviewedBy?: string;
  reviewedAt?: number;

  // Admin notification
  adminNotifiedAt?: number;
}

/**
 * Translated content for a question
 */
export interface QuestionTranslation {
  language: string;
  scenario?: {
    setup?: string;
    character?: string;
  };
  challenge?: string;
  choices?: Array<{
    id: string;
    action?: string;
    consequence?: {
      immediate?: string;
      longTermHint?: string;
    };
  }>;
  reflection?: {
    prompt?: string;
    insightToReveal?: string;
  };
  translatedBy: string;
  translatedAt: number;
  approvedBy?: string;
  approvedAt?: number;
}

// ============================================================================
// CONTENT GAP TRACKING
// ============================================================================

/**
 * Report of missing question content
 */
export interface ContentGap {
  id: string;
  subSkill: SubSkillId;
  ageGroup: AgeGroupValue;
  difficulty: DifficultyLevelValue;
  mainSkill: MainSkillId;

  // When this gap was detected
  detectedAt: number;

  // How many times this gap has been encountered
  encounterCount: number;
  lastEncounteredAt: number;

  // Which students/profiles are affected
  affectedProfileIds: string[];

  // Status
  status: 'open' | 'in-progress' | 'resolved';
  resolvedAt?: number;
  resolvedByQuestionId?: string;
}

// ============================================================================
// EXTENDED CHILD METRICS (for Rule Engine)
// ============================================================================

/**
 * Extended child metrics with sub-skill breakdown
 * Extends the existing ChildMetrics interface
 */
export interface ExtendedChildMetrics {
  childId: string;
  calculatedAt: number;

  // Sub-skill breakdown
  subSkillScores: SubSkillScores;

  // Coverage tracking
  coverageStatus: {
    EQ: CoverageStatus;
    LOGIC: CoverageStatus;
  };

  // Weak areas needing focus
  weakSubSkills: SubSkillId[];

  // Recommended focus for next session
  recommendedFocus: SubSkillId[];
  recommendedDifficulty: DifficultyLevelValue;
}

// ============================================================================
// QUESTION TYPE BY AGE
// ============================================================================

/**
 * Question presentation types
 */
export type QuestionPresentationType =
  // Ages 3-5
  | 'image-choice'
  | 'drag-drop'
  | 'yes-no'
  | 'emotion-face'
  // Ages 5-7
  | 'scenario-choice'
  | 'sequence-ordering'
  | 'pattern-completion'
  | 'what-next'
  // Ages 8-10
  | 'multi-step'
  | 'open-response'
  | 'strategy-game'
  | 'what-would-you-do'
  // Ages 11-13
  | 'case-study'
  | 'debate'
  | 'system-diagram'
  | 'evidence-evaluation'
  // Ages 14-17
  | 'ethical-dilemma'
  | 'multi-variable'
  | 'source-evaluation'
  | 'argument-construction';

/**
 * Question types allowed per age group
 */
export const QUESTION_TYPES_BY_AGE: Record<AgeGroupValue, QuestionPresentationType[]> = {
  '3-5': ['image-choice', 'drag-drop', 'yes-no', 'emotion-face'],
  '6-7': ['scenario-choice', 'sequence-ordering', 'pattern-completion', 'what-next'],
  '8-10': ['multi-step', 'open-response', 'strategy-game', 'what-would-you-do'],
  '11-13': ['case-study', 'debate', 'system-diagram', 'evidence-evaluation'],
  '14-18': ['ethical-dilemma', 'multi-variable', 'source-evaluation', 'argument-construction'],
};

/**
 * Check if a question type is valid for an age group
 */
export function isQuestionTypeValidForAge(
  questionType: QuestionPresentationType,
  ageGroup: AgeGroupValue
): boolean {
  return QUESTION_TYPES_BY_AGE[ageGroup].includes(questionType);
}
