// packages/shared/src/repositories/ISessionRepository.ts
// Repository pattern — Game Session aggregate (aligned with GameSession model)

export interface CreateSessionDTO {
  readonly profileId: number;
  readonly gameType: string;
  readonly difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  readonly score?: number;
  readonly totalQuestions?: number;
  readonly correctAnswers?: number;
  readonly timeSpentSeconds?: number;
  readonly skills?: Record<string, number> | null;
  readonly isCompleted?: boolean;
  readonly completedAt?: Date | null;
}

export interface UpdateSessionDTO {
  readonly score?: number;
  readonly totalQuestions?: number;
  readonly correctAnswers?: number;
  readonly timeSpentSeconds?: number;
  readonly skills?: Record<string, number> | null;
  readonly isCompleted?: boolean;
  readonly completedAt?: Date | null;
  readonly difficulty?: 'easy' | 'medium' | 'hard' | 'expert';
}

export interface SessionEntity {
  readonly id: number;
  readonly profileId: number;
  readonly gameType: string;
  readonly difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  readonly score: number;
  readonly totalQuestions: number;
  readonly correctAnswers: number;
  readonly timeSpentSeconds: number;
  readonly skills: Record<string, number> | null;
  readonly startedAt: Date;
  readonly completedAt: Date | null;
  readonly isCompleted: boolean;
}

export interface SessionQuery {
  readonly profileId?: number;
  readonly gameType?: string;
  readonly since?: Date;
  readonly limit?: number;
  readonly offset?: number;
}

export interface ISessionRepository {
  findById(id: number): Promise<SessionEntity | null>;
  findByProfile(profileId: number, query?: Omit<SessionQuery, 'profileId'>): Promise<SessionEntity[]>;
  findByProfileIds(profileIds: number[], query?: Omit<SessionQuery, 'profileId'>): Promise<SessionEntity[]>;
  create(data: CreateSessionDTO): Promise<SessionEntity>;
  update(id: number, data: UpdateSessionDTO): Promise<SessionEntity>;
  countByProfile(profileId: number): Promise<number>;
}
