/**
 * Analytics Routes
 */

import { Router, Request, Response } from 'express';
import { AnalyticsEvent, User, Profile, GameSession } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { Op } from 'sequelize';
import { sequelize } from '../config/database';

const router = Router();

/**
 * POST /api/v1/analytics/event - Track analytics event
 */
router.post('/event', asyncHandler(async (req: Request, res: Response) => {
  const { event_type, event_category, details, profile_id } = req.body;

  if (!event_type) {
    throw ApiError.badRequest('event_type is required');
  }

  // Get user if authenticated
  let userId: number | undefined;
  if (req.user) {
    const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
    if (user) userId = user.id;
  }

  // Extract device info from user agent
  const userAgent = req.headers['user-agent'] || '';
  const deviceType = /mobile/i.test(userAgent) ? 'mobile' : /tablet/i.test(userAgent) ? 'tablet' : 'desktop';

  const event = await AnalyticsEvent.create({
    user_id: userId,
    profile_id,
    event_type,
    event_category,
    details,
    device_type: deviceType,
    browser: extractBrowser(userAgent),
    os: extractOS(userAgent),
    ip_address: req.ip
  });

  res.status(201).json({ success: true, eventId: event.id });
}));

/**
 * GET /api/v1/analytics/summary - Get analytics summary for user's profiles
 */
router.get('/summary', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  // Get profile IDs
  const profiles = await Profile.findAll({
    where: { user_id: user.id },
    attributes: ['id', 'name']
  });
  const profileIds = profiles.map(p => p.id);

  // Time range (default: last 30 days)
  const { days = 30 } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days as string));

  // Get game session stats
  const sessionStats = await GameSession.findAll({
    where: {
      profile_id: { [Op.in]: profileIds },
      started_at: { [Op.gte]: startDate },
      is_completed: true
    },
    attributes: [
      'profile_id',
      'game_type',
      [sequelize.fn('COUNT', sequelize.col('id')), 'total_games'],
      [sequelize.fn('AVG', sequelize.col('score')), 'avg_score'],
      [sequelize.fn('SUM', sequelize.col('time_spent_seconds')), 'total_time']
    ],
    group: ['profile_id', 'game_type']
  });

  // Get daily activity
  const dailyActivity = await GameSession.findAll({
    where: {
      profile_id: { [Op.in]: profileIds },
      started_at: { [Op.gte]: startDate },
      is_completed: true
    },
    attributes: [
      [sequelize.fn('DATE', sequelize.col('started_at')), 'date'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'games'],
      [sequelize.fn('SUM', sequelize.col('time_spent_seconds')), 'time']
    ],
    group: [sequelize.fn('DATE', sequelize.col('started_at'))],
    order: [[sequelize.fn('DATE', sequelize.col('started_at')), 'ASC']]
  });

  // Get event counts
  const eventCounts = await AnalyticsEvent.findAll({
    where: {
      user_id: user.id,
      created_at: { [Op.gte]: startDate }
    },
    attributes: [
      'event_type',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['event_type']
  });

  res.json({
    period: `Last ${days} days`,
    profiles: profiles.map(p => ({ id: p.id, name: p.name })),
    sessionStats,
    dailyActivity,
    eventCounts
  });
}));

/**
 * GET /api/v1/analytics/profile/:id - Get detailed analytics for a profile
 */
router.get('/profile/:id', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const profile = await Profile.findOne({
    where: { id: req.params.id, user_id: user.id }
  });

  if (!profile) {
    throw ApiError.notFound('Profile');
  }

  const { days = 30 } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days as string));

  // Get sessions
  const sessions = await GameSession.findAll({
    where: {
      profile_id: profile.id,
      started_at: { [Op.gte]: startDate },
      is_completed: true
    },
    order: [['started_at', 'DESC']]
  });

  // Calculate skill progression
  const skillProgression: Record<string, number[]> = {
    emotion: [],
    empathy: [],
    logic: [],
    'problem-solving': []
  };

  sessions.forEach(s => {
    if (s.skills) {
      Object.keys(skillProgression).forEach(skill => {
        if (s.skills && s.skills[skill] !== undefined) {
          skillProgression[skill].push(s.skills[skill]);
        }
      });
    }
  });

  // Calculate averages and trends
  const skillAnalytics = Object.entries(skillProgression).map(([skill, values]) => {
    if (values.length === 0) return { skill, average: 0, trend: 'stable' };

    const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
    const recent = values.slice(0, 5);
    const older = values.slice(5, 10);

    let trend = 'stable';
    if (recent.length > 0 && older.length > 0) {
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
      if (recentAvg > olderAvg + 5) trend = 'improving';
      else if (recentAvg < olderAvg - 5) trend = 'declining';
    }

    return { skill, average, trend, dataPoints: values.length };
  });

  res.json({
    profile: { id: profile.id, name: profile.name, age: profile.age, ageGroup: profile.age_group },
    period: `Last ${days} days`,
    totalSessions: sessions.length,
    totalTime: Math.round(sessions.reduce((sum, s) => sum + s.time_spent_seconds, 0) / 60),
    avgScore: sessions.length > 0 ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length) : 0,
    skillAnalytics,
    recentSessions: sessions.slice(0, 10)
  });
}));

// Helper functions
function extractBrowser(ua: string): string {
  if (/firefox/i.test(ua)) return 'Firefox';
  if (/chrome/i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua)) return 'Safari';
  if (/edge/i.test(ua)) return 'Edge';
  if (/msie|trident/i.test(ua)) return 'IE';
  return 'Unknown';
}

function extractOS(ua: string): string {
  if (/windows/i.test(ua)) return 'Windows';
  if (/mac/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  if (/android/i.test(ua)) return 'Android';
  if (/ios|iphone|ipad/i.test(ua)) return 'iOS';
  return 'Unknown';
}

export default router;
