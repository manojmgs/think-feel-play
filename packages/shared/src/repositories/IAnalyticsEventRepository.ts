// packages/shared/src/repositories/IAnalyticsEventRepository.ts
// Repository pattern — Analytics bounded context

export interface CreateAnalyticsEventDTO {
  readonly userId?: number;
  readonly profileId?: number;
  readonly eventType: string;
  readonly eventCategory?: string;
  readonly details?: Record<string, unknown>;
  readonly deviceType?: string;
  readonly browser?: string;
  readonly os?: string;
  readonly ipAddress?: string;
}

export interface AnalyticsEventEntity {
  readonly id: number;
  readonly userId: number | null;
  readonly profileId: number | null;
  readonly eventType: string;
  readonly eventCategory: string | null;
  readonly details: Record<string, unknown> | null;
  readonly deviceType: string | null;
  readonly browser: string | null;
  readonly os: string | null;
  readonly ipAddress: string | null;
  readonly createdAt: Date;
}

export interface EventCountRow {
  readonly eventType: string;
  readonly count: number;
}

export interface IAnalyticsEventRepository {
  create(data: CreateAnalyticsEventDTO): Promise<AnalyticsEventEntity>;
  countByUserGroupedByType(userId: number, since: Date): Promise<EventCountRow[]>;
}

