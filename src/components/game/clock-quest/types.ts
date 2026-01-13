// filepath: src/components/game/clock-quest/types.ts
// Clock Quest Type Definitions

export type AgeTier = 'baby' | 'little' | 'clever' | 'master';

export type ClockMode = 'analog' | 'digital' | 'roman';

export type GameScreen =
  | 'menu'
  | 'tier-select'
  | 'lesson'
  | 'expert-mode'
  | 'global-challenge'
  | 'quiz-select'
  | 'quiz'
  | 'celebration';

export type Season = 'summer' | 'winter';

// DST info for cities
export interface CityTimeZone {
  id: string;
  name: string;
  country: string;
  utcOffset: number; // in hours, e.g., +5.5 for India
  observesDST: boolean;
  dstOffset?: number; // additional offset during DST (usually +1)
  hemisphere: 'north' | 'south' | 'equator';
  emoji: string;
}

// Game progress & rewards
export interface PlayerProgress {
  xp: number;
  coins: number;
  streak: number;
  lastPlayedDate: string;
  badges: string[];
  completedLessons: string[];
  completedExercises: number;
  tierProgress: Record<AgeTier, number>; // 0-100%
}

// Badge definitions
export interface Badge {
  id: string;
  name: string;
  description: string;
  emoji: string;
  requirement: string;
  tier?: AgeTier;
}

// Question for quizzes and expert mode
export interface ClockQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  time: { hour: number; minute: number; second?: number };
  mode: ClockMode;
  tier: AgeTier;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
  type: 'read-time' | 'set-time' | 'convert' | 'dst' | 'timezone' | 'guess';
  cityId?: string; // for timezone questions
  utcTime?: string; // for UTC conversion questions
}

// Lesson step
export interface LessonStep {
  id: string;
  text: string;
  time: { hour: number; minute: number };
  tips?: string;
  live?: boolean;
  digital?: string;
  mode?: ClockMode;
  showHourHandOnly?: boolean; // for Tier 1
  showMinuteRing?: boolean; // for Tier 2
  show24hToggle?: boolean; // for Tier 3
  showSeasonSlider?: boolean; // for Tier 4
  animation?: 'spring-forward' | 'fall-back' | 'day-night';
}

// Expert mode challenge
export interface ExpertChallenge {
  id: string;
  type: 'analog-guess' | 'digital-guess' | 'roman-expert' | 'global-guess';
  briefDisplayMs?: number; // how long to show clock before hiding (for guess challenges)
  partialDisplay?: boolean; // show partial clock
  missingComponent?: 'hour' | 'minute' | 'second';
  correctAnswer: string;
  hints: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  time?: { hour: number; minute: number; second?: number };
  cityId?: string;
  utcTime?: string;
  includeDST?: boolean;
}

// Global Seasonal Challenge
export interface SeasonalChallenge {
  id: string;
  cityId: string;
  currentSeason: Season;
  question: 'does-observe-dst' | 'what-happens' | 'predict-time';
  correctAnswer: string | boolean;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

// i18n keys
export const I18N_KEYS = {
  dst: {
    springForward: 'dst.explain.springForward',
    fallBack: 'dst.explain.fallBack',
  },
  global: {
    challengePrompt: 'global.challenge.prompt',
  },
  utc: {
    cityPrompt: 'utc.quiz.cityPrompt',
  },
} as const;

