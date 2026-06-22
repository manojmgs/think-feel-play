// packages/shared/src/repositories/ITeacherStudentRepository.ts
// Repository pattern — Teacher-Student relationship

export interface TeacherStudentEntity {
  readonly id: number;
  readonly teacherUserId: number;
  readonly studentProfileId: number;
  readonly status: 'pending' | 'active' | 'rejected' | 'removed';
  readonly invitedVia: 'email' | 'phone' | 'code';
  readonly invitationCode: string | null;
  readonly invitedAt: Date;
  readonly acceptedAt: Date | null;
}

export interface ITeacherStudentRepository {
  findActiveStudentsByTeacher(teacherUserId: number): Promise<TeacherStudentEntity[]>;
  findActiveStudentsByTeacherAndAgeGroup(teacherUserId: number, ageGroup: string): Promise<number[]>;
}

