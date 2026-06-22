// packages/shared/src/repositories/IUserRepository.ts
// Repository pattern (GoF) — SOLID-D: domain depends on abstraction, not Sequelize

export interface CreateUserDTO {
  readonly firebaseUid: string;
  readonly email?: string;
  readonly displayName?: string;
  readonly role?: string;
  readonly userType?: string;
  readonly country?: string;
  readonly countryCode?: string;
}

export interface UpdateUserDTO {
  readonly email?: string;
  readonly displayName?: string;
  readonly role?: string;
  readonly userType?: string;
  readonly subscriptionStatus?: string;
  readonly ftueCompleted?: boolean;
}

export interface UserEntity {
  readonly id: number;
  readonly firebaseUid: string;
  readonly email: string | null;
  readonly displayName: string | null;
  readonly role: string;
  readonly userType: string;
  readonly subscriptionStatus: string;
  readonly ftueCompleted: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface IUserRepository {
  findByUid(firebaseUid: string): Promise<UserEntity | null>;
  findById(id: number): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  create(data: CreateUserDTO): Promise<UserEntity>;
  update(id: number, data: UpdateUserDTO): Promise<UserEntity>;
  delete(id: number): Promise<void>;
}

