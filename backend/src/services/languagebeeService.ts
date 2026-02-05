import { Op } from 'sequelize';
import LanguageBeeWordSchedule from '../models/LanguageBeeWordSchedule';
import LanguageBeeSession from '../models/LanguageBeeSession';
import LanguageBeeWordMastery from '../models/LanguageBeeWordMastery';
import LanguageBeeParentCustomWord from '../models/LanguageBeeParentCustomWord';
import LanguageBeeTeacherAssignment from '../models/LanguageBeeTeacherAssignment';

type JsonObject = Record<string, unknown>;

type GameStats = Record<string, { seen: number; correct: number }>;

function asJsonObject(value: unknown): JsonObject {
  return typeof value === 'object' && value !== null ? (value as JsonObject) : {};
}

function asGameStats(value: unknown): GameStats {
  const o = asJsonObject(value);
  const out: GameStats = {};
  for (const [k, v] of Object.entries(o)) {
    const vv = typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {};
    out[k] = { seen: Number(vv.seen ?? 0), correct: Number(vv.correct ?? 0) };
  }
  return out;
}

export function iso(d: Date | null): string | null {
  return d ? d.toISOString() : null;
}

export const LanguageBeeService = {
  async ping() {
    return { ok: true as const };
  },

  // ---------------- Schedules ----------------
  async listSchedules(profileId: number) {
    const rows = await LanguageBeeWordSchedule.findAll({
      where: { profile_id: profileId },
      order: [['next_review_at', 'ASC']],
    });

    return rows.map((r) => ({
      wordId: r.word_id,
      profileId: r.profile_id,
      stage: r.stage,
      interval: r.interval_days,
      easeFactor: Number(r.ease_factor),
      nextReviewDate: r.next_review_at.toISOString(),
      consecutiveCorrect: r.consecutive_correct,
      totalAttempts: r.total_attempts,
      lastAttemptDate: r.last_attempt_at ? r.last_attempt_at.toISOString() : new Date(0).toISOString(),
      createdAt: r.created_at.toISOString(),
      updatedAt: r.updated_at.toISOString(),
    }));
  },

  async listWordsDue(profileId: number) {
    const rows = await LanguageBeeWordSchedule.findAll({
      where: {
        profile_id: profileId,
        next_review_at: { [Op.lte]: new Date() },
      },
      order: [['next_review_at', 'ASC']],
      attributes: ['word_id'],
    });

    return rows.map((r) => r.word_id);
  },

  async upsertSchedule(input: {
    profileId: number;
    wordId: string;
    stage: 'new' | 'learning' | 'review' | 'mastered';
    interval: number;
    easeFactor: number;
    nextReviewDate: string;
    consecutiveCorrect: number;
    totalAttempts: number;
    lastAttemptDate: string;
  }) {
    const nextReview = new Date(input.nextReviewDate);
    const lastAttempt = input.lastAttemptDate ? new Date(input.lastAttemptDate) : null;

    await LanguageBeeWordSchedule.upsert({
      profile_id: input.profileId,
      word_id: input.wordId,
      stage: input.stage,
      interval_days: input.interval,
      ease_factor: input.easeFactor,
      next_review_at: nextReview,
      consecutive_correct: input.consecutiveCorrect,
      total_attempts: input.totalAttempts,
      last_attempt_at: lastAttempt,
    });

    return { ok: true as const };
  },

  async batchUpsertSchedules(payload: { schedules: unknown[] }) {
    for (const raw of payload.schedules || []) {
      const s = asJsonObject(raw);
      await this.upsertSchedule({
        profileId: Number(s.profileId),
        wordId: String(s.wordId),
        stage: (s.stage as any) || 'new',
        interval: Number(s.interval),
        easeFactor: Number(s.easeFactor),
        nextReviewDate: String(s.nextReviewDate),
        consecutiveCorrect: Number(s.consecutiveCorrect ?? 0),
        totalAttempts: Number(s.totalAttempts ?? 0),
        lastAttemptDate: String(s.lastAttemptDate ?? ''),
      });
    }
    return { ok: true as const };
  },

  // ---------------- Sessions + Mastery ----------------
  async createSession(input: {
    sessionId: string;
    profileId: number;
    gameType: string;
    totalQuestions: number;
    correctAnswers: number;
    accuracyPercent: number;
    totalTimeSpent: number;
    wordsLearned: string[];
    skillProgress: unknown;
    questionResults?: Array<{ wordId: string; isCorrect: boolean; timeSpent?: number }>;
    completedAt: string;
  }) {
    const created = await LanguageBeeSession.create({
      session_id: input.sessionId,
      profile_id: input.profileId,
      game_type: input.gameType,
      total_questions: input.totalQuestions,
      correct_answers: input.correctAnswers,
      accuracy_percent: input.accuracyPercent,
      total_time_spent_seconds: input.totalTimeSpent,
      words_learned: input.wordsLearned,
      skill_progress: input.skillProgress,
      completed_at: new Date(input.completedAt),
    });

    // Update mastery aggregated
    const now = new Date(input.completedAt);
    const results = input.questionResults || [];
    for (const r of results) {
      await this.bumpMastery(input.profileId, r.wordId, r.isCorrect, input.gameType, now);
    }

    return { sessionDbId: created.id };
  },

  async bumpMastery(profileId: number, wordId: string, isCorrect: boolean, gameType: string, playedAt: Date) {
    const existing = await LanguageBeeWordMastery.findOne({ where: { profile_id: profileId, word_id: wordId } });

    const seenCount = (existing?.seen_count || 0) + 1;
    const correctCount = (existing?.correct_count || 0) + (isCorrect ? 1 : 0);

    const gameStats = asGameStats(existing?.game_stats);
    const gs = gameStats[gameType] || { seen: 0, correct: 0 };
    gs.seen += 1;
    if (isCorrect) gs.correct += 1;
    gameStats[gameType] = gs;

    const accuracy = seenCount > 0 ? correctCount / seenCount : 0;
    const shouldMaster = seenCount >= 10 && accuracy >= 0.9;

    await LanguageBeeWordMastery.upsert({
      id: existing?.id,
      profile_id: profileId,
      word_id: wordId,
      seen_count: seenCount,
      correct_count: correctCount,
      sentence_usage_count: existing?.sentence_usage_count || 0,
      pronunciation_attempts: existing?.pronunciation_attempts || 0,
      pronunciation_accuracy_avg: existing?.pronunciation_accuracy_avg ?? null,
      is_mastered: existing?.is_mastered || shouldMaster,
      mastery_achieved_at: existing?.mastery_achieved_at || (shouldMaster ? playedAt : null),
      game_stats: gameStats,
      first_seen_at: existing?.first_seen_at || playedAt,
      last_practiced_at: playedAt,
    });
  },

  async listMastery(profileId: number) {
    const rows = await LanguageBeeWordMastery.findAll({
      where: { profile_id: profileId },
      order: [['last_practiced_at', 'DESC']],
    });

    return rows.map((m) => ({
      id: m.id,
      profileId: m.profile_id,
      wordId: m.word_id,
      seenCount: m.seen_count,
      correctCount: m.correct_count,
      sentenceUsageCount: m.sentence_usage_count,
      pronunciationAttempts: m.pronunciation_attempts,
      pronunciationAccuracyAvg: m.pronunciation_accuracy_avg,
      isMastered: m.is_mastered,
      masteryAchievedAt: iso(m.mastery_achieved_at),
      gameStats: asGameStats(m.game_stats),
      firstSeenAt: m.first_seen_at.toISOString(),
      lastPracticed: m.last_practiced_at.toISOString(),
      createdAt: m.created_at.toISOString(),
      updatedAt: m.updated_at.toISOString(),
    }));
  },

  async progress(profileId: number) {
    const mastery = await LanguageBeeWordMastery.findAll({ where: { profile_id: profileId } });
    const sessions = await LanguageBeeSession.findAll({ where: { profile_id: profileId } });

    const totalWordsSeen = mastery.length;
    const wordsMastered = mastery.filter((m) => m.is_mastered).length;
    const masteryPercent = totalWordsSeen > 0 ? Math.round((wordsMastered / totalWordsSeen) * 100) : 0;

    const totalSessions = sessions.length;
    const avgAccuracy = totalSessions > 0 ? Math.round(sessions.reduce((s, x) => s + x.accuracy_percent, 0) / totalSessions) : 0;
    const totalTimeMinutes = Math.round(sessions.reduce((s, x) => s + x.total_time_spent_seconds, 0) / 60);

    // Simple streak: count distinct days with a session in last 30d
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    const days = new Set(
      sessions
        .filter((s) => s.completed_at >= cutoff)
        .map((s) => s.completed_at.toISOString().slice(0, 10))
    );

    return {
      totalWordsSeen,
      wordsMastered,
      masteryPercent,
      totalSessions,
      avgAccuracy,
      totalTimeMinutes,
      currentStreakDays: days.size,
    };
  },

  async masteredWords(profileId: number) {
    const rows = await LanguageBeeWordMastery.findAll({ where: { profile_id: profileId, is_mastered: true }, attributes: ['word_id'] });
    return rows.map((r) => r.word_id);
  },

  async recentSessions(profileId: number, limit = 10) {
    const rows = await LanguageBeeSession.findAll({
      where: { profile_id: profileId },
      order: [['completed_at', 'DESC']],
      limit,
    });

    return rows.map((s) => ({
      id: s.id,
      sessionId: s.session_id,
      profileId: s.profile_id,
      gameType: s.game_type,
      totalQuestions: s.total_questions,
      correctAnswers: s.correct_answers,
      accuracyPercent: s.accuracy_percent,
      totalTimeSpentSeconds: s.total_time_spent_seconds,
      wordsLearned: s.words_learned,
      skillProgress: s.skill_progress,
      completedAt: s.completed_at.toISOString(),
    }));
  },

  // ---------------- Parent custom words ----------------
  async listParentWords(parentUserId: number, profileId?: number) {
    const whereBase = { parent_user_id: parentUserId, is_active: true } as const;

    const where = profileId != null
      ? {
          ...whereBase,
          [Op.or]: [{ profile_id: profileId }, { profile_id: null }],
        }
      : whereBase;

    const rows = await LanguageBeeParentCustomWord.findAll({
      where,
      order: [['priority', 'DESC'], ['created_at', 'DESC']],
    });

    return rows.map((w) => ({
      id: w.id,
      parentUserId: w.parent_user_id,
      profileId: w.profile_id,
      wordId: w.word_id,
      term: w.term,
      definition: w.definition,
      category: w.category,
      exampleSentence: w.example_sentence ?? undefined,
      imageUrl: w.image_url ?? undefined,
      audioUrl: w.audio_url ?? undefined,
      priority: w.priority,
      ageGroup: w.age_group,
      isActive: w.is_active,
      createdAt: w.created_at.toISOString(),
      updatedAt: w.updated_at.toISOString(),
    }));
  },

  async addParentWord(input: {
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
  }) {
    const created = await LanguageBeeParentCustomWord.create({
      parent_user_id: input.parentUserId,
      profile_id: input.profileId,
      word_id: input.wordId,
      term: input.term,
      definition: input.definition,
      category: input.category,
      example_sentence: input.exampleSentence || null,
      image_url: input.imageUrl || null,
      audio_url: input.audioUrl || null,
      priority: input.priority,
      age_group: input.ageGroup as any,
      is_active: input.isActive,
    });

    return { id: created.id };
  },

  async updateParentWord(id: number, updates: Record<string, unknown>) {
    await LanguageBeeParentCustomWord.update(updates, { where: { id } });
    return { ok: true as const };
  },

  async deleteParentWord(id: number) {
    await LanguageBeeParentCustomWord.update({ is_active: false }, { where: { id } });
    return { ok: true as const };
  },

  // ---------------- Teacher assignments ----------------
  async listTeacherAssignments(teacherUserId: number) {
    const rows = await LanguageBeeTeacherAssignment.findAll({
      where: { teacher_user_id: teacherUserId },
      order: [['assigned_at', 'DESC']],
    });

    return rows.map((a) => ({
      id: a.id,
      teacherUserId: a.teacher_user_id,
      studentProfileId: a.student_profile_id,
      wordIds: a.word_ids,
      assignmentName: a.assignment_name,
      instructions: a.instructions,
      assignedDate: a.assigned_at.toISOString(),
      dueDate: a.due_date ? new Date(a.due_date).toISOString() : null,
      priority: a.priority,
      isCompleted: a.is_completed,
      completedAt: iso(a.completed_at),
      completionPercent: a.completion_percent,
      createdAt: a.created_at.toISOString(),
      updatedAt: a.updated_at.toISOString(),
    }));
  },

  async createTeacherAssignment(input: {
    teacherUserId: number;
    studentProfileId: number;
    wordIds: string[];
    assignmentName?: string | null;
    instructions?: string | null;
    assignedDate: string;
    dueDate?: string | null;
    priority: 'low' | 'normal' | 'high' | 'urgent';
  }) {
    const created = await LanguageBeeTeacherAssignment.create({
      teacher_user_id: input.teacherUserId,
      student_profile_id: input.studentProfileId,
      word_ids: input.wordIds,
      assignment_name: input.assignmentName || null,
      instructions: input.instructions || null,
      assigned_at: new Date(input.assignedDate),
      due_date: input.dueDate ? new Date(input.dueDate) : null,
      priority: input.priority,
      is_completed: false,
      completion_percent: 0,
    });

    return { id: created.id };
  },

  async updateTeacherAssignmentProgress(id: number, updates: { completionPercent: number; isCompleted: boolean }) {
    await LanguageBeeTeacherAssignment.update(
      {
        completion_percent: updates.completionPercent,
        is_completed: updates.isCompleted,
        completed_at: updates.isCompleted ? new Date() : null,
      },
      { where: { id } }
    );

    return { ok: true as const };
  },
};

export default LanguageBeeService;
