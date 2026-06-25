/**
 * Parent Question Types
 *
 * Extends teacher question types for parent-specific functionality
 * Parents can create custom questions for their own children (up to 10)
 */

import type {
  TeacherQuestion,
  QuestionCategory,
} from './teacherQuestions';

// TODO: Move these to shared config instead of web app config
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export const DEFAULT_ALLOWED_CATEGORIES: QuestionCategory[] = [];
export const PARENTAL_CONTROLS = {};
export const DEFAULT_AVATAR = '';
export const DEFAULT_LANGUAGE = 'en';
export const DIFFICULTY_LEVELS: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];

/**
 * Parent-created question (similar to teacher but scoped to family)
 */
export interface ParentQuestion extends Omit<TeacherQuestion, 'teacherId' | 'teacherName'> {
  parentId: string;
  parentName: string;

  // Target specific child or all children
  targetChildren: 'all' | string[]; // 'all' or array of child profile IDs

  // Parent-specific metadata
  createdFor: string; // "Homework help", "Bedtime learning", "Weekend challenge"
  difficulty: DifficultyLevel;

  // Privacy
  shareWithSchool: boolean; // Allow child's teacher to see this question
}

/**
 * Parent assignment (homework, practice, challenges)
 */
export interface ParentAssignment {
  id: string;
  parentId: string;
  parentName: string;

  // Assignment details
  title: string;
  description?: string;

  // Questions included
  questions: {
    questionId: string;
    source: 'system' | 'parent';
    category: QuestionCategory;
    order?: number;
  }[];

  // Scoped to parent's children only
  assignedTo: {
    type: 'all' | 'specific'; // All children or specific ones
    childIds: string[]; // Profile IDs
  };

  // Scheduling
  availableFrom: number;
  dueDate?: number;

  // Settings
  questionsPerSession: number;
  allowRetries: boolean;
  showFeedback: boolean;

  // Status
  status: 'draft' | 'scheduled' | 'active' | 'completed' | 'archived';

  // Tracking
  createdAt: number;
  updatedAt: number;

  // Parent-specific features
  reminderEnabled: boolean;
  reminderTime?: string; // "19:00" - evening reminder
  rewardPoints?: number; // Optional reward points for completion

  // Collaboration with teacher
  linkedToSchoolAssignment?: string; // If this extends a school assignment
}

/**
 * Child profile (parent can create up to 10)
 */
export interface ChildProfile {
  id: string;
  parentId: string;

  // Child info
  name: string;
  nickname?: string;
  age: number;
  grade?: string;
  avatar: string; // emoji or image URL

  // Settings
  ageGroup: string; // '3-5', '6-7', '8-10', '11-13', '14-18'
  preferredLanguage: string; // 'en', 'es', 'hi', etc.

  // Learning preferences
  learningStyle?: 'visual' | 'auditory' | 'kinesthetic';
  pace?: 'slow' | 'medium' | 'fast';

  // Parental controls
  dailyTimeLimit?: number; // minutes
  allowedCategories: QuestionCategory[];
  maxDifficulty: DifficultyLevel;

  // Game menu permissions (what games/features child can access)
  allowedMenuItems: {
    games: boolean; // Can access games menu
    tutorials: boolean; // Can access tutorials
    achievements: boolean; // Can view achievements
    leaderboard: boolean; // Can view leaderboard
    settings: boolean; // Can change settings
    profile: boolean; // Can edit own profile
  };

  // Voice settings
  voiceSettings: {
    enabled: boolean; // TTS on/off
    autoPlay: boolean; // Auto-play question text
    speed: number; // 0.5 to 2.0
  };

  // Progress tracking
  totalQuestionsCompleted: number;
  currentStreak: number; // days
  lastActivityDate: string;

  // School integration
  schoolEnrolled: boolean;
  teacherId?: string;
  classId?: string;

  // Created/updated
  createdAt: number;
  updatedAt: number;
}

/**
 * Parent dashboard stats
 */
export interface ParentDashboardStats {
  parentId: string;

  // Children overview
  totalChildren: number;
  activeChildren: number; // Played in last 7 days

  // Learning metrics
  totalQuestionsCompleted: number;
  averageAccuracy: number;
  totalTimeSpent: number; // minutes

  // Engagement
  longestStreak: number;
  currentWeekActivity: number; // sessions this week

  // Custom content
  customQuestionsCreated: number;
  assignmentsCreated: number;

  // By child
  childrenStats: {
    childId: string;
    childName: string;
    questionsThisWeek: number;
    accuracy: number;
    favoriteCategory: QuestionCategory;
    needsAttention: boolean; // Low engagement or struggling
  }[];
}

/**
 * Parent activity log
 */
export interface ParentActivityLog {
  id: string;
  parentId: string;
  childId: string;

  type: 'question_created' | 'assignment_created' | 'child_added' | 'milestone_reached' | 'concern_detected';

  title: string;
  description: string;

  timestamp: number;

  // Optional metadata
  metadata?: {
    questionId?: string;
    assignmentId?: string;
    milestoneType?: string;
    concernLevel?: 'low' | 'medium' | 'high';
  };
}

/**
 * Parent settings
 */
export interface ParentSettings {
  parentId: string;

  // Notifications
  emailNotifications: boolean;
  weeklyReport: boolean;
  milestoneAlerts: boolean;
  concernAlerts: boolean;

  // Privacy
  shareProgressWithTeacher: boolean;
  allowDataAnalysis: boolean;

  // Limits
  maxChildProfiles: number; // Default 10
  childrenCreated: number;

  // Preferences
  defaultLanguage: string;
  timezone: string;
}

/**
 * Firestore collection paths for parent data
 */
export const PARENT_FIRESTORE_COLLECTIONS = {
  PARENT_QUESTIONS: 'parentQuestions',
  PARENT_ASSIGNMENTS: 'parentAssignments',
  CHILD_PROFILES: 'childProfiles',
  PARENT_ACTIVITY_LOGS: 'parentActivityLogs',
  PARENT_SETTINGS: 'parentSettings',
} as const;

/**
 * Maximum children per parent (from centralized config)
 */
export const MAX_CHILDREN_PER_PARENT = 10; // TODO: move to shared config

/**
 * Default child profile (using centralized configuration)
 */
export const DEFAULT_CHILD_PROFILE: Omit<ChildProfile, 'id' | 'parentId' | 'createdAt' | 'updatedAt'> = {
  name: '',
  age: 5,
  avatar: DEFAULT_AVATAR,
  ageGroup: '3-5',
  preferredLanguage: DEFAULT_LANGUAGE,
  allowedCategories: DEFAULT_ALLOWED_CATEGORIES as QuestionCategory[],
  maxDifficulty: 'medium' as DifficultyLevel,
  allowedMenuItems: {
    games: true,
    tutorials: true,
    achievements: true,
    leaderboard: false, // Default off for privacy
    settings: false, // Parent controls settings
    profile: false, // Parent controls profile edits
  },
  voiceSettings: {
    enabled: true,
    autoPlay: true,
    speed: 1.0,
  },
  totalQuestionsCompleted: 0,
  currentStreak: 0,
  lastActivityDate: new Date().toISOString(),
  schoolEnrolled: false,
};
