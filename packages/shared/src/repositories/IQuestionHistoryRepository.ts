// packages/shared/src/repositories/IQuestionHistoryRepository.ts
// Repository pattern — Question History (anti-repetition tracking)

export interface CreateQuestionHistoryDTO {
  readonly profileId: number;
  readonly questionId: string;
  readonly gameMode: string;
  readonly difficulty: string;
  readonly ageGroup: string;
  readonly isCorrect?: boolean;
  readonly attempts?: number;
  readonly timeSpentSeconds?: number;
}

export interface QuestionHistoryEntity {
  readonly id: number;
  readonly profileId: number;
  readonly questionId: string;
  readonly gameMode: string;
  readonly difficulty: string;
  readonly ageGroup: string;
  readonly isCorrect: boolean;
  readonly attempts: number;
  readonly timeSpentSeconds: number;
  readonly playedAt: Date;
}

export interface QuestionHistoryQuery {
  readonly gameMode?: string;
  readonly difficulty?: string;
  readonly ageGroup?: string;
  readonly since?: Date;
  readonly limit?: number;
  readonly offset?: number;
}

export interface IQuestionHistoryRepository {
  findByProfile(profileId: number, query?: QuestionHistoryQuery): Promise<QuestionHistoryEntity[]>;
  createBatch(records: CreateQuestionHistoryDTO[]): Promise<QuestionHistoryEntity[]>;
  getRecentQuestionIds(profileId: number, gameMode: string, limit?: number): Promise<string[]>;
  countByProfile(profileId: number): Promise<number>;
}

