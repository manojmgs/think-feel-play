/**
 * Adapter: Sequelize Profile Repository
 *
 * Implements IProfileRepository wrapping the Sequelize Profile model.
 * Phase 5, Step 5.2 — Identity bounded context.
 */

import type {
  IProfileRepository,
  ProfileEntity,
  CreateProfileDTO,
  UpdateProfileDTO,
  ProfileStatsIncrement,
} from '@pequemente/shared/repositories/IProfileRepository';

import Profile from '../../models/Profile';

function toEntity(model: Profile): ProfileEntity {
  return {
    id: model.id,
    userId: model.user_id,
    name: model.name,
    age: model.age,
    ageGroup: model.age_group,
    avatar: model.avatar ?? null,
    isActive: model.is_active ?? true,
    createdAt: model.created_at ?? new Date(),
    updatedAt: model.updated_at ?? new Date(),
  };
}

export class SequelizeProfileRepository implements IProfileRepository {
  async findByUserId(userId: number): Promise<ProfileEntity[]> {
    const profiles = await Profile.findAll({ where: { user_id: userId, is_active: true } });
    return profiles.map(toEntity);
  }

  async findById(id: number): Promise<ProfileEntity | null> {
    const profile = await Profile.findByPk(id);
    return profile ? toEntity(profile) : null;
  }

  async create(data: CreateProfileDTO): Promise<ProfileEntity> {
    const profile = await Profile.create({
      user_id: data.userId,
      name: data.name,
      age: data.age,
      age_group: data.ageGroup as '3-5' | '5-7' | '8-10' | '11-13' | '14-17',
      avatar: data.avatar,
    });
    return toEntity(profile);
  }

  async update(id: number, data: UpdateProfileDTO): Promise<ProfileEntity> {
    const profile = await Profile.findByPk(id);
    if (!profile) throw new Error(`Profile ${id} not found`);

    if (data.name !== undefined) profile.name = data.name;
    if (data.age !== undefined) profile.age = data.age;
    if (data.ageGroup !== undefined) profile.age_group = data.ageGroup as '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
    if (data.avatar !== undefined) profile.avatar = data.avatar;
    if (data.isActive !== undefined) profile.is_active = data.isActive;

    await profile.save();
    return toEntity(profile);
  }

  async delete(id: number): Promise<void> {
    const profile = await Profile.findByPk(id);
    if (profile) {
      profile.is_active = false;
      await profile.save();
    }
  }

  async countByUserId(userId: number): Promise<number> {
    return Profile.count({ where: { user_id: userId, is_active: true } });
  }

  async incrementStats(id: number, stats: ProfileStatsIncrement): Promise<void> {
    const profile = await Profile.findByPk(id);
    if (!profile) return;

    if (stats.gamesCompleted) {
      profile.games_completed = (profile.games_completed ?? 0) + stats.gamesCompleted;
    }
    if (stats.totalScore) {
      profile.total_score = (profile.total_score ?? 0) + stats.totalScore;
    }
    if (stats.totalPlayTimeMinutes) {
      profile.total_play_time_minutes = (profile.total_play_time_minutes ?? 0) + stats.totalPlayTimeMinutes;
    }

    await profile.save();
  }
}

