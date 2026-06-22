/**
 * Shared types for the player profile hook system.
 *
 * Extracted from the monolithic usePlayerProfile to enable
 * single-responsibility hooks while maintaining type safety.
 */

/** Unique identifier for the profile */
export interface PlayerProfile {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
  deviceId: string;
  serverId?: string;
  synced?: boolean;
  age?: number;
  /** Canonical date of birth (`YYYY-MM-01`). Exact age + age band are derived from this. */
  dob?: string;
}

/** A completed game session record */
export interface GameSession {
  id: string;
  playerId: string;
  playerName: string;
  date: string;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  skills: {
    emotion: number;
    logic: number;
    empathy: number;
    'problem-solving': number;
  };
  skillTotals: {
    emotion: number;
    logic: number;
    empathy: number;
    'problem-solving': number;
  };
}

/** Skill analysis result for a single profile */
export interface SkillAnalysis {
  analysis: { skill: string; percentage: number; correct: number; total: number }[];
  strengths: { skill: string; percentage: number; correct: number; total: number }[];
  weaknesses: { skill: string; percentage: number; correct: number; total: number }[];
  totalGames: number;
  totalScore: number;
  avgScore: number;
}

import type { FtueRoleValue } from '@/components/ftue/ftue.constants';

/** Demo metadata shape stored in localStorage */
export interface DemoMetadata {
  role: FtueRoleValue;
  demoProfileId?: string;
  demoEmail?: string;
  demoDisplayName?: string;
  age?: number;
  localOnly?: boolean;
  isDemo?: boolean;
}

