/**
 * Adapter: Sequelize User Repository
 *
 * Implements IUserRepository wrapping the Sequelize User model.
 * SOLID-D: route handlers depend on IUserRepository, not Sequelize.
 *
 * Phase 5, Step 5.2 — Identity bounded context.
 */

import type {
  IUserRepository,
  UserEntity,
  CreateUserDTO,
  UpdateUserDTO,
} from '@pequemente/shared/repositories/IUserRepository';

import User from '../../models/User';

function toEntity(model: User): UserEntity {
  return {
    id: model.id,
    firebaseUid: model.firebase_uid ?? '',
    email: model.email ?? null,
    displayName: model.display_name ?? null,
    role: model.role ?? 'parent',
    userType: model.role ?? 'parent',
    subscriptionStatus: 'active',
    ftueCompleted: false,
    createdAt: model.created_at ?? new Date(),
    updatedAt: model.updated_at ?? new Date(),
  };
}

export class SequelizeUserRepository implements IUserRepository {
  async findByUid(firebaseUid: string): Promise<UserEntity | null> {
    const user = await User.findOne({ where: { firebase_uid: firebaseUid } });
    return user ? toEntity(user) : null;
  }

  async findById(id: number): Promise<UserEntity | null> {
    const user = await User.findByPk(id);
    return user ? toEntity(user) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await User.findOne({ where: { email } });
    return user ? toEntity(user) : null;
  }

  async create(data: CreateUserDTO): Promise<UserEntity> {
    const user = await User.create({
      firebase_uid: data.firebaseUid,
      email: data.email ?? null,
      display_name: data.displayName ?? null,
      role: (data.role as 'parent' | 'teacher' | 'admin' | 'guest') ?? 'parent',
    });
    return toEntity(user);
  }

  async update(id: number, data: UpdateUserDTO): Promise<UserEntity> {
    const user = await User.findByPk(id);
    if (!user) throw new Error(`User ${id} not found`);

    if (data.email !== undefined) user.email = data.email;
    if (data.displayName !== undefined) user.display_name = data.displayName;
    if (data.role !== undefined) user.role = data.role as 'parent' | 'teacher' | 'admin' | 'guest';

    await user.save();
    return toEntity(user);
  }

  async delete(id: number): Promise<void> {
    const user = await User.findByPk(id);
    if (user) await user.destroy();
  }
}

