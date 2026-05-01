/**
 * DI Tokens — Backend
 */

export const TOKENS = {
  // Repositories
  UserRepo: Symbol.for('IUserRepository'),
  ProfileRepo: Symbol.for('IProfileRepository'),
  SessionRepo: Symbol.for('ISessionRepository'),
  QuestionHistoryRepo: Symbol.for('IQuestionHistoryRepository'),
  AssignmentRepo: Symbol.for('IAssignmentRepository'),
  SubmissionRepo: Symbol.for('IAssignmentSubmissionRepository'),
  TeacherStudentRepo: Symbol.for('ITeacherStudentRepository'),
  AnalyticsEventRepo: Symbol.for('IAnalyticsEventRepository'),

  // Repositories — band progression
  BandProgressStore: Symbol.for('IBandProgressStore'),

  // Application services (Phase 5 — will grow)
  ProfileService: Symbol.for('ProfileService'),
  SessionService: Symbol.for('SessionService'),
  AssignmentService: Symbol.for('AssignmentService'),
  AnalyticsService: Symbol.for('AnalyticsService'),
  EQDashboardService: Symbol.for('EQDashboardService'),

  // Infrastructure
  EventBus: Symbol.for('DomainEventBus'),
  EventBusPort: Symbol.for('IEventBusPort'),
  TenantConfigService: Symbol.for('TenantConfigService'),
} as const;
