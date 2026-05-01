/**
 * Composition Root — Backend API
 *
 * Wires all repository implementations and application services.
 * Called once at server startup, before route registration.
 *
 * Phase 3/5: DI Container — no external library.
 */

import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from './tokens';

// Repository adapters
import { SequelizeUserRepository } from './infra/repositories/SequelizeUserRepository';
import { SequelizeProfileRepository } from './infra/repositories/SequelizeProfileRepository';
import { SequelizeSessionRepository } from './infra/repositories/SequelizeSessionRepository';
import { SequelizeQuestionHistoryRepository } from './infra/repositories/SequelizeQuestionHistoryRepository';
import { SequelizeAssignmentRepository } from './infra/repositories/SequelizeAssignmentRepository';
import { SequelizeAssignmentSubmissionRepository } from './infra/repositories/SequelizeAssignmentSubmissionRepository';
import { SequelizeTeacherStudentRepository } from './infra/repositories/SequelizeTeacherStudentRepository';
import { SequelizeAnalyticsEventRepository } from './infra/repositories/SequelizeAnalyticsEventRepository';
import { SequelizeBandProgressStore } from './infra/repositories/SequelizeBandProgressStore';

// Domain
import { DomainEventBus } from './domain/events/DomainEventBus';

// Adapters
import { DomainEventBusAdapter } from './infra/adapters/DomainEventBusAdapter';

// Tenant
import { TenantConfigService } from '@pequemente/shared/tenant/TenantConfigService';
import { DEFAULT_FEATURE_FLAGS } from '@pequemente/config';

// Application services
import { SessionService } from './application/services/SessionService';
import { AssignmentService } from './application/services/AssignmentService';
import { AnalyticsService } from './application/services/AnalyticsService';
import { EQDashboardService } from './application/services/EQDashboardService';

import type { IUserRepository } from '@pequemente/shared/repositories/IUserRepository';
import type { IProfileRepository } from '@pequemente/shared/repositories/IProfileRepository';
import type { ISessionRepository } from '@pequemente/shared/repositories/ISessionRepository';
import type { IQuestionHistoryRepository } from '@pequemente/shared/repositories/IQuestionHistoryRepository';
import type { IAssignmentRepository } from '@pequemente/shared/repositories/IAssignmentRepository';
import type { IAssignmentSubmissionRepository } from '@pequemente/shared/repositories/IAssignmentSubmissionRepository';
import type { ITeacherStudentRepository } from '@pequemente/shared/repositories/ITeacherStudentRepository';
import type { IAnalyticsEventRepository } from '@pequemente/shared/repositories/IAnalyticsEventRepository';
import type { IBandProgressStore } from '@pequemente/shared/ports/IBandProgressStore';

/**
 * Bootstrap the backend DI container.
 * Call this once before registering routes.
 */
export function bootstrap(): void {
  // ── Domain Event Bus ──
  ServiceContainer.singleton(TOKENS.EventBus, () => new DomainEventBus());

  // ── IEventBusPort adapter (bridges DomainEventBus → IEventBusPort for AnalyticsSubscriber) ──
  ServiceContainer.singleton(TOKENS.EventBusPort, () =>
    new DomainEventBusAdapter(ServiceContainer.resolve<DomainEventBus>(TOKENS.EventBus)),
  );

  // ── Tenant Config Service (merges system → plan → tenant feature flags) ──
  ServiceContainer.singleton(TOKENS.TenantConfigService, () =>
    new TenantConfigService({ defaultFeatureFlags: DEFAULT_FEATURE_FLAGS }),
  );

  // ── Repositories ──
  ServiceContainer.singleton(TOKENS.UserRepo, (): IUserRepository => new SequelizeUserRepository());
  ServiceContainer.singleton(TOKENS.ProfileRepo, (): IProfileRepository => new SequelizeProfileRepository());
  ServiceContainer.singleton(TOKENS.SessionRepo, (): ISessionRepository => new SequelizeSessionRepository());
  ServiceContainer.singleton(TOKENS.QuestionHistoryRepo, (): IQuestionHistoryRepository => new SequelizeQuestionHistoryRepository());
  ServiceContainer.singleton(TOKENS.AssignmentRepo, (): IAssignmentRepository => new SequelizeAssignmentRepository());
  ServiceContainer.singleton(TOKENS.SubmissionRepo, (): IAssignmentSubmissionRepository => new SequelizeAssignmentSubmissionRepository());
  ServiceContainer.singleton(TOKENS.TeacherStudentRepo, (): ITeacherStudentRepository => new SequelizeTeacherStudentRepository());
  ServiceContainer.singleton(TOKENS.AnalyticsEventRepo, (): IAnalyticsEventRepository => new SequelizeAnalyticsEventRepository());
  ServiceContainer.singleton(TOKENS.BandProgressStore, (): IBandProgressStore => new SequelizeBandProgressStore());

  // ── Application Services ──
  ServiceContainer.singleton(TOKENS.SessionService, () =>
    new SessionService(
      ServiceContainer.resolve<ISessionRepository>(TOKENS.SessionRepo),
      ServiceContainer.resolve<IQuestionHistoryRepository>(TOKENS.QuestionHistoryRepo),
      ServiceContainer.resolve<IProfileRepository>(TOKENS.ProfileRepo),
      ServiceContainer.resolve<IUserRepository>(TOKENS.UserRepo),
      ServiceContainer.resolve<DomainEventBus>(TOKENS.EventBus),
    ),
  );

  ServiceContainer.singleton(TOKENS.AssignmentService, () =>
    new AssignmentService(
      ServiceContainer.resolve<IAssignmentRepository>(TOKENS.AssignmentRepo),
      ServiceContainer.resolve<IAssignmentSubmissionRepository>(TOKENS.SubmissionRepo),
      ServiceContainer.resolve<ITeacherStudentRepository>(TOKENS.TeacherStudentRepo),
      ServiceContainer.resolve<IProfileRepository>(TOKENS.ProfileRepo),
      ServiceContainer.resolve<IUserRepository>(TOKENS.UserRepo),
      ServiceContainer.resolve<DomainEventBus>(TOKENS.EventBus),
    ),
  );

  ServiceContainer.singleton(TOKENS.AnalyticsService, () =>
    new AnalyticsService(
      ServiceContainer.resolve<IAnalyticsEventRepository>(TOKENS.AnalyticsEventRepo),
      ServiceContainer.resolve<ISessionRepository>(TOKENS.SessionRepo),
      ServiceContainer.resolve<IProfileRepository>(TOKENS.ProfileRepo),
      ServiceContainer.resolve<IUserRepository>(TOKENS.UserRepo),
    ),
  );

  ServiceContainer.singleton(TOKENS.EQDashboardService, () =>
    new EQDashboardService(
      ServiceContainer.resolve<IBandProgressStore>(TOKENS.BandProgressStore),
    ),
  );
}
