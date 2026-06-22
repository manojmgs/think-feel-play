/**
 * Teacher Question Types
 *
 * Defines types for teacher-created questions, assignments, and analytics
 */

import type { ConsequenceQuestion } from './consequence';
import type { ScenarioQuestion } from './scenarioQuestions';

// TODO: Move to shared config
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export type QuestionSource = 'system' | 'teacher' | 'school';

export type QuestionCategory =
  | 'think-feel'
  | 'logic-detectives'
  | 'language-games'
  | 'spanish-sudoku'
  | 'math-challenges'
  | 'creative-thinking'
  | 'custom';

/**
 * Teacher-created custom question
 */
export interface TeacherQuestion {
  id: string;
  teacherId: string;
  teacherName: string;

  // Question metadata
  category: QuestionCategory;
  ageGroup: string; // '3-5', '5-7', '8-10', '11-13', '14-17'
  difficulty: DifficultyLevel;
  skill: string; // 'empathy', 'logic', 'emotion', etc.

  // Question content (can be ConsequenceQuestion or ScenarioQuestion)
  questionType: 'consequence' | 'scenario' | 'custom';
  questionData: ConsequenceQuestion | ScenarioQuestion | Record<string, unknown>;

  // Content hash for deduplication
  contentHash: string;

  // Metadata
  createdAt: number;
  updatedAt: number;
  version: number; // For tracking edits

  // Usage tracking
  timesUsed: number;
  lastUsedAt?: number;

  // Status
  status: 'draft' | 'active' | 'archived';
  isPublic: boolean; // Can other teachers in school see/use this?

  // Tags for organization
  tags: string[];
  notes?: string; // Teacher's private notes
}

/**
 * Assignment of questions to students
 */
export interface QuestionAssignment {
  id: string;
  teacherId: string;
  teacherName: string;

  // Assignment details
  title: string;
  description?: string;

  // Questions included (mix of system and custom)
  questions: {
    questionId: string;
    source: QuestionSource;
    category: QuestionCategory;
    order?: number; // Optional ordering
  }[];

  // Assignment to
  assignedTo: {
    type: 'all' | 'group' | 'individuals';
    groupName?: string;
    studentIds?: string[];
  };

  // Scheduling
  availableFrom: number; // timestamp
  dueDate?: number; // timestamp, optional

  // Settings
  questionsPerSession: number;
  allowRetries: boolean;
  showFeedback: boolean;

  // Status
  status: 'draft' | 'scheduled' | 'active' | 'completed' | 'archived';

  // Tracking
  createdAt: number;
  updatedAt: number;

  // Analytics
  completions: {
    studentId: string;
    completedAt: number;
    score: number;
    attempts: number;
    timeSpent: number; // seconds
  }[];
}

/**
 * Student's question history (cross-device sync)
 */
export interface StudentQuestionHistory {
  studentId: string;
  teacherId?: string; // If student belongs to a class

  // History entries
  history: {
    questionId: string;
    source: QuestionSource;
    category: QuestionCategory;
    difficulty: DifficultyLevel;
    ageGroup: string;

    // Performance
    timestamp: number;
    correct: boolean;
    attempts: number;
    timeSpent: number; // milliseconds
    efficiency: number; // 0-1

    // Context
    assignmentId?: string; // If from an assignment
    sessionId: string;
  }[];

  // Metadata
  lastUpdated: number;
  totalQuestionsAnswered: number;
}

/**
 * Question effectiveness analytics
 */
export interface QuestionAnalytics {
  questionId: string;
  source: QuestionSource;
  category: QuestionCategory;

  // Aggregate stats
  totalAttempts: number;
  uniqueStudents: number;

  // Performance metrics
  averageAttempts: number;
  averageTimeSpent: number; // seconds
  averageEfficiency: number; // 0-1
  successRate: number; // 0-1

  // By difficulty/age
  performanceByAge: Record<string, {
    attempts: number;
    successRate: number;
    avgTime: number;
  }>;

  // Recommendations
  suggestedDifficulty?: DifficultyLevel;
  suggestedAgeGroup?: string;
  effectiveness: 'too-easy' | 'optimal' | 'too-hard' | 'needs-more-data';

  // Metadata
  lastUpdated: number;
  dataPoints: number; // How many attempts this is based on
}

/**
 * Question priority weighting
 */
export interface QuestionPriority {
  questionId: string;
  source: QuestionSource;
  priority: number; // Higher = more important
  reason: 'teacher-assignment' | 'never-seen' | 'least-recent' | 'adaptive-need';
  weight: number; // 0-1, used in selection algorithm
}

/**
 * Firestore collection paths
 */
export const FIRESTORE_COLLECTIONS = {
  TEACHER_QUESTIONS: 'teacherQuestions',
  ASSIGNMENTS: 'assignments',
  STUDENT_HISTORY: 'studentQuestionHistory',
  QUESTION_ANALYTICS: 'questionAnalytics',
} as const;
