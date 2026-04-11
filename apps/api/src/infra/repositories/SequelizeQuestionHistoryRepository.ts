/**
 * Adapter: Sequelize Question History Repository
 *
 * Implements IQuestionHistoryRepository wrapping the Sequelize QuestionHistory model.
 * Phase 5, Step 5.2 — Game Sessions bounded context.
 */

import type {
  IQuestionHistoryRepository,
  QuestionHistoryEntity,
  CreateQuestionHistoryDTO,
  QuestionHistoryQuery,
} from '@pequemente/shared/repositories/IQuestionHistoryRepository';

import QuestionHistory from '../../models/QuestionHistory';
import { Op } from 'sequelize';

function toEntity(model: QuestionHistory): QuestionHistoryEntity {
  return {
    id: model.id,
    profileId: model.profile_id,
    questionId: model.question_id,
    gameMode: model.game_mode,
    difficulty: model.difficulty,
    ageGroup: model.age_group,
    isCorrect: model.is_correct ?? false,
    attempts: model.attempts ?? 1,
    timeSpentSeconds: model.time_spent_seconds ?? 0,
    playedAt: model.played_at ?? new Date(),
  };
}

export class SequelizeQuestionHistoryRepository implements IQuestionHistoryRepository {
  async findByProfile(profileId: number, query?: QuestionHistoryQuery): Promise<QuestionHistoryEntity[]> {
    const where: Record<string, unknown> = { profile_id: profileId };

    if (query?.gameMode) where.game_mode = query.gameMode;
    if (query?.difficulty) where.difficulty = query.difficulty;
    if (query?.ageGroup) where.age_group = query.ageGroup;
    if (query?.since) where.played_at = { [Op.gte]: query.since };

    const records = await QuestionHistory.findAll({
      where,
      order: [['played_at', 'DESC']],
      limit: query?.limit ?? 100,
      offset: query?.offset ?? 0,
    });

    return records.map(toEntity);
  }

  async createBatch(records: CreateQuestionHistoryDTO[]): Promise<QuestionHistoryEntity[]> {
    const created = await Promise.all(
      records.map((r) =>
        QuestionHistory.create({
          profile_id: r.profileId,
          question_id: r.questionId,
          game_mode: r.gameMode,
          difficulty: r.difficulty,
          age_group: r.ageGroup,
          is_correct: r.isCorrect ?? false,
          attempts: r.attempts ?? 1,
          time_spent_seconds: r.timeSpentSeconds ?? 0,
        }),
      ),
    );
    return created.map(toEntity);
  }

  async getRecentQuestionIds(profileId: number, gameMode: string, limit = 50): Promise<string[]> {
    const records = await QuestionHistory.findAll({
      where: { profile_id: profileId, game_mode: gameMode },
      attributes: ['question_id'],
      order: [['played_at', 'DESC']],
      limit,
    });
    return records.map((r) => r.question_id);
  }

  async countByProfile(profileId: number): Promise<number> {
    return QuestionHistory.count({ where: { profile_id: profileId } });
  }
}

