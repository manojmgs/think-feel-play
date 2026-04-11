// packages/shared/src/repositories/IProfileRepository.ts
// Repository pattern — Profile aggregate root

export interface CreateProfileDTO {
  readonly userId: number;
  readonly name: string;
  readonly age: number;
  readonly ageGroup: string;
  readonly avatar?: string;
  readonly pin?: string;
}

export interface UpdateProfileDTO {
  readonly name?: string;
  readonly age?: number;
  readonly ageGroup?: string;
  readonly avatar?: string;
  readonly pin?: string;
  readonly isActive?: boolean;
}

export interface ProfileEntity {
  readonly id: number;
  readonly userId: number;
  readonly name: string;
  readonly age: number;
  readonly ageGroup: string;
  readonly avatar: string | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ProfileStatsIncrement {
  readonly gamesCompleted?: number;
  readonly totalScore?: number;
  readonly totalPlayTimeMinutes?: number;
}

export interface IProfileRepository {
  findByUserId(userId: number): Promise<ProfileEntity[]>;
  findById(id: number): Promise<ProfileEntity | null>;
  create(data: CreateProfileDTO): Promise<ProfileEntity>;
  update(id: number, data: UpdateProfileDTO): Promise<ProfileEntity>;
  delete(id: number): Promise<void>;
  countByUserId(userId: number): Promise<number>;
  incrementStats(id: number, stats: ProfileStatsIncrement): Promise<void>;
}

