export const GAME_CONFIG = {
  // ID Prefixes
  SYSTEM_ID_PREFIXES: ['easy-', 'medium-', 'hard-', 'tf-', 'logic-'],
  USER_ID_PREFIX: 'custom-',

  // Thresholds
  MIN_USER_QUESTIONS_FOR_EXCLUSIVE: 5, // If user has >= 5 custom questions for a difficulty, use only them

  // Validation
  MAX_QUESTIONS_PER_IMPORT: 100,
};

export const isSystemQuestion = (id: string): boolean => {
  return GAME_CONFIG.SYSTEM_ID_PREFIXES.some(prefix => id.startsWith(prefix));
};

// ---------------------------------------------------------------------------
// Game helpers (canonical IDs are in skillsConfig.GAME_DEFINITIONS)
// ---------------------------------------------------------------------------

export type GameCategory = 'eq' | 'logic' | 'language' | 'strategy' | 'coming-soon';

export const DIFFICULTY_MAP: Record<string, number> = {
  easy: 2,
  medium: 3,
  hard: 4,
  expert: 5,
};
