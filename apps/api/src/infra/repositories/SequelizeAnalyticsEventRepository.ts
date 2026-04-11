/**
 * Adapter: Sequelize Analytics Event Repository
 *
 * Phase 5, Step 5.2 — Analytics bounded context.
 */

import type {
  IAnalyticsEventRepository,
  AnalyticsEventEntity,
  CreateAnalyticsEventDTO,
  EventCountRow,
} from '@pequemente/shared/repositories/IAnalyticsEventRepository';

import AnalyticsEvent from '../../models/AnalyticsEvent';
import { Op } from 'sequelize';
import { sequelize } from '../../config/database';

function toEntity(model: AnalyticsEvent): AnalyticsEventEntity {
  return {
    id: model.id,
    userId: model.user_id ?? null,
    profileId: model.profile_id ?? null,
    eventType: model.event_type,
    eventCategory: model.event_category ?? null,
    details: model.details ?? null,
    deviceType: model.device_type ?? null,
    browser: model.browser ?? null,
    os: model.os ?? null,
    ipAddress: model.ip_address ?? null,
    createdAt: model.created_at,
  };
}

export class SequelizeAnalyticsEventRepository implements IAnalyticsEventRepository {
  async create(data: CreateAnalyticsEventDTO): Promise<AnalyticsEventEntity> {
    const event = await AnalyticsEvent.create({
      user_id: data.userId,
      profile_id: data.profileId,
      event_type: data.eventType,
      event_category: data.eventCategory,
      details: data.details,
      device_type: data.deviceType,
      browser: data.browser,
      os: data.os,
      ip_address: data.ipAddress,
    });
    return toEntity(event);
  }

  async countByUserGroupedByType(userId: number, since: Date): Promise<EventCountRow[]> {
    const rows = await AnalyticsEvent.findAll({
      where: {
        user_id: userId,
        created_at: { [Op.gte]: since },
      },
      attributes: [
        'event_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['event_type'],
      raw: true,
    });

    return (rows as unknown as Record<string, unknown>[]).map((r) => ({
      eventType: String(r.event_type ?? ''),
      count: Number(r.count ?? 0),
    }));
  }
}

