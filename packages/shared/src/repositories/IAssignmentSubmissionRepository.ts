// packages/shared/src/repositories/IAssignmentSubmissionRepository.ts
// Repository pattern — Assignment Submission aggregate

export type SubmissionStatus = 'pending' | 'in_progress' | 'submitted' | 'graded';

export interface CreateSubmissionDTO {
  readonly assignmentId: number;
  readonly profileId: number;
}

export interface UpdateSubmissionDTO {
  readonly sessionId?: number;
  readonly score?: number;
  readonly feedback?: string;
  readonly status?: SubmissionStatus;
  readonly submittedAt?: Date;
  readonly gradedAt?: Date;
}

export interface SubmissionEntity {
  readonly id: number;
  readonly assignmentId: number;
  readonly profileId: number;
  readonly sessionId: number | null;
  readonly status: SubmissionStatus;
  readonly score: number;
  readonly feedback: string | null;
  readonly startedAt: Date | null;
  readonly submittedAt: Date | null;
  readonly gradedAt: Date | null;
}

export interface SubmissionWithAssignment extends SubmissionEntity {
  readonly assignment: {
    readonly id: number;
    readonly title: string;
    readonly gameType: string;
    readonly difficulty: string;
    readonly dueDate: Date | null;
    readonly teacherName: string | null;
  };
  readonly profileName: string;
  readonly profileAvatar: string | null;
}

export interface IAssignmentSubmissionRepository {
  findByAssignmentAndProfile(assignmentId: number, profileId: number): Promise<SubmissionEntity | null>;
  findByProfileIds(profileIds: number[]): Promise<SubmissionWithAssignment[]>;
  create(data: CreateSubmissionDTO): Promise<SubmissionEntity>;
  createBatch(records: CreateSubmissionDTO[]): Promise<SubmissionEntity[]>;
  update(id: number, data: UpdateSubmissionDTO): Promise<SubmissionEntity>;
}

