/**
 * LanguageBee Database Service - Phase 2
 *
 * Provides persistence operations for LanguageBee module.
 * IMPORTANT: This project uses a MariaDB-backed backend (via REST API).
 * So this service calls the existing frontend ApiClient (which handles auth).
 *
 * Phase 1 used localStorage directly in spacedRepetitionService.
 * Phase 2 moves persistence to backend endpoints.
 */

import { ApiClient } from '@/services/api/ApiClient';
import type { WordSchedule, LanguageGameResults } from '@pequemente/shared/types/languagebee';

// ============================================================================
// Types (frontend domain models)
// ============================================================================

export interface WordMastery {
  id: number;
  profileId: number;
  wordId: string;
  seenCount: number;
  correctCount: number;
  sentenceUsageCount: number;
  pronunciationAttempts: number;
  pronunciationAccuracyAvg: number | null;
  isMastered: boolean;
  masteryAchievedAt: Date | null;
  gameStats: Record<string, { seen: number; correct: number }>;
  firstSeenAt: Date;
  lastPracticed: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface LearningProgress {
  totalWordsSeen: number;
  wordsMastered: number;
  masteryPercent: number;
  totalSessions: number;
  avgAccuracy: number;
  totalTimeMinutes: number;
  currentStreakDays: number;
}

export interface ParentCustomWord {
  id: number;
  parentUserId: number;
  profileId: number | null;
  wordId: string;
  term: string;
  definition: string;
  category: string;
  exampleSentence?: string;
  imageUrl?: string;
  audioUrl?: string;
  priority: number;
  ageGroup: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeacherAssignment {
  id: number;
  teacherUserId: number;
  studentProfileId: number;
  wordIds: string[];
  assignmentName: string | null;
  instructions: string | null;
  assignedDate: Date;
  dueDate: Date | null;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isCompleted: boolean;
  completedAt: Date | null;
  completionPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Helpers
// ============================================================================

type ApiOk<T> = { data: T | null; error: string | null; status: number };

function assertOk<T>(resp: ApiOk<T>, context: string): T {
  if (resp.error || resp.data == null) {
    throw new Error(`${context}: ${resp.error || 'No data returned'}`);
  }
  return resp.data;
}

function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (typeof value === 'string' || typeof value === 'number') return new Date(value);
  return new Date();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeSchedule(raw: unknown): WordSchedule {
  const o = isRecord(raw) ? raw : {};
  return {
    wordId: String(o.wordId ?? ''),
    profileId: Number(o.profileId ?? 0),
    stage: (o.stage as WordSchedule['stage']) ?? 'new',
    interval: Number(o.interval ?? 0),
    easeFactor: Number(o.easeFactor ?? 2.5),
    nextReviewDate: toDate(o.nextReviewDate),
    consecutiveCorrect: Number(o.consecutiveCorrect ?? 0),
    totalAttempts: Number(o.totalAttempts ?? 0),
    lastAttemptDate: toDate(o.lastAttemptDate),
    createdAt: toDate(o.createdAt),
    updatedAt: toDate(o.updatedAt),
  };
}

function toIso(value: Date): string {
  return value.toISOString();
}

function scheduleToDto(s: WordSchedule) {
  return {
    wordId: s.wordId,
    profileId: s.profileId,
    stage: s.stage,
    interval: s.interval,
    easeFactor: s.easeFactor,
    nextReviewDate: toIso(s.nextReviewDate),
    consecutiveCorrect: s.consecutiveCorrect,
    totalAttempts: s.totalAttempts,
    lastAttemptDate: toIso(s.lastAttemptDate),
    createdAt: toIso(s.createdAt),
    updatedAt: toIso(s.updatedAt),
  };
}

// ============================================================================
// WORD SCHEDULES (Spaced Repetition)
// ============================================================================

export const wordScheduleService = {
  /**
   * Get all schedules for a profile
   */
  async getSchedules(profileId: number): Promise<WordSchedule[]> {
    const resp = await ApiClient.languagebee.getSchedules(profileId);
    const data = assertOk(resp, 'languagebee.getSchedules');

    return data.map(normalizeSchedule);
  },

  /**
   * Get words due today
   */
  async getWordsDueToday(profileId: number): Promise<string[]> {
    const resp = await ApiClient.languagebee.getWordsDue(profileId);
    return assertOk(resp, 'languagebee.getWordsDue');
  },

  /**
   * Upsert a schedule
   */
  async upsertSchedule(schedule: WordSchedule): Promise<void> {
    const resp = await ApiClient.languagebee.upsertSchedule(scheduleToDto(schedule));
    assertOk(resp, 'languagebee.upsertSchedule');
  },

  /**
   * Batch upsert schedules
   */
  async batchUpsertSchedules(schedules: WordSchedule[]): Promise<void> {
    const resp = await ApiClient.languagebee.batchUpsertSchedules(schedules.map(scheduleToDto));
    assertOk(resp, 'languagebee.batchUpsertSchedules');
  },
};

// ============================================================================
// GAME SESSIONS
// ============================================================================

export const sessionService = {
  /**
   * Save session results
   */
  async saveSession(results: LanguageGameResults): Promise<string> {
    const resp = await ApiClient.languagebee.saveSession(results);
    const data = assertOk(resp as unknown as { data: { sessionDbId: string } | null; error: string | null; status: number }, 'languagebee.saveSession');
    return data.sessionDbId;
  },

  /**
   * Get recent sessions
   */
  async getRecentSessions(profileId: number, limit: number = 10): Promise<unknown[]> {
    const resp = await ApiClient.languagebee.getRecentSessions(profileId, limit);
    return assertOk(resp as { data: unknown[] | null; error: string | null; status: number }, 'languagebee.getRecentSessions');
  },

  /**
   * Get aggregate session stats
   */
  async getSessionStats(profileId: number, startDate: Date, endDate: Date): Promise<unknown> {
    const resp = await ApiClient.languagebee.getSessionStats(profileId, {
      start: startDate.toISOString(),
      end: endDate.toISOString(),
    });
    return assertOk(resp as { data: unknown | null; error: string | null; status: number }, 'languagebee.getSessionStats');
  },
};

// ============================================================================
// WORD MASTERY
// ============================================================================

export const masteryService = {
  async getMastery(profileId: number): Promise<WordMastery[]> {
    const resp = await ApiClient.languagebee.getMastery(profileId);
    const data = assertOk(resp, 'languagebee.getMastery');

    return data.map((m) => ({
      ...m,
      masteryAchievedAt: m.masteryAchievedAt ? toDate(m.masteryAchievedAt) : null,
      firstSeenAt: toDate(m.firstSeenAt),
      lastPracticed: toDate(m.lastPracticed),
      createdAt: toDate(m.createdAt),
      updatedAt: toDate(m.updatedAt),
    }));
  },

  async getProgress(profileId: number): Promise<LearningProgress> {
    const resp = await ApiClient.languagebee.getProgress(profileId);
    return assertOk(resp, 'languagebee.getProgress');
  },

  async getMasteredWords(profileId: number): Promise<string[]> {
    const resp = await ApiClient.languagebee.getMasteredWords(profileId);
    return assertOk(resp, 'languagebee.getMasteredWords');
  },
};

// ============================================================================
// PARENT CUSTOM WORDS
// ============================================================================

export const parentWordService = {
  async getCustomWords(parentUserId: number, profileId?: number): Promise<ParentCustomWord[]> {
    const resp = await ApiClient.languagebee.getParentCustomWords(parentUserId, profileId);
    const data = assertOk(resp, 'languagebee.getParentCustomWords');
    return data.map((w) => ({
      ...w,
      createdAt: toDate(w.createdAt),
      updatedAt: toDate(w.updatedAt),
    }));
  },

  async addCustomWord(word: Omit<ParentCustomWord, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const resp = await ApiClient.languagebee.addParentCustomWord(word);
    const data = assertOk(resp, 'languagebee.addParentCustomWord');
    return String(data.id);
  },

  async updateCustomWord(id: number, updates: Partial<ParentCustomWord>): Promise<void> {
    // Only send fields the backend expects to update.
    const payload: Record<string, unknown> = {};
    if (updates.term != null) payload.term = updates.term;
    if (updates.definition != null) payload.definition = updates.definition;
    if (updates.category != null) payload.category = updates.category;
    if (updates.exampleSentence != null) payload.exampleSentence = updates.exampleSentence;
    if (updates.imageUrl != null) payload.imageUrl = updates.imageUrl;
    if (updates.audioUrl != null) payload.audioUrl = updates.audioUrl;
    if (updates.priority != null) payload.priority = updates.priority;
    if (updates.ageGroup != null) payload.ageGroup = updates.ageGroup;
    if (updates.isActive != null) payload.isActive = updates.isActive;

    const resp = await ApiClient.languagebee.updateParentCustomWord(id, payload);
    assertOk(resp, 'languagebee.updateParentCustomWord');
  },

  async deleteCustomWord(id: number): Promise<void> {
    const resp = await ApiClient.languagebee.deleteParentCustomWord(id);
    assertOk(resp, 'languagebee.deleteParentCustomWord');
  },
};

// ============================================================================
// TEACHER ASSIGNMENTS
// ============================================================================

export const teacherService = {
  async getAssignments(teacherUserId: number): Promise<TeacherAssignment[]> {
    const resp = await ApiClient.languagebee.getTeacherAssignments(teacherUserId);
    const data = assertOk(resp, 'languagebee.getTeacherAssignments');
    return data.map((a) => ({
      ...a,
      assignedDate: toDate(a.assignedDate),
      dueDate: a.dueDate ? toDate(a.dueDate) : null,
      completedAt: a.completedAt ? toDate(a.completedAt) : null,
      createdAt: toDate(a.createdAt),
      updatedAt: toDate(a.updatedAt),
    }));
  },

  async createAssignment(assignment: Omit<TeacherAssignment, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const payload = {
      ...assignment,
      assignedDate: toIso(assignment.assignedDate),
      dueDate: assignment.dueDate ? toIso(assignment.dueDate) : null,
      completedAt: assignment.completedAt ? toIso(assignment.completedAt) : null,
    };

    const resp = await ApiClient.languagebee.createTeacherAssignment(payload);
    const data = assertOk(resp, 'languagebee.createTeacherAssignment');
    return String(data.id);
  },

  async updateAssignmentProgress(assignmentId: number, completionPercent: number, isCompleted: boolean): Promise<void> {
    const resp = await ApiClient.languagebee.updateTeacherAssignmentProgress(assignmentId, {
      completionPercent,
      isCompleted,
    });
    assertOk(resp, 'languagebee.updateTeacherAssignmentProgress');
  },
};

// ============================================================================
// Utility
// ============================================================================

export async function testConnection(): Promise<boolean> {
  try {
    const resp = await ApiClient.health();
    return !resp.error;
  } catch {
    return false;
  }
}

export default {
  wordSchedule: wordScheduleService,
  session: sessionService,
  mastery: masteryService,
  parentWord: parentWordService,
  teacher: teacherService,
  testConnection,
};
