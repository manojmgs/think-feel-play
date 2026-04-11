/**
 * Session Service — Application Layer
 *
 * Use-case orchestrator for Game Sessions.
 * All business logic from routes/sessions.ts is extracted here.
 *
 * Depends on repository interfaces (SOLID-D), NOT Sequelize models.
 * Published domain events for cross-boundary side effects.
 *
 * Phase 5, Step 5.3
 */

import type { ISessionRepository, SessionEntity, CreateSessionDTO, UpdateSessionDTO, SessionQuery } from '@pequemente/shared/repositories/ISessionRepository';
import type { IQuestionHistoryRepository, CreateQuestionHistoryDTO, QuestionHistoryEntity } from '@pequemente/shared/repositories/IQuestionHistoryRepository';
import type { IProfileRepository } from '@pequemente/shared/repositories/IProfileRepository';
import type { IUserRepository } from '@pequemente/shared/repositories/IUserRepository';
import type { DomainEventBus } from '../../domain/events/DomainEventBus';

import { NotFoundError, AuthorizationError, ValidationError } from '../../domain/errors/DomainError';
import { sessionCompleted, questionAttemptRecorded } from '../../domain/events/SessionEvents';

// ── DTOs for the API boundary ──

export interface ListSessionsQuery {
  profileId?: number;
  gameType?: string;
  limit?: number;
  offset?: number;
}

export interface CreateSessionInput {
  profileId: number;
  gameType: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
}

export interface UpdateSessionInput {
  score?: number;
  correctAnswers?: number;
  totalQuestions?: number;
  timeSpentSeconds?: number;
  skills?: Record<string, number> | null;
  isCompleted?: boolean;
}

export interface QuestionAttemptInput {
  questionId: string;
  isCorrect: boolean;
  attempts?: number;
  timeSpentSeconds?: number;
}

export class SessionService {
  constructor(
    private readonly sessions: ISessionRepository,
    private readonly questionHistory: IQuestionHistoryRepository,
    private readonly profiles: IProfileRepository,
    private readonly users: IUserRepository,
    private readonly events: DomainEventBus,
  ) {}

  /**
   * List sessions for all profiles owned by a user.
   */
  async listSessions(firebaseUid: string, query: ListSessionsQuery = {}): Promise<SessionEntity[]> {
    const user = await this.users.findByUid(firebaseUid);
    if (!user) throw new NotFoundError('User');

    const profiles = await this.profiles.findByUserId(user.id);
    const profileIds = profiles.map((p) => p.id);

    if (profileIds.length === 0) return [];

    // If specific profile requested, validate ownership
    if (query.profileId) {
      if (!profileIds.includes(query.profileId)) {
        throw new AuthorizationError('Not authorized to view this profile\'s sessions');
      }
      return this.sessions.findByProfile(query.profileId, {
        gameType: query.gameType,
        limit: query.limit,
        offset: query.offset,
      });
    }

    return this.sessions.findByProfileIds(profileIds, {
      gameType: query.gameType,
      limit: query.limit,
      offset: query.offset,
    });
  }

  /**
   * Create a new game session. Validates profile ownership.
   */
  async createSession(firebaseUid: string, input: CreateSessionInput): Promise<SessionEntity> {
    if (!input.profileId || !input.gameType || !input.difficulty) {
      throw new ValidationError('profileId, gameType, and difficulty are required');
    }

    const user = await this.users.findByUid(firebaseUid);
    if (!user) throw new NotFoundError('User');

    // Verify profile belongs to user
    const profiles = await this.profiles.findByUserId(user.id);
    const ownsProfile = profiles.some((p) => p.id === input.profileId);
    if (!ownsProfile) throw new NotFoundError('Profile');

    return this.sessions.create({
      profileId: input.profileId,
      gameType: input.gameType,
      difficulty: input.difficulty,
    });
  }

  /**
   * Update/complete a session. On completion, updates profile stats.
   */
  async updateSession(firebaseUid: string, sessionId: number, input: UpdateSessionInput): Promise<SessionEntity> {
    const existing = await this.sessions.findById(sessionId);
    if (!existing) throw new NotFoundError('Session', sessionId);

    // Verify ownership
    await this.verifySessionOwnership(firebaseUid, existing.profileId);

    const updateData: UpdateSessionDTO = {
      score: input.score,
      correctAnswers: input.correctAnswers,
      totalQuestions: input.totalQuestions,
      timeSpentSeconds: input.timeSpentSeconds,
      skills: input.skills,
      isCompleted: input.isCompleted,
      completedAt: input.isCompleted ? new Date() : undefined,
    };

    const updated = await this.sessions.update(sessionId, updateData);

    // On session completion: update profile stats + publish event
    if (input.isCompleted) {
      await this.updateProfileStats(existing.profileId, input.score ?? 0, input.timeSpentSeconds ?? 0);

      await this.events.publish(
        sessionCompleted({
          sessionId: updated.id,
          profileId: updated.profileId,
          moduleId: updated.gameType,
          score: updated.score,
          totalQuestions: updated.totalQuestions,
          correctAnswers: updated.correctAnswers,
          durationMs: updated.timeSpentSeconds * 1000,
        }),
      );
    }

    return updated;
  }

  /**
   * Record question attempts for a session.
   */
  async recordQuestionAttempts(
    firebaseUid: string,
    sessionId: number,
    questions: QuestionAttemptInput[],
  ): Promise<{ recorded: number }> {
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new ValidationError('questions must be a non-empty array');
    }

    const session = await this.sessions.findById(sessionId);
    if (!session) throw new NotFoundError('Session', sessionId);

    // Get profile for age_group
    const profile = await this.profiles.findById(session.profileId);
    if (!profile) throw new NotFoundError('Profile', session.profileId);

    const records: CreateQuestionHistoryDTO[] = questions.map((q) => ({
      profileId: session.profileId,
      questionId: q.questionId,
      gameMode: session.gameType,
      difficulty: session.difficulty,
      ageGroup: profile.ageGroup,
      isCorrect: q.isCorrect,
      attempts: q.attempts ?? 1,
      timeSpentSeconds: q.timeSpentSeconds ?? 0,
    }));

    const created = await this.questionHistory.createBatch(records);

    await this.events.publish(
      questionAttemptRecorded({
        sessionId: session.id,
        profileId: session.profileId,
        questionCount: created.length,
      }),
    );

    return { recorded: created.length };
  }

  /**
   * Get a single session by ID.
   */
  async getSessionById(sessionId: number): Promise<SessionEntity> {
    const session = await this.sessions.findById(sessionId);
    if (!session) throw new NotFoundError('Session', sessionId);
    return session;
  }

  // ── Private helpers ──

  private async verifySessionOwnership(firebaseUid: string, profileId: number): Promise<void> {
    const user = await this.users.findByUid(firebaseUid);
    if (!user) throw new NotFoundError('User');

    const profiles = await this.profiles.findByUserId(user.id);
    const ownsProfile = profiles.some((p) => p.id === profileId);
    if (!ownsProfile) throw new AuthorizationError('Not authorized to update this session');
  }

  /**
   * Update profile aggregate stats on session completion.
   * TODO: Move to domain event subscriber for full aggregate decoupling.
   */
  private async updateProfileStats(profileId: number, score: number, timeSpentSeconds: number): Promise<void> {
    await this.profiles.incrementStats(profileId, {
      gamesCompleted: 1,
      totalScore: score,
      totalPlayTimeMinutes: Math.round(timeSpentSeconds / 60),
    });
  }
}


