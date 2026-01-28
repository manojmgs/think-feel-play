/**
 * Game Sessions Routes
 */

import { Router, Request, Response } from 'express';
import { GameSession, Profile, User, QuestionHistory } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { Op } from 'sequelize';

const router = Router();

/**
 * GET /api/v1/sessions - Get sessions for current user's profiles
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  // Get all profile IDs for this user
  const profiles = await Profile.findAll({
    where: { user_id: user.id },
    attributes: ['id']
  });
  const profileIds = profiles.map(p => p.id);

  // Query parameters
  const { profile_id, game_type, limit = 50, offset = 0 } = req.query;

  const whereClause: Record<string, unknown> = {
    profile_id: { [Op.in]: profileIds }
  };

  if (profile_id) {
    whereClause.profile_id = parseInt(profile_id as string);
  }
  if (game_type) {
    whereClause.game_type = game_type;
  }

  const sessions = await GameSession.findAll({
    where: whereClause,
    order: [['started_at', 'DESC']],
    limit: parseInt(limit as string),
    offset: parseInt(offset as string),
    include: [{ model: Profile, as: 'profile', attributes: ['id', 'name', 'avatar'] }]
  });

  res.json(sessions);
}));

/**
 * POST /api/v1/sessions - Create a new game session
 */
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { profile_id, game_type, difficulty } = req.body;

  if (!profile_id || !game_type || !difficulty) {
    throw ApiError.badRequest('profile_id, game_type, and difficulty are required');
  }

  // Verify profile belongs to user
  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const profile = await Profile.findOne({
    where: { id: profile_id, user_id: user.id }
  });

  if (!profile) {
    throw ApiError.notFound('Profile');
  }

  const session = await GameSession.create({
    profile_id,
    game_type,
    difficulty,
    started_at: new Date()
  });

  res.status(201).json(session);
}));

/**
 * PUT /api/v1/sessions/:id - Update/complete a game session
 */
router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const sessionId = parseInt(String(req.params.id), 10);
  const session = await GameSession.findByPk(sessionId, {
    include: [{ model: Profile, as: 'profile' }]
  });

  if (!session) {
    throw ApiError.notFound('Session');
  }

  // Verify ownership
  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const profile = await Profile.findOne({
    where: { id: session.profile_id, user_id: user.id }
  });

  if (!profile) {
    throw ApiError.forbidden('Not authorized to update this session');
  }

  const { score, correct_answers, total_questions, time_spent_seconds, skills, is_completed } = req.body;

  const updates: Partial<GameSession> = {};
  if (score !== undefined) updates.score = score;
  if (correct_answers !== undefined) updates.correct_answers = correct_answers;
  if (total_questions !== undefined) updates.total_questions = total_questions;
  if (time_spent_seconds !== undefined) updates.time_spent_seconds = time_spent_seconds;
  if (skills !== undefined) updates.skills = skills;
  if (is_completed !== undefined) {
    updates.is_completed = is_completed;
    if (is_completed) {
      updates.completed_at = new Date();

      // Update profile stats
      await profile.update({
        games_completed: profile.games_completed + 1,
        total_score: profile.total_score + (score || 0),
        total_play_time_minutes: profile.total_play_time_minutes + Math.round((time_spent_seconds || 0) / 60)
      });
    }
  }

  await session.update(updates);

  res.json(session);
}));

/**
 * POST /api/v1/sessions/:id/questions - Record question attempts for a session
 */
router.post('/:id/questions', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const sessionId = parseInt(String(req.params.id), 10);
  const session = await GameSession.findByPk(sessionId);
  if (!session) {
    throw ApiError.notFound('Session');
  }

  const { questions } = req.body;

  if (!Array.isArray(questions)) {
    throw ApiError.badRequest('questions must be an array');
  }

  // Get profile for age_group
  const profile = await Profile.findByPk(session.profile_id);
  if (!profile) {
    throw ApiError.notFound('Profile');
  }

  // Record each question attempt
  const records = await Promise.all(questions.map(q =>
    QuestionHistory.create({
      profile_id: session.profile_id,
      question_id: q.question_id,
      game_mode: session.game_type,
      difficulty: session.difficulty,
      age_group: profile.age_group,
      is_correct: q.is_correct,
      attempts: q.attempts || 1,
      time_spent_seconds: q.time_spent_seconds || 0
    })
  ));

  res.status(201).json({ recorded: records.length });
}));

/**
 * GET /api/v1/sessions/:id - Get session by ID
 */
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const sessionId = parseInt(String(req.params.id), 10);
  const session = await GameSession.findByPk(sessionId, {
    include: [{ model: Profile, as: 'profile', attributes: ['id', 'name', 'avatar', 'age_group'] }]
  });

  if (!session) {
    throw ApiError.notFound('Session');
  }

  res.json(session);
}));

export default router;
