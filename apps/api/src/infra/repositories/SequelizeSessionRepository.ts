/**
 * Adapter: Sequelize Session Repository
 *
 * Implements ISessionRepository wrapping the Sequelize GameSession model.
 * Phase 5, Step 5.2 — Game Sessions bounded context.
 */

import type {
  ISessionRepository,
  SessionEntity,
  CreateSessionDTO,
  UpdateSessionDTO,
  SessionQuery,
} from '@pequemente/shared/repositories/ISessionRepository';

import GameSession from '../../models/GameSession';
import { Op } from 'sequelize';

function toEntity(model: GameSession): SessionEntity {
  return {
    id: model.id,
    profileId: model.profile_id,
    gameType: model.game_type,
    difficulty: model.difficulty,
    score: model.score ?? 0,
    totalQuestions: model.total_questions ?? 0,
    correctAnswers: model.correct_answers ?? 0,
    timeSpentSeconds: model.time_spent_seconds ?? 0,
    skills: model.skills ?? null,
    startedAt: model.started_at ?? new Date(),
    completedAt: model.completed_at ?? null,
    isCompleted: model.is_completed ?? false,
  };
}

export class SequelizeSessionRepository implements ISessionRepository {
  async findById(id: number): Promise<SessionEntity | null> {
    const session = await GameSession.findByPk(id);
    return session ? toEntity(session) : null;
  }

  async findByProfile(profileId: number, query?: Omit<SessionQuery, 'profileId'>): Promise<SessionEntity[]> {
    return this.findByProfileIds([profileId], query);
  }

  async findByProfileIds(profileIds: number[], query?: Omit<SessionQuery, 'profileId'>): Promise<SessionEntity[]> {
    if (profileIds.length === 0) return [];

    const where: Record<string, unknown> = {
      profile_id: { [Op.in]: profileIds },
    };

    if (query?.gameType) where.game_type = query.gameType;
    if (query?.since) where.started_at = { [Op.gte]: query.since };

    const sessions = await GameSession.findAll({
      where,
      order: [['started_at', 'DESC']],
      limit: query?.limit ?? 50,
      offset: query?.offset ?? 0,
    });

    return sessions.map(toEntity);
  }

  async create(data: CreateSessionDTO): Promise<SessionEntity> {
    const session = await GameSession.create({
      profile_id: data.profileId,
      game_type: data.gameType,
      difficulty: data.difficulty,
      score: data.score ?? 0,
      total_questions: data.totalQuestions ?? 0,
      correct_answers: data.correctAnswers ?? 0,
      time_spent_seconds: data.timeSpentSeconds ?? 0,
      skills: (data.skills ?? null) as GameSession['skills'],
      is_completed: data.isCompleted ?? false,
      completed_at: data.completedAt ?? null,
    });
    return toEntity(session);
  }

  async update(id: number, data: UpdateSessionDTO): Promise<SessionEntity> {
    const session = await GameSession.findByPk(id);
    if (!session) throw new Error(`GameSession ${id} not found`);

    if (data.score !== undefined) session.score = data.score;
    if (data.totalQuestions !== undefined) session.total_questions = data.totalQuestions;
    if (data.correctAnswers !== undefined) session.correct_answers = data.correctAnswers;
    if (data.timeSpentSeconds !== undefined) session.time_spent_seconds = data.timeSpentSeconds;
    if (data.skills !== undefined) session.skills = data.skills as GameSession['skills'];
    if (data.isCompleted !== undefined) session.is_completed = data.isCompleted;
    if (data.completedAt !== undefined) session.completed_at = data.completedAt;
    if (data.difficulty !== undefined) session.difficulty = data.difficulty;

    await session.save();
    return toEntity(session);
  }

  async countByProfile(profileId: number): Promise<number> {
    return GameSession.count({ where: { profile_id: profileId } });
  }
}
