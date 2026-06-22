// packages/shared/src/repositories/IAssignmentRepository.ts
// Repository pattern — Assignment aggregate

export type AssignmentTargetType = 'profile' | 'age_group' | 'all';
export type AssignmentStatus = 'draft' | 'active' | 'completed' | 'archived';

export interface CreateAssignmentDTO {
  readonly teacherUserId: number;
  readonly title: string;
  readonly description?: string;
  readonly targetType?: AssignmentTargetType;
  readonly targetProfiles?: number[];
  readonly targetAgeGroup?: string;
  readonly gameType: string;
  readonly difficulty: string;
  readonly questionIds?: string[];
  readonly minQuestions?: number;
  readonly dueDate?: Date;
}

export interface UpdateAssignmentDTO {
  readonly title?: string;
  readonly description?: string;
  readonly dueDate?: Date;
  readonly status?: AssignmentStatus;
}

export interface AssignmentEntity {
  readonly id: number;
  readonly teacherUserId: number;
  readonly title: string;
  readonly description: string | null;
  readonly targetType: AssignmentTargetType;
  readonly targetProfiles: number[] | null;
  readonly targetAgeGroup: string | null;
  readonly gameType: string;
  readonly difficulty: string;
  readonly questionIds: string[] | null;
  readonly minQuestions: number;
  readonly assignedAt: Date;
  readonly dueDate: Date | null;
  readonly status: AssignmentStatus;
}

export interface AssignmentWithSubmissions extends AssignmentEntity {
  readonly submissions: readonly SubmissionSummary[];
}

export interface SubmissionSummary {
  readonly id: number;
  readonly profileId: number;
  readonly profileName: string;
  readonly profileAvatar: string | null;
  readonly status: string;
  readonly score: number;
  readonly submittedAt: Date | null;
}

export interface IAssignmentRepository {
  findById(id: number): Promise<AssignmentEntity | null>;
  findByTeacher(teacherUserId: number): Promise<AssignmentEntity[]>;
  findByTeacherWithSubmissions(teacherUserId: number): Promise<AssignmentWithSubmissions[]>;
  create(data: CreateAssignmentDTO): Promise<AssignmentEntity>;
  update(id: number, data: UpdateAssignmentDTO): Promise<AssignmentEntity>;
}

