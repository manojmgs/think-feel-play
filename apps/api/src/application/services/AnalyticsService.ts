/**
 * Analytics Service — Application Layer
 *
 * Extracted from routes/analytics.ts (~200 lines).
 * Handles event tracking, summary aggregation, and profile-level analytics.
 *
 * Phase 5, Step 5.3
 */

import type { IAnalyticsEventRepository, AnalyticsEventEntity } from '@pequemente/shared/repositories/IAnalyticsEventRepository';
import type { ISessionRepository } from '@pequemente/shared/repositories/ISessionRepository';
import type { IProfileRepository, ProfileEntity } from '@pequemente/shared/repositories/IProfileRepository';
import type { IUserRepository } from '@pequemente/shared/repositories/IUserRepository';

import { NotFoundError, ValidationError } from '../../domain/errors/DomainError';

// ── Input/Output DTOs ──

export interface TrackEventInput {
  eventType: string;
  eventCategory?: string;
  details?: Record<string, unknown>;
  profileId?: number;
  userAgent?: string;
  ipAddress?: string;
}

export interface AnalyticsSummary {
  period: string;
  profiles: { id: number; name: string }[];
  sessionStats: SessionStatRow[];
  dailyActivity: DailyActivityRow[];
  eventCounts: { eventType: string; count: number }[];
}

export interface SessionStatRow {
  profileId: number;
  gameType: string;
  totalGames: number;
  avgScore: number;
  totalTimeSeconds: number;
}

export interface DailyActivityRow {
  date: string;
  games: number;
  timeSeconds: number;
}

export interface SkillAnalytic {
  skill: string;
  average: number;
  trend: 'improving' | 'declining' | 'stable';
  dataPoints: number;
}

export interface ProfileAnalytics {
  profile: { id: number; name: string; age: number; ageGroup: string };
  period: string;
  totalSessions: number;
  totalTimeMinutes: number;
  avgScore: number;
  skillAnalytics: SkillAnalytic[];
  recentSessions: unknown[];
}

export class AnalyticsService {
  constructor(
    private readonly analyticsEvents: IAnalyticsEventRepository,
    private readonly sessions: ISessionRepository,
    private readonly profiles: IProfileRepository,
    private readonly users: IUserRepository,
  ) {}

  /**
   * Track an analytics event.
   */
  async trackEvent(firebaseUid: string | null, input: TrackEventInput): Promise<{ eventId: number }> {
    if (!input.eventType) {
      throw new ValidationError('eventType is required');
    }

    let userId: number | undefined;
    if (firebaseUid) {
      const user = await this.users.findByUid(firebaseUid);
      if (user) userId = user.id;
    }

    const { deviceType, browser, os } = this.parseUserAgent(input.userAgent ?? '');

    const event = await this.analyticsEvents.create({
      userId,
      profileId: input.profileId,
      eventType: input.eventType,
      eventCategory: input.eventCategory,
      details: input.details,
      deviceType,
      browser,
      os,
      ipAddress: input.ipAddress,
    });

    return { eventId: event.id };
  }

  /**
   * Get analytics summary for a user's profiles.
   */
  async getSummary(firebaseUid: string, days = 30): Promise<AnalyticsSummary> {
    const user = await this.users.findByUid(firebaseUid);
    if (!user) throw new NotFoundError('User');

    const profiles = await this.profiles.findByUserId(user.id);
    const profileIds = profiles.map((p) => p.id);
    const since = new Date();
    since.setDate(since.getDate() - days);

    // Get sessions for stats
    const allSessions = await this.sessions.findByProfileIds(profileIds, { since, limit: 10000 });
    const completedSessions = allSessions.filter((s) => s.isCompleted);

    // Aggregate session stats by profile + gameType
    const sessionStats = this.aggregateSessionStats(completedSessions);

    // Aggregate daily activity
    const dailyActivity = this.aggregateDailyActivity(completedSessions);

    // Get event counts
    const eventCounts = await this.analyticsEvents.countByUserGroupedByType(user.id, since);

    return {
      period: `Last ${days} days`,
      profiles: profiles.map((p) => ({ id: p.id, name: p.name })),
      sessionStats,
      dailyActivity,
      eventCounts,
    };
  }

  /**
   * Get detailed analytics for a specific profile.
   */
  async getProfileAnalytics(firebaseUid: string, profileId: number, days = 30): Promise<ProfileAnalytics> {
    const user = await this.users.findByUid(firebaseUid);
    if (!user) throw new NotFoundError('User');

    const profiles = await this.profiles.findByUserId(user.id);
    const profile = profiles.find((p) => p.id === profileId);
    if (!profile) throw new NotFoundError('Profile', profileId);

    const since = new Date();
    since.setDate(since.getDate() - days);

    const sessions = await this.sessions.findByProfile(profileId, { since, limit: 10000 });
    const completed = sessions.filter((s) => s.isCompleted);

    const skillAnalytics = this.calculateSkillProgression(completed);

    const totalTime = completed.reduce((sum, s) => sum + s.timeSpentSeconds, 0);
    const avgScore = completed.length > 0
      ? Math.round(completed.reduce((sum, s) => sum + s.score, 0) / completed.length)
      : 0;

    return {
      profile: { id: profile.id, name: profile.name, age: profile.age, ageGroup: profile.ageGroup },
      period: `Last ${days} days`,
      totalSessions: completed.length,
      totalTimeMinutes: Math.round(totalTime / 60),
      avgScore,
      skillAnalytics,
      recentSessions: completed.slice(0, 10),
    };
  }

  // ── Private computation ──

  private aggregateSessionStats(sessions: { profileId: number; gameType: string; score: number; timeSpentSeconds: number }[]): SessionStatRow[] {
    const map = new Map<string, { profileId: number; gameType: string; total: number; sumScore: number; sumTime: number }>();

    for (const s of sessions) {
      const key = `${s.profileId}:${s.gameType}`;
      const entry = map.get(key) ?? { profileId: s.profileId, gameType: s.gameType, total: 0, sumScore: 0, sumTime: 0 };
      entry.total++;
      entry.sumScore += s.score;
      entry.sumTime += s.timeSpentSeconds;
      map.set(key, entry);
    }

    return Array.from(map.values()).map((e) => ({
      profileId: e.profileId,
      gameType: e.gameType,
      totalGames: e.total,
      avgScore: e.total > 0 ? Math.round(e.sumScore / e.total) : 0,
      totalTimeSeconds: e.sumTime,
    }));
  }

  private aggregateDailyActivity(sessions: { startedAt: Date; timeSpentSeconds: number }[]): DailyActivityRow[] {
    const map = new Map<string, { games: number; time: number }>();

    for (const s of sessions) {
      const date = s.startedAt.toISOString().slice(0, 10);
      const entry = map.get(date) ?? { games: 0, time: 0 };
      entry.games++;
      entry.time += s.timeSpentSeconds;
      map.set(date, entry);
    }

    return Array.from(map.entries())
      .map(([date, v]) => ({ date, games: v.games, timeSeconds: v.time }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private calculateSkillProgression(sessions: { skills: Record<string, number> | null }[]): SkillAnalytic[] {
    const skillValues: Record<string, number[]> = {
      emotion: [],
      empathy: [],
      logic: [],
      'problem-solving': [],
    };

    for (const s of sessions) {
      if (!s.skills) continue;
      for (const skill of Object.keys(skillValues)) {
        if (s.skills[skill] !== undefined) {
          skillValues[skill].push(s.skills[skill]);
        }
      }
    }

    return Object.entries(skillValues).map(([skill, values]) => {
      if (values.length === 0) return { skill, average: 0, trend: 'stable' as const, dataPoints: 0 };

      const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
      const recent = values.slice(0, 5);
      const older = values.slice(5, 10);

      let trend: 'improving' | 'declining' | 'stable' = 'stable';
      if (recent.length > 0 && older.length > 0) {
        const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
        if (recentAvg > olderAvg + 5) trend = 'improving';
        else if (recentAvg < olderAvg - 5) trend = 'declining';
      }

      return { skill, average, trend, dataPoints: values.length };
    });
  }

  private parseUserAgent(ua: string): { deviceType: string; browser: string; os: string } {
    const deviceType = /mobile/i.test(ua) ? 'mobile' : /tablet/i.test(ua) ? 'tablet' : 'desktop';

    let browser = 'Unknown';
    if (/firefox/i.test(ua)) browser = 'Firefox';
    else if (/edg/i.test(ua)) browser = 'Edge';
    else if (/chrome/i.test(ua)) browser = 'Chrome';
    else if (/safari/i.test(ua)) browser = 'Safari';

    let os = 'Unknown';
    if (/windows/i.test(ua)) os = 'Windows';
    else if (/mac/i.test(ua)) os = 'macOS';
    else if (/android/i.test(ua)) os = 'Android';
    else if (/iphone|ipad|ios/i.test(ua)) os = 'iOS';
    else if (/linux/i.test(ua)) os = 'Linux';

    return { deviceType, browser, os };
  }
}

