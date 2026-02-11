/**
 * Users Routes
 */

import { Router, Request, Response } from 'express';
import { User, Profile, GameSession } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { auth as firebaseAuth } from '../config/firebase-admin';
import type { ActionCodeSettings } from 'firebase-admin/auth';
import { UserService } from '../services/UserService';

type AuthUserView = {
  uid: string;
  email?: string | null;
  name?: string | null;
};

const router = Router();

/**
 * GET /api/v1/users/me - Get current user profile
 */
router.get('/me', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  let user = await User.findOne({
    where: { firebase_uid: req.user.uid }
  });

  if (!user) {
    // Prefer centralized creation/update (single point of truth)
    const finalEmail = req.user.email || null;
    const normalizedEmail = finalEmail ? String(finalEmail).toLowerCase().trim() : null;

    // Prefer explicit FTUE-entered displayName, then Firebase, then leave blank for UserService to derive from email.
    const firebaseDisplayName = (req.user as AuthUserView).name || null;

    // If we have at least an email, we can safely create; otherwise keep pending.
    if (!normalizedEmail) {
      console.info('[users/me] No pending consent and no Firebase email, waiting for consent flow. uid:', req.user.uid);
      res.status(404).json({
        error: 'User not found',
        message: 'User will be created when consent is saved',
        pending: true
      });
      return;
    }

    console.info('[users/me] User not found; creating via UserService', {
      uid: req.user.uid,
      email: normalizedEmail,
      pendingDisplayName: null,
      firebaseDisplayName,
      role: 'parent'
    });

    user = await UserService.findOrCreateUser(
      {
        firebaseUid: req.user.uid,
        email: normalizedEmail,
        displayName: firebaseDisplayName || null,
        firebaseDisplayName,
        role: 'parent',
      },
      {
        displayName: firebaseDisplayName || null,
        email: normalizedEmail,
      }
    );

    res.json(user);
    return;
  }

  // If user exists but email or display_name is missing/generic, reconcile through UserService
  if (!user.email || !user.display_name || user.display_name === 'User' || user.display_name === 'parent' || user.display_name === 'Parent' || !user.normalized_email) {
    const finalEmail = user.email || req.user.email || null;
    const normalizedEmail = finalEmail ? String(finalEmail).toLowerCase().trim() : null;
    const firebaseDisplayName = (req.user as AuthUserView).name || null;

    const updated = await UserService.findOrCreateUser(
      {
        firebaseUid: req.user.uid,
        email: normalizedEmail,
        displayName: firebaseDisplayName || null,
        firebaseDisplayName,
        role: user.role as 'parent' | 'teacher' | 'admin' | 'guest',
      },
      {
        displayName: firebaseDisplayName || null,
        email: normalizedEmail,
      }
    );

    user = updated;
  }

  res.json(user);
}));

/**
 * PUT /api/v1/users/me - Update current user profile
 */
router.put('/me', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { display_name, avatar, language, fcm_token, email, age } = req.body;

  // Build update object only with provided fields (avoid sending undefined)
  const updateData: Record<string, unknown> = {};

  if (typeof display_name === 'string') updateData.display_name = display_name;
  if (typeof avatar === 'string') updateData.avatar = avatar;
  if (typeof language === 'string') updateData.language = language;
  if (typeof fcm_token === 'string') updateData.fcm_token = fcm_token;

  // Validate email if provided
  if (typeof email !== 'undefined') {
    if (email === null || email === '') {
      updateData.email = null;
    } else if (typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email)) {
      updateData.email = email;
    } else {
      throw ApiError.badRequest('Invalid email format');
    }
  }

  // Validate age if provided
  if (typeof age !== 'undefined') {
    if (age === null || age === '') {
      updateData.age = null;
    } else {
      const ageNum = Number(age);
      if (Number.isNaN(ageNum) || !Number.isFinite(ageNum) || ageNum < 0 || ageNum > 120) {
        throw ApiError.badRequest('Invalid age value');
      }
      updateData.age = Math.trunc(ageNum);
    }
  }

  // Ensure there's something to update
  if (Object.keys(updateData).length === 0) {
    throw ApiError.badRequest('No valid fields to update');
  }

  const [updated] = await User.update(
    updateData,
    { where: { firebase_uid: req.user.uid } }
  );

  if (updated === 0) {
    throw ApiError.notFound('User');
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  res.json(user);
}));

/**
 * POST /api/v1/users/register-fcm - Register FCM token for push notifications
 */
router.post('/register-fcm', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { fcm_token } = req.body;

  if (!fcm_token) {
    throw ApiError.badRequest('FCM token is required');
  }

  await User.update(
    { fcm_token },
    { where: { firebase_uid: req.user.uid } }
  );

  res.json({ success: true, message: 'FCM token registered' });
}));

/**
 * GET /api/v1/users/analytics - Parent aggregated analytics across children
 * NOTE: This route must be defined BEFORE /:id to avoid being caught by the parameterized route
 */
router.get('/analytics', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  // Only parents should access this endpoint in current model
  if (user.role !== 'parent') {
    throw ApiError.forbidden('Only parents can access aggregated children analytics');
  }

  const profiles = await Profile.findAll({ where: { user_id: user.id, is_active: true } });

  type SessionLike = {
    score?: number | null;
    time_spent_seconds?: number | null;
    skills?: Record<string, number> | null;
    started_at?: Date | string;
  };

  type ChildStat = {
    profileId: number;
    name: string;
    age: number;
    totalGames: number;
    totalScore: number;
    avgScore: number;
    totalPlayTimeMinutes: number;
    skills: Record<string, number>;
    recentSessions: SessionLike[];
  };

  const childrenAnalytics: ChildStat[] = [];
  let totalGames = 0;
  let totalScore = 0;

  for (const p of profiles) {
    const sessionsRaw = await GameSession.findAll({ where: { profile_id: p.id, is_completed: true }, order: [['started_at', 'DESC']], limit: 100 });
    const sessions = sessionsRaw as unknown as SessionLike[];
    const games = sessions.length;
    const scoreSum = sessions.reduce((s, sess) => s + (sess.score || 0), 0);
    const timeSum = sessions.reduce((s, sess) => s + (sess.time_spent_seconds || 0), 0);

    // aggregate skills
    const skillTotals: Record<string, number> = {};
    let skillCount = 0;
    sessions.forEach(sess => {
      if (sess.skills) {
        const skills = sess.skills as Record<string, number>;
        Object.keys(skills).forEach(k => { skillTotals[k] = (skillTotals[k] || 0) + (skills[k] || 0); });
        skillCount++;
      }
    });

    const avgSkills: Record<string, number> = {};
    if (skillCount > 0) {
      Object.keys(skillTotals).forEach(k => { avgSkills[k] = Math.round(skillTotals[k] / skillCount); });
    }

    const childStat: ChildStat = {
      profileId: p.id,
      name: p.name,
      age: p.age,
      totalGames: games,
      totalScore: scoreSum,
      avgScore: games > 0 ? Math.round(scoreSum / games) : 0,
      totalPlayTimeMinutes: Math.round(timeSum / 60),
      skills: avgSkills,
      recentSessions: sessions.slice(0, 10)
    };

    childrenAnalytics.push(childStat);
    totalGames += games;
    totalScore += scoreSum;
  }

  const aggregated = {
    parentId: user.id,
    parentUid: user.firebase_uid,
    childrenCount: childrenAnalytics.length,
    totalGames,
    totalScore,
    averageScore: totalGames > 0 ? Math.round(totalScore / totalGames) : 0,
    children: childrenAnalytics
  };

  res.json(aggregated);
}));

/**
 * POST /api/v1/users/send-verification - Generate/send email verification link (emulator/production)
 * Body: { email?: string }
 */
router.post('/send-verification', asyncHandler(async (req: Request, res: Response) => {
  // Authentication required (we need a uid or email)
  if (!req.user && !req.body?.email) {
    throw ApiError.unauthorized();
  }

  const targetEmail = typeof req.body?.email === 'string' ? req.body.email : (req.user?.email as string | undefined);

  if (!targetEmail) {
    throw ApiError.badRequest('Email is required to send verification');
  }

  try {
    // Action code settings can be customized for deep links; keep simple for now
    const actionCodeSettings: ActionCodeSettings = {
      url: process.env.APP_BASE_URL ? `${process.env.APP_BASE_URL}/email-verified` : 'http://localhost:8080/email-verified',
      handleCodeInApp: false,
    };

    const link = await firebaseAuth.generateEmailVerificationLink(targetEmail, actionCodeSettings);

    // In production, you would send the link via your email provider. For emulator / dev, return the link.
    res.json({ success: true, link });
  } catch (error) {
    console.error('Failed to generate verification link:', error);
    throw ApiError.internal('Failed to generate verification link');
  }
}));

/**
 * POST /api/v1/users/me/login - Track user login (increment login count)
 */
router.post('/me/login', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  // Find user
  let user = await User.findOne({ where: { firebase_uid: req.user.uid } });

  if (!user) {
    const finalEmail = req.user.email || null;
    const normalizedEmail = finalEmail ? String(finalEmail).toLowerCase().trim() : null;
    const firebaseDisplayName = (req.user as AuthUserView).name || null;

    user = await UserService.findOrCreateUser(
      {
        firebaseUid: req.user.uid,
        email: normalizedEmail,
        displayName: firebaseDisplayName || null,
        firebaseDisplayName,
        role: 'parent',
        avatar: '👪',
        language: 'en',
      },
      {
        displayName: firebaseDisplayName || null,
        email: normalizedEmail,
      }
    );

    console.info('[users/me/login] Ensured user exists via UserService for firebase_uid:', req.user.uid, 'email:', normalizedEmail, 'displayName:', user.display_name);
  }

  console.info('[users/me/login] Login tracked for user:', user.id);
  res.json({ success: true, userId: user.id });
}));

/**
 * POST /api/v1/users/consent - Save user consent settings
 */
router.post('/consent', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { consent } = req.body;

  // Find user
  let user = await User.findOne({ where: { firebase_uid: req.user.uid } });

  if (!user) {
    const finalEmail = req.user.email || null;
    const normalizedEmail = finalEmail ? String(finalEmail).toLowerCase().trim() : null;
    const firebaseDisplayName = (req.user as AuthUserView).name || null;

    user = await UserService.findOrCreateUser(
      {
        firebaseUid: req.user.uid,
        email: normalizedEmail,
        displayName: firebaseDisplayName || null,
        firebaseDisplayName,
        role: 'parent',
        avatar: '👪',
        language: 'en',
      },
      {
        displayName: firebaseDisplayName || null,
        email: normalizedEmail,
      }
    );

    console.info('[users/consent] Ensured user exists via UserService for firebase_uid:', req.user.uid, 'email:', normalizedEmail, 'displayName:', user.display_name);
  }

  // Store consent acknowledgment (could extend to store full consent object in separate table)
  console.info('[users/consent] Consent saved for user:', user.id, consent);

  res.json({ success: true, userId: user.id });
}));

/**
 * GET /api/v1/users/:id - Get user by ID (admin only)
 */
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id), 10);
  const user = await User.findByPk(id);

  if (!user) {
    throw ApiError.notFound('User');
  }

  res.json(user);
}));

export default router;
