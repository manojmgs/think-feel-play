// packages/shared/src/repositories/index.ts
// Barrel export — all repository interfaces

export type {
  IUserRepository,
  UserEntity,
  CreateUserDTO,
  UpdateUserDTO,
} from './IUserRepository';

export type {
  IProfileRepository,
  ProfileEntity,
  CreateProfileDTO,
  UpdateProfileDTO,
  ProfileStatsIncrement,
} from './IProfileRepository';

export type {
  ISessionRepository,
  SessionEntity,
  CreateSessionDTO,
  UpdateSessionDTO,
  SessionQuery,
} from './ISessionRepository';

export type {
  IQuestionHistoryRepository,
  QuestionHistoryEntity,
  CreateQuestionHistoryDTO,
  QuestionHistoryQuery,
} from './IQuestionHistoryRepository';

export type {
  IAssignmentRepository,
  AssignmentEntity,
  AssignmentWithSubmissions,
  CreateAssignmentDTO,
  UpdateAssignmentDTO,
  AssignmentTargetType,
  AssignmentStatus,
} from './IAssignmentRepository';

export type {
  IAssignmentSubmissionRepository,
  SubmissionEntity,
  SubmissionWithAssignment,
  CreateSubmissionDTO,
  UpdateSubmissionDTO,
  SubmissionStatus,
} from './IAssignmentSubmissionRepository';

export type {
  ITeacherStudentRepository,
  TeacherStudentEntity,
} from './ITeacherStudentRepository';

export type {
  IAnalyticsEventRepository,
  AnalyticsEventEntity,
  CreateAnalyticsEventDTO,
  EventCountRow,
} from './IAnalyticsEventRepository';
