/**
 * Assignment Service — Application Layer
 *
 * Use-case orchestrator for Assignments & Submissions.
 * Extracted from routes/assignments.ts (~230 lines).
 *
 * Phase 5, Step 5.3
 */

import type { IAssignmentRepository, AssignmentEntity, AssignmentWithSubmissions } from '@pequemente/shared/repositories/IAssignmentRepository';
import type { IAssignmentSubmissionRepository, SubmissionEntity, SubmissionWithAssignment } from '@pequemente/shared/repositories/IAssignmentSubmissionRepository';
import type { ITeacherStudentRepository } from '@pequemente/shared/repositories/ITeacherStudentRepository';
import type { IProfileRepository } from '@pequemente/shared/repositories/IProfileRepository';
import type { IUserRepository, UserEntity } from '@pequemente/shared/repositories/IUserRepository';
import type { DomainEventBus } from '../../domain/events/DomainEventBus';

import { NotFoundError, ValidationError } from '../../domain/errors/DomainError';
import { assignmentCreated, assignmentSubmitted, assignmentGraded } from '../../domain/events/AssignmentEvents';

// ── Input DTOs ──

export interface CreateAssignmentInput {
  title: string;
  description?: string;
  targetType?: 'profile' | 'age_group' | 'all';
  targetProfiles?: number[];
  targetAgeGroup?: string;
  gameType: string;
  difficulty: string;
  questionIds?: string[];
  minQuestions?: number;
  dueDate?: string; // ISO string from client
}

export interface UpdateAssignmentInput {
  title?: string;
  description?: string;
  dueDate?: string;
  status?: 'draft' | 'active' | 'completed' | 'archived';
}

export interface SubmitAssignmentInput {
  profileId: number;
  sessionId?: number;
  score?: number;
}

export interface GradeSubmissionInput {
  profileId: number;
  score: number;
  feedback?: string;
}

export class AssignmentService {
  constructor(
    private readonly assignments: IAssignmentRepository,
    private readonly submissions: IAssignmentSubmissionRepository,
    private readonly teacherStudents: ITeacherStudentRepository,
    private readonly profiles: IProfileRepository,
    private readonly users: IUserRepository,
    private readonly events: DomainEventBus,
  ) {}

  /**
   * List assignments — teacher sees created, parent sees child submissions.
   */
  async listAssignments(firebaseUid: string): Promise<AssignmentWithSubmissions[] | SubmissionWithAssignment[]> {
    const user = await this.resolveUser(firebaseUid);

    if (user.role === 'teacher') {
      return this.assignments.findByTeacherWithSubmissions(user.id);
    }

    // Parent: get assignments for their kids via submissions
    const profiles = await this.profiles.findByUserId(user.id);
    const profileIds = profiles.map((p) => p.id);
    return this.submissions.findByProfileIds(profileIds);
  }

  /**
   * Create assignment (teacher only). Auto-creates submissions for targets.
   */
  async createAssignment(firebaseUid: string, input: CreateAssignmentInput): Promise<AssignmentEntity> {
    if (!input.title || !input.gameType || !input.difficulty) {
      throw new ValidationError('title, gameType, and difficulty are required');
    }

    const user = await this.resolveUser(firebaseUid);

    const assignment = await this.assignments.create({
      teacherUserId: user.id,
      title: input.title,
      description: input.description,
      targetType: input.targetType ?? 'profile',
      targetProfiles: input.targetProfiles,
      targetAgeGroup: input.targetAgeGroup,
      gameType: input.gameType,
      difficulty: input.difficulty,
      questionIds: input.questionIds,
      minQuestions: input.minQuestions ?? 5,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
    });

    // Create submissions for target profiles
    const targetProfileIds = await this.resolveTargetProfiles(
      user.id,
      input.targetType ?? 'profile',
      input.targetProfiles,
      input.targetAgeGroup,
    );

    if (targetProfileIds.length > 0) {
      await this.submissions.createBatch(
        targetProfileIds.map((profileId) => ({
          assignmentId: assignment.id,
          profileId,
        })),
      );
    }

    await this.events.publish(
      assignmentCreated({
        assignmentId: assignment.id,
        teacherUserId: user.id,
        gameType: input.gameType,
        targetProfileIds,
      }),
    );

    return assignment;
  }

  /**
   * Update assignment (teacher only, must own it).
   */
  async updateAssignment(firebaseUid: string, assignmentId: number, input: UpdateAssignmentInput): Promise<AssignmentEntity> {
    const user = await this.resolveUser(firebaseUid);
    const existing = await this.assignments.findById(assignmentId);

    if (!existing || existing.teacherUserId !== user.id) {
      throw new NotFoundError('Assignment', assignmentId);
    }

    return this.assignments.update(assignmentId, {
      title: input.title,
      description: input.description,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      status: input.status,
    });
  }

  /**
   * Submit assignment (kid/parent).
   */
  async submitAssignment(assignmentId: number, input: SubmitAssignmentInput): Promise<SubmissionEntity> {
    if (!input.profileId) {
      throw new ValidationError('profileId is required');
    }

    const submission = await this.submissions.findByAssignmentAndProfile(assignmentId, input.profileId);
    if (!submission) {
      throw new NotFoundError('Assignment submission');
    }

    const updated = await this.submissions.update(submission.id, {
      sessionId: input.sessionId,
      score: input.score ?? 0,
      status: 'submitted',
      submittedAt: new Date(),
    });

    await this.events.publish(
      assignmentSubmitted({
        assignmentId,
        profileId: input.profileId,
        score: input.score ?? 0,
      }),
    );

    return updated;
  }

  /**
   * Grade a submission (teacher only).
   */
  async gradeSubmission(firebaseUid: string, assignmentId: number, input: GradeSubmissionInput): Promise<SubmissionEntity> {
    if (!input.profileId || input.score === undefined) {
      throw new ValidationError('profileId and score are required');
    }

    const submission = await this.submissions.findByAssignmentAndProfile(assignmentId, input.profileId);
    if (!submission) {
      throw new NotFoundError('Assignment submission');
    }

    const updated = await this.submissions.update(submission.id, {
      score: input.score,
      feedback: input.feedback,
      status: 'graded',
      gradedAt: new Date(),
    });

    await this.events.publish(
      assignmentGraded({
        assignmentId,
        profileId: input.profileId,
        score: input.score,
      }),
    );

    return updated;
  }

  /**
   * Archive assignment (soft delete, teacher only).
   */
  async archiveAssignment(firebaseUid: string, assignmentId: number): Promise<void> {
    const user = await this.resolveUser(firebaseUid);
    const existing = await this.assignments.findById(assignmentId);

    if (!existing || existing.teacherUserId !== user.id) {
      throw new NotFoundError('Assignment', assignmentId);
    }

    await this.assignments.update(assignmentId, { status: 'archived' });
  }

  // ── Private helpers ──

  private async resolveUser(firebaseUid: string): Promise<UserEntity> {
    const user = await this.users.findByUid(firebaseUid);
    if (!user) throw new NotFoundError('User');
    return user;
  }

  private async resolveTargetProfiles(
    teacherUserId: number,
    targetType: string,
    targetProfiles?: number[],
    targetAgeGroup?: string,
  ): Promise<number[]> {
    if (targetType === 'age_group' && targetAgeGroup) {
      return this.teacherStudents.findActiveStudentsByTeacherAndAgeGroup(teacherUserId, targetAgeGroup);
    }

    if (targetProfiles && Array.isArray(targetProfiles)) {
      return targetProfiles;
    }

    return [];
  }
}

