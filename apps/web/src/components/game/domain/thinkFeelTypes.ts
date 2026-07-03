/**
 * Domain-owned shared types for Think/Feel gameplay.
 *
 * Keeping these in one place reduces duplication across controller + routes + components.
 */

export type GamePhase =
  | 'profile'
  | 'mode-select'
  | 'welcome'
  | 'difficulty'
  | 'playing'
  | 'consequence-playing'
  | 'scenario-playing'
  | 'review'
  | 'results'
  | 'leaderboard'
  | 'skills'
  | 'admin-login'
  | 'admin'
  | 'sudoku-playing'
  | 'sudoku-results'
  | 'lego-coming-soon'
  | 'lego-playing'
  | 'yoga-playing'
  | 'clock-playing'
  | 'hanoi'
  | 'santa-delivery';

import type { SkillLiteral } from '@pequemente/shared/types/skillType';

export type SkillKey = SkillLiteral;

export type SkillTotals = Record<SkillKey, number>;

export interface PlayerStats {
  name: string;
  score: number;
  correctAnswers: number;
  skills: SkillTotals;
}

export interface PlayerAnswer {
  questionIndex: number;
  selectedOptionIndex: number | null;
  correct: boolean;
  timeLeft: number;
}
