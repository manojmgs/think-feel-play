// src/lib/usageLimits.ts
import type { UserProfile } from '@/contexts/AuthCore';
import { DifficultyLevel } from '@/data/contentTemplates';
import { storageService } from '@/services/storage/storageService';

// --- Types ---
export interface DailyUsage {
  [date: string]: {
    [level: string]: number;
  };
}

// Limits configuration
const LIMITS = {
  anonymous: 1, // 1 play per day per difficulty
  free: 5,      // 5 plays per day per difficulty
  premium: Infinity,
};

// --- Pure Functions ---

const getTodayKey = (): string => {
  return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
};

/**
 * Checks if a user is allowed to play a specific difficulty today based on their role and usage history.
 */
export function canPlayToday(
  user: UserProfile,
  difficulty: DifficultyLevel,
  usage: DailyUsage
): boolean {
  if (user.subscriptionStatus === 'active' || user.role === 'teacherAdmin' || user.role === 'collegeAdmin') {
      return true;
  }

  const today = getTodayKey();
  const dayUsage = usage[today] || {};
  const currentCount = dayUsage[difficulty] || 0;

  // Determine limit based on role (Free Parent is treated as Free User for limits)
  let limit = LIMITS.anonymous;
  if (user.role === 'freePlayer' || user.role === 'parentAdmin') {
      limit = LIMITS.free;
  }

  return currentCount < limit;
}

/**
 * Records a play for the user for the current day and difficulty.
 * Note: This function mutates the usage object passed to it, but dealing with persistence is separate.
 * In this app's architecture, we might want this to return the new usage object or handle storage directly.
 * Given requirements, let's keep it pure-ish but we need to persist it.
 * The prompt asked for `recordPlay(user, difficulty, usage): void`.
 * We will make it update the usage object and persist to storageService.
 */
export function recordPlay(
  user: UserProfile,
  difficulty: DifficultyLevel,
  usage: DailyUsage
): void {
  const today = getTodayKey();

  // Ensure structure exists
  if (!usage[today]) {
    usage[today] = {};
  }

  const currentCount = usage[today][difficulty] || 0;
  usage[today][difficulty] = currentCount + 1;

  // Persist immediately (Child-safe production ready means robust saving)
  storageService.setItem('daily_usage', usage);
}

/**
 * Helper to load usage from storage
 */
export function loadDailyUsage(): DailyUsage {
  return storageService.getItem<DailyUsage>('daily_usage') || {};
}

