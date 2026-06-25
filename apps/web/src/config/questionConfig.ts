/**
 * Question Configuration
 *
 * Single source of truth for all question-related constants
 * Used by teachers, parents, students, and the system
 */

import type { DifficultyLevel } from '@/data/contentTemplates';

/**
 * Question Categories (Game Modes)
 */
export const QUESTION_CATEGORIES = {
  THINK_FEEL: 'think-feel',
  LOGIC_DETECTIVES: 'logic-detectives',
  LANGUAGE_GAMES: 'language-games',
  SPANISH_SUDOKU: 'spanish-sudoku',
  MATH_CHALLENGES: 'math-challenges',
  CREATIVE_THINKING: 'creative-thinking',
  CUSTOM: 'custom',
} as const;

export type QuestionCategoryValue = typeof QUESTION_CATEGORIES[keyof typeof QUESTION_CATEGORIES];

/**
 * All available categories as array
 */
export const ALL_QUESTION_CATEGORIES: QuestionCategoryValue[] = Object.values(QUESTION_CATEGORIES);

/**
 * Default categories for new profiles
 */
export const DEFAULT_ALLOWED_CATEGORIES: QuestionCategoryValue[] = [
  QUESTION_CATEGORIES.THINK_FEEL,
  QUESTION_CATEGORIES.LOGIC_DETECTIVES,
  QUESTION_CATEGORIES.LANGUAGE_GAMES,
];

/**
 * Category display names
 */
export const CATEGORY_DISPLAY_NAMES: Record<QuestionCategoryValue, string> = {
  [QUESTION_CATEGORIES.THINK_FEEL]: 'Think & Feel',
  [QUESTION_CATEGORIES.LOGIC_DETECTIVES]: 'Logic Detectives',
  [QUESTION_CATEGORIES.LANGUAGE_GAMES]: 'Language Games',
  [QUESTION_CATEGORIES.SPANISH_SUDOKU]: 'Spanish Sudoku',
  [QUESTION_CATEGORIES.MATH_CHALLENGES]: 'Math Challenges',
  [QUESTION_CATEGORIES.CREATIVE_THINKING]: 'Creative Thinking',
  [QUESTION_CATEGORIES.CUSTOM]: 'Custom',
};

/**
 * Category descriptions
 */
export const CATEGORY_DESCRIPTIONS: Record<QuestionCategoryValue, string> = {
  [QUESTION_CATEGORIES.THINK_FEEL]: 'Emotional intelligence and empathy building',
  [QUESTION_CATEGORIES.LOGIC_DETECTIVES]: 'Problem-solving and critical thinking',
  [QUESTION_CATEGORIES.LANGUAGE_GAMES]: 'Language learning and literacy',
  [QUESTION_CATEGORIES.SPANISH_SUDOKU]: 'Spanish vocabulary and number skills',
  [QUESTION_CATEGORIES.MATH_CHALLENGES]: 'Mathematical reasoning and problem-solving',
  [QUESTION_CATEGORIES.CREATIVE_THINKING]: 'Creative problem-solving and innovation',
  [QUESTION_CATEGORIES.CUSTOM]: 'Teacher or parent-created questions',
};

/**
 * Category colors (for UI badges)
 */
export const CATEGORY_COLORS: Record<QuestionCategoryValue, string> = {
  [QUESTION_CATEGORIES.THINK_FEEL]: 'bg-purple-500/10 text-purple-600',
  [QUESTION_CATEGORIES.LOGIC_DETECTIVES]: 'bg-blue-500/10 text-blue-600',
  [QUESTION_CATEGORIES.LANGUAGE_GAMES]: 'bg-green-500/10 text-green-600',
  [QUESTION_CATEGORIES.SPANISH_SUDOKU]: 'bg-yellow-500/10 text-yellow-600',
  [QUESTION_CATEGORIES.MATH_CHALLENGES]: 'bg-red-500/10 text-red-600',
  [QUESTION_CATEGORIES.CREATIVE_THINKING]: 'bg-pink-500/10 text-pink-600',
  [QUESTION_CATEGORIES.CUSTOM]: 'bg-gray-500/10 text-gray-600',
};

/**
 * Age Groups
 */
export const AGE_GROUPS = {
  TINY_EXPLORERS: '3-5',
  EARLY_EXPLORERS: '6-7',
  YOUNG_THINKERS: '8-10',
  PRETEENS: '11-13',
  TEENS: '14-18',
} as const;

export type AgeGroupValue = typeof AGE_GROUPS[keyof typeof AGE_GROUPS];

/**
 * All age groups as array
 */
export const ALL_AGE_GROUPS: AgeGroupValue[] = Object.values(AGE_GROUPS);

/**
 * Age group display names
 */
export const AGE_GROUP_NAMES: Record<AgeGroupValue, string> = {
  [AGE_GROUPS.TINY_EXPLORERS]: 'Tiny Explorers (3-5)',
  [AGE_GROUPS.EARLY_EXPLORERS]: 'Early Explorers (5-7)',
  [AGE_GROUPS.YOUNG_THINKERS]: 'Young Thinkers (8-10)',
  [AGE_GROUPS.PRETEENS]: 'Preteens (11-13)',
  [AGE_GROUPS.TEENS]: 'Teens (14-17)',
};

/**
 * Determine age group from age
 */
export function getAgeGroupFromAge(age: number): AgeGroupValue {
  if (age <= 5) return AGE_GROUPS.TINY_EXPLORERS;
  if (age <= 7) return AGE_GROUPS.EARLY_EXPLORERS;
  if (age <= 10) return AGE_GROUPS.YOUNG_THINKERS;
  if (age <= 13) return AGE_GROUPS.PRETEENS;
  return AGE_GROUPS.TEENS;
}

/**
 * Difficulty Levels
 */
export const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  EXPERT: 'expert',
} as const;

export type DifficultyLevelValue = typeof DIFFICULTY_LEVELS[keyof typeof DIFFICULTY_LEVELS];

/**
 * All difficulty levels as array
 */
export const ALL_DIFFICULTY_LEVELS: DifficultyLevelValue[] = Object.values(DIFFICULTY_LEVELS);

/**
 * Difficulty level colors
 */
export const DIFFICULTY_COLORS: Record<DifficultyLevelValue, string> = {
  [DIFFICULTY_LEVELS.EASY]: 'text-green-600',
  [DIFFICULTY_LEVELS.MEDIUM]: 'text-yellow-600',
  [DIFFICULTY_LEVELS.HARD]: 'text-orange-600',
  [DIFFICULTY_LEVELS.EXPERT]: 'text-red-600',
};

/**
 * Default difficulty by age group
 */
export const DEFAULT_MAX_DIFFICULTY: Record<AgeGroupValue, DifficultyLevelValue> = {
  [AGE_GROUPS.TINY_EXPLORERS]: DIFFICULTY_LEVELS.EASY,
  [AGE_GROUPS.EARLY_EXPLORERS]: DIFFICULTY_LEVELS.MEDIUM,
  [AGE_GROUPS.YOUNG_THINKERS]: DIFFICULTY_LEVELS.MEDIUM,
  [AGE_GROUPS.PRETEENS]: DIFFICULTY_LEVELS.HARD,
  [AGE_GROUPS.TEENS]: DIFFICULTY_LEVELS.EXPERT,
};

/**
 * Parental Control Limits
 */
export const PARENTAL_CONTROLS = {
  MAX_CHILDREN_PER_PARENT: 10,
  MAX_STUDENTS_PER_TEACHER: 100,
  DEFAULT_DAILY_TIME_LIMIT: 30, // minutes
  MIN_DAILY_TIME_LIMIT: 10, // minutes
  MAX_DAILY_TIME_LIMIT: 120, // minutes (2 hours)
} as const;

/**
 * Question Pool Requirements (from Master Design Framework)
 */
export const QUESTION_POOL_REQUIREMENTS = {
  MIN_QUESTIONS_PER_POOL: 10,
  RECOMMENDED_QUESTIONS_PER_POOL: 15,
  OPTIMAL_QUESTIONS_PER_POOL: 25,
  MIN_QUESTIONS_BEFORE_REPEAT: {
    [AGE_GROUPS.TINY_EXPLORERS]: 5,
    [AGE_GROUPS.EARLY_EXPLORERS]: 5,
    [AGE_GROUPS.YOUNG_THINKERS]: 10,
    [AGE_GROUPS.PRETEENS]: 10,
    [AGE_GROUPS.TEENS]: 20,
  },
} as const;

/**
 * Question Types
 */
export const QUESTION_TYPES = {
  CONSEQUENCE: 'consequence',
  SCENARIO: 'scenario',
  CUSTOM: 'custom',
} as const;

export type QuestionTypeValue = typeof QUESTION_TYPES[keyof typeof QUESTION_TYPES];

/**
 * Question Sources
 */
export const QUESTION_SOURCES = {
  SYSTEM: 'system',
  TEACHER: 'teacher',
  PARENT: 'parent',
  SCHOOL: 'school',
} as const;

export type QuestionSourceValue = typeof QUESTION_SOURCES[keyof typeof QUESTION_SOURCES];

/**
 * Avatar Options (for parent/child profiles)
 */
export const AVATAR_OPTIONS = [
  '👶', '👧', '👦', '🧒',
  '👨', '👩', '😊', '🌟',
  '🎨', '📚', '🚀', '⚽',
  '🎭', '🎮', '🎸', '🏀',
] as const;

export const DEFAULT_AVATAR = '👶';

/**
 * Supported Languages
 */
export const SUPPORTED_LANGUAGES = {
  ENGLISH: 'en',
  SPANISH: 'es',
  FRENCH: 'fr',
  HINDI: 'hi',
  ARABIC: 'ar',
  GERMAN: 'de',
} as const;

export type SupportedLanguageValue = typeof SUPPORTED_LANGUAGES[keyof typeof SUPPORTED_LANGUAGES];

/**
 * All supported languages as array
 */
export const ALL_SUPPORTED_LANGUAGES: SupportedLanguageValue[] = Object.values(SUPPORTED_LANGUAGES);

/**
 * Language display names
 */
export const LANGUAGE_NAMES: Record<SupportedLanguageValue, string> = {
  [SUPPORTED_LANGUAGES.ENGLISH]: 'English',
  [SUPPORTED_LANGUAGES.SPANISH]: 'Spanish',
  [SUPPORTED_LANGUAGES.FRENCH]: 'French',
  [SUPPORTED_LANGUAGES.HINDI]: 'Hindi',
  [SUPPORTED_LANGUAGES.ARABIC]: 'Arabic',
  [SUPPORTED_LANGUAGES.GERMAN]: 'German',
};

/**
 * Language flags (emoji)
 */
export const LANGUAGE_FLAGS: Record<SupportedLanguageValue, string> = {
  [SUPPORTED_LANGUAGES.ENGLISH]: '🇬🇧',
  [SUPPORTED_LANGUAGES.SPANISH]: '🇪🇸',
  [SUPPORTED_LANGUAGES.FRENCH]: '🇫🇷',
  [SUPPORTED_LANGUAGES.HINDI]: '🇮🇳',
  [SUPPORTED_LANGUAGES.ARABIC]: '🇸🇦',
  [SUPPORTED_LANGUAGES.GERMAN]: '🇩🇪',
};

/**
 * Default language
 */
export const DEFAULT_LANGUAGE = SUPPORTED_LANGUAGES.ENGLISH;

/**
 * Learning Styles
 */
export const LEARNING_STYLES = {
  VISUAL: 'visual',
  AUDITORY: 'auditory',
  KINESTHETIC: 'kinesthetic',
} as const;

export type LearningStyleValue = typeof LEARNING_STYLES[keyof typeof LEARNING_STYLES];

/**
 * Learning Pace Options
 */
export const LEARNING_PACE = {
  SLOW: 'slow',
  MEDIUM: 'medium',
  FAST: 'fast',
} as const;

export type LearningPaceValue = typeof LEARNING_PACE[keyof typeof LEARNING_PACE];

/**
 * Assignment Types
 */
export const ASSIGNMENT_TYPES = {
  HOMEWORK: 'homework',
  PRACTICE: 'practice',
  CHALLENGE: 'challenge',
  ASSESSMENT: 'assessment',
  REVIEW: 'review',
} as const;

export type AssignmentTypeValue = typeof ASSIGNMENT_TYPES[keyof typeof ASSIGNMENT_TYPES];

/**
 * Assignment Status
 */
export const ASSIGNMENT_STATUS = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
} as const;

export type AssignmentStatusValue = typeof ASSIGNMENT_STATUS[keyof typeof ASSIGNMENT_STATUS];

/**
 * Question Status
 */
export const QUESTION_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ARCHIVED: 'archived',
} as const;

export type QuestionStatusValue = typeof QUESTION_STATUS[keyof typeof QUESTION_STATUS];

/**
 * Validate if value is a valid category
 */
export function isValidCategory(value: string): value is QuestionCategoryValue {
  return ALL_QUESTION_CATEGORIES.includes(value as QuestionCategoryValue);
}

/**
 * Validate if value is a valid age group
 */
export function isValidAgeGroup(value: string): value is AgeGroupValue {
  return ALL_AGE_GROUPS.includes(value as AgeGroupValue);
}

/**
 * Validate if value is a valid difficulty
 */
export function isValidDifficulty(value: string): value is DifficultyLevelValue {
  return ALL_DIFFICULTY_LEVELS.includes(value as DifficultyLevelValue);
}

/**
 * Get recommended categories for age group
 */
export function getRecommendedCategoriesForAge(ageGroup: AgeGroupValue): QuestionCategoryValue[] {
  switch (ageGroup) {
    case AGE_GROUPS.TINY_EXPLORERS:
    case AGE_GROUPS.EARLY_EXPLORERS:
      return [
        QUESTION_CATEGORIES.THINK_FEEL,
        QUESTION_CATEGORIES.LANGUAGE_GAMES,
      ];

    case AGE_GROUPS.YOUNG_THINKERS:
      return [
        QUESTION_CATEGORIES.THINK_FEEL,
        QUESTION_CATEGORIES.LOGIC_DETECTIVES,
        QUESTION_CATEGORIES.LANGUAGE_GAMES,
      ];

    case AGE_GROUPS.PRETEENS:
    case AGE_GROUPS.TEENS:
      return [
        QUESTION_CATEGORIES.THINK_FEEL,
        QUESTION_CATEGORIES.LOGIC_DETECTIVES,
        QUESTION_CATEGORIES.MATH_CHALLENGES,
        QUESTION_CATEGORIES.CREATIVE_THINKING,
      ];

    default:
      return DEFAULT_ALLOWED_CATEGORIES;
  }
}

/**
 * Export all for convenience
 */
export const QUESTION_CONFIG = {
  CATEGORIES: QUESTION_CATEGORIES,
  AGE_GROUPS,
  DIFFICULTY_LEVELS,
  PARENTAL_CONTROLS,
  QUESTION_POOL_REQUIREMENTS,
  QUESTION_TYPES,
  QUESTION_SOURCES,
  AVATAR_OPTIONS,
  SUPPORTED_LANGUAGES,
  LEARNING_STYLES,
  LEARNING_PACE,
  ASSIGNMENT_TYPES,
  ASSIGNMENT_STATUS,
  QUESTION_STATUS,
} as const;

export default QUESTION_CONFIG;
