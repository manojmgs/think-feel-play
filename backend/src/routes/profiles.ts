/**
 * Profiles Routes - Kid profiles under a parent
 */

import { Router, Request, Response } from 'express';
import { Profile, User, GameSession } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { UserService } from '../services/UserService';

const router = Router();

/**
 * Helper: Get age group from age
 */
function getAgeGroup(age: number): '3-5' | '5-7' | '8-10' | '11-13' | '14-17' {
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

/**
 * GET /api/v1/profiles - Get all profiles for current user
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  console.info('[profiles GET /] Called with user:', { uid: req.user.uid, email: req.user.email });

  // Find user by firebase_uid, or create if not exists using UserService
  let user = await User.findOne({ where: { firebase_uid: req.user.uid } });

  if (!user) {
    const { getPendingConsentByFirebaseUid } = await import('./parent');
    const pendingData = getPendingConsentByFirebaseUid(req.user.uid);

    console.info('[profiles GET /] User not found, creating via UserService for firebase_uid:', req.user.uid);

    user = await UserService.findOrCreateUser(
      {
        firebaseUid: req.user.uid,
        email: pendingData?.email || req.user.email || null,
        displayName: req.user.name || null,
        role: (pendingData?.role || 'parent') as 'parent' | 'teacher' | 'admin' | 'guest',
        avatar: '👪',
        language: 'en',
      },
      pendingData || undefined
    );
  }

  console.info('[profiles GET /] Found/created user:', { id: user.id, firebase_uid: user.firebase_uid, display_name: user.display_name });

  const profiles = await Profile.findAll({
    where: { user_id: user.id, is_active: true },
    order: [['created_at', 'ASC']]
  });

  console.info('[profiles GET /] Returning', profiles.length, 'profiles');
  res.json(profiles);
}));

/**
 * POST /api/v1/profiles - Create a new profile
 */
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  // Find user by firebase_uid, or create if not exists using UserService
  let user = await User.findOne({ where: { firebase_uid: req.user.uid } });

  if (!user) {
    const { getPendingConsentByFirebaseUid } = await import('./parent');
    const pendingData = getPendingConsentByFirebaseUid(req.user.uid);

    console.info('[profiles POST /] User not found, creating via UserService');

    user = await UserService.findOrCreateUser(
      {
        firebaseUid: req.user.uid,
        email: pendingData?.email || req.user.email || null,
        displayName: req.user.name || null,
        role: (pendingData?.role || 'parent') as 'parent' | 'teacher' | 'admin' | 'guest',
        avatar: '👪',
        language: 'en',
      },
      pendingData || undefined
    );
  }

  // Check profile limit (max 10 per parent)
  const profileCount = await Profile.count({ where: { user_id: user.id, is_active: true } });
  if (profileCount >= 10) {
    throw ApiError.badRequest('Maximum 10 profiles allowed per parent');
  }

  const { name, avatar, age, language, parental_controls, allowed_categories } = req.body;

  if (!name || !age) {
    throw ApiError.badRequest('Name and age are required');
  }

  const trimmedName = name.trim();

  // DUPLICATE PREVENTION: Check if profile with same name already exists for this user
  const existingProfile = await Profile.findOne({
    where: {
      user_id: user.id,
      name: trimmedName,
      is_active: true
    }
  });

  if (existingProfile) {
    console.warn('[profiles POST /] Duplicate profile name detected:', {
      userId: user.id,
      name: trimmedName,
      existingProfileId: existingProfile.id
    });
    // Return existing profile with 200 (idempotent behavior for FTUE retry scenarios)
    // Frontend can detect duplicate via response and handle gracefully
    res.status(200).json({
      ...existingProfile.toJSON(),
      isDuplicate: true,
      message: `Profile "${trimmedName}" already exists`
    });
    return;
  }

  const profile = await Profile.create({
    user_id: user.id,
    name: trimmedName,
    avatar: avatar || '🦁',
    age,
    age_group: getAgeGroup(age),
    language: language || 'en',
    parental_controls: parental_controls || { dailyTimeLimit: 60, contentFilters: [], voiceEnabled: true },
    allowed_categories: allowed_categories || ['think-feel', 'logic-detectives', 'language-games']
  });

  console.info('[profiles POST /] Created new profile:', {
    profileId: profile.id,
    userId: user.id,
    name: trimmedName,
    age
  });

  res.status(201).json(profile);
}));

/**
 * GET /api/v1/profiles/:id - Get profile by ID
 */
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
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

  res.json(profile);
}));

/**
 * PUT /api/v1/profiles/:id - Update profile
 */
router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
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

  const { name, avatar, age, language, parental_controls, allowed_categories, current_difficulty } = req.body;

  const updates: Partial<Profile> = {};
  if (name) updates.name = name;
  if (avatar) updates.avatar = avatar;
  if (age) {
    updates.age = age;
    updates.age_group = getAgeGroup(age);
  }
  if (language) updates.language = language;
  if (parental_controls) updates.parental_controls = parental_controls;
  if (allowed_categories) updates.allowed_categories = allowed_categories;
  if (current_difficulty) updates.current_difficulty = current_difficulty;

  await profile.update(updates);

  res.json(profile);
}));

/**
 * DELETE /api/v1/profiles/:id - Soft delete profile
 */
router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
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

  // Soft delete
  await profile.update({ is_active: false });

  res.json({ success: true, message: 'Profile deleted' });
}));

/**
 * GET /api/v1/profiles/:id/stats - Get profile statistics
 */
router.get('/:id/stats', asyncHandler(async (req: Request, res: Response) => {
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

  // Get game sessions for this profile
  const sessions = await GameSession.findAll({
    where: { profile_id: profile.id, is_completed: true },
    order: [['started_at', 'DESC']],
    limit: 50
  });

  // Calculate aggregated stats
  const totalGames = sessions.length;
  const totalScore = sessions.reduce((sum, s) => sum + s.score, 0);
  const avgScore = totalGames > 0 ? Math.round(totalScore / totalGames) : 0;
  const totalTime = sessions.reduce((sum, s) => sum + s.time_spent_seconds, 0);

  // Aggregate skills
  const skillTotals = { emotion: 0, empathy: 0, logic: 0, 'problem-solving': 0 };
  let skillCount = 0;
  sessions.forEach(s => {
    if (s.skills) {
      skillTotals.emotion += s.skills.emotion || 0;
      skillTotals.empathy += s.skills.empathy || 0;
      skillTotals.logic += s.skills.logic || 0;
      skillTotals['problem-solving'] += s.skills['problem-solving'] || 0;
      skillCount++;
    }
  });

  const avgSkills = skillCount > 0 ? {
    emotion: Math.round(skillTotals.emotion / skillCount),
    empathy: Math.round(skillTotals.empathy / skillCount),
    logic: Math.round(skillTotals.logic / skillCount),
    'problem-solving': Math.round(skillTotals['problem-solving'] / skillCount)
  } : skillTotals;

  res.json({
    profileId: profile.id,
    name: profile.name,
    totalGames,
    totalScore,
    avgScore,
    totalTimeMinutes: Math.round(totalTime / 60),
    skills: avgSkills,
    recentSessions: sessions.slice(0, 10)
  });
}));

export default router;
