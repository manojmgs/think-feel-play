/**
 * Questions Routes - Custom questions management
 */

import { Router, Request, Response } from 'express';
import { CustomQuestion, User, QuestionHistory, Profile } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { requireRole } from '../middleware/authMiddleware';
import { Op } from 'sequelize';
import crypto from 'crypto';
import questionPriorityService from '../services/questionPriorityService';
import translationQueue from '../services/translationQueue';

const router = Router();

/**
 * Generate content hash for deduplication
 */
function generateContentHash(questionData: Record<string, unknown>): string {
  const content = JSON.stringify(questionData);
  return crypto.createHash('sha256').update(content).digest('hex').substring(0, 64);
}

/**
 * GET /api/v1/questions/custom - Get custom questions
 */
router.get('/custom', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const { game_type, age_group, difficulty, status = 'active' } = req.query;

  const whereClause: Record<string, unknown> = {
    creator_user_id: user.id,
    status
  };

  if (game_type) whereClause.game_type = game_type;
  if (age_group) whereClause.age_group = age_group;
  if (difficulty) whereClause.difficulty = difficulty;

  const questions = await CustomQuestion.findAll({
    where: whereClause,
    order: [['created_at', 'DESC']]
  });

  res.json(questions);
}));

/**
 * POST /api/v1/questions/custom - Create custom question
 */
router.post('/custom', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const { game_type, age_group, difficulty, skill_focus, question_data, translations } = req.body;

  if (!game_type || !age_group || !difficulty || !question_data) {
    throw ApiError.badRequest('game_type, age_group, difficulty, and question_data are required');
  }

  // Generate content hash
  const content_hash = generateContentHash(question_data);

  // Check for duplicates
  const existing = await CustomQuestion.findOne({
    where: { content_hash, status: 'active' }
  });

  if (existing) {
    throw ApiError.conflict('A similar question already exists');
  }

  const question = await CustomQuestion.create({
    creator_user_id: user.id,
    creator_type: user.role === 'teacher' ? 'teacher' : 'parent',
    game_type,
    age_group,
    difficulty,
    skill_focus,
    question_data,
    content_hash,
    translations
  });

  res.status(201).json(question);
}));

/**
 * PUT /api/v1/questions/custom/:id - Update custom question
 */
router.put('/custom/:id', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const question = await CustomQuestion.findOne({
    where: { id: req.params.id, creator_user_id: user.id }
  });

  if (!question) {
    throw ApiError.notFound('Question');
  }

  const { question_data, translations, status, skill_focus } = req.body;

  const updates: Partial<CustomQuestion> = {};
  if (question_data) {
    updates.question_data = question_data;
    updates.content_hash = generateContentHash(question_data);
  }
  if (translations) updates.translations = translations;
  if (status) updates.status = status;
  if (skill_focus) updates.skill_focus = skill_focus;

  await question.update(updates);

  res.json(question);
}));

/**
 * DELETE /api/v1/questions/custom/:id - Archive custom question
 */
router.delete('/custom/:id', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) {
    throw ApiError.notFound('User');
  }

  const question = await CustomQuestion.findOne({
    where: { id: req.params.id, creator_user_id: user.id }
  });

  if (!question) {
    throw ApiError.notFound('Question');
  }

  await question.update({ status: 'archived' });

  res.json({ success: true, message: 'Question archived' });
}));

/**
 * GET /api/v1/questions/history/:profileId - Get question history for anti-repetition
 */
router.get('/history/:profileId', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { game_mode, limit = 50 } = req.query;

  const whereClause: Record<string, unknown> = {
    profile_id: req.params.profileId
  };

  if (game_mode) whereClause.game_mode = game_mode;

  const history = await QuestionHistory.findAll({
    where: whereClause,
    order: [['played_at', 'DESC']],
    limit: parseInt(limit as string),
    attributes: ['question_id', 'game_mode', 'difficulty', 'is_correct', 'played_at']
  });

  // Return just the question IDs for anti-repetition check
  const recentQuestionIds = history.map(h => h.question_id);

  res.json({
    profileId: req.params.profileId,
    recentQuestions: recentQuestionIds,
    history
  });
}));

/**
 * GET /api/v1/questions/pool - Get available questions for a game
 * Filters out recently played questions based on age-appropriate gap
 */
router.get('/pool', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw ApiError.unauthorized();
  }

  const { profile_id, game_type, difficulty, age_group } = req.query;

  if (!profile_id || !game_type || !difficulty || !age_group) {
    throw ApiError.badRequest('profile_id, game_type, difficulty, and age_group are required');
  }

  // Get profile to determine anti-repetition gap
  const profile = await Profile.findByPk(profile_id as string);
  if (!profile) {
    throw ApiError.notFound('Profile');
  }

  // Determine gap based on age
  let gap = 10;
  if (profile.age <= 7) gap = 5;
  else if (profile.age >= 14) gap = 20;

  // Get recently played question IDs
  const recentHistory = await QuestionHistory.findAll({
    where: {
      profile_id: profile_id as string,
      game_mode: game_type as string
    },
    order: [['played_at', 'DESC']],
    limit: gap,
    attributes: ['question_id']
  });

  const excludeIds = recentHistory.map(h => h.question_id);

  // Get custom questions not in exclude list
  const customQuestions = await CustomQuestion.findAll({
    where: {
      game_type: game_type as string,
      age_group: age_group as string,
      difficulty: difficulty as string,
      status: 'active'
    }
  });

  // Filter out recently played
  const availableQuestions = customQuestions.filter(q =>
    !excludeIds.includes(`custom-${q.id}`)
  );

  res.json({
    profileId: profile_id,
    gameType: game_type,
    difficulty,
    ageGroup: age_group,
    excludedCount: excludeIds.length,
    availableCustomQuestions: availableQuestions.length,
    customQuestions: availableQuestions
  });
}));

/**
 * GET /api/v1/questions/for-profile - Get prioritized questions for a profile
 */
router.get('/for-profile', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const profileId = parseInt(String(req.query.profileId || ''), 10);
  const ageGroup = String(req.query.ageGroup || '');
  const mainSkill = String(req.query.mainSkill || '');
  const limit = parseInt(String(req.query.limit || '10'), 10);

  if (!profileId) throw ApiError.badRequest('profileId is required');

  const selections = await questionPriorityService.selectQuestionsForProfile({ profileId, ageGroup: ageGroup || undefined, mainSkill: mainSkill || undefined, limit });
  res.json({ questions: selections });
}));

/**
 * POST /api/v1/questions/custom/:id/translate - Request translation for a custom question
 */
router.post('/custom/:id/translate', requireRole('teacher','admin','parent'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const questionId = parseInt(String(req.params.id), 10);
  const { lang } = req.body;
  if (!lang) throw ApiError.badRequest('lang is required');

  // Find question
  const question = await CustomQuestion.findByPk(questionId);
  if (!question) throw ApiError.notFound('Question');

  // Enqueue translation
  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  const requesterId = user ? user.id : null;

  const tr = await translationQueue.enqueueTranslation(questionId, lang, requesterId || 0);

  res.json({ success: true, request: tr });
}));

/**
 * POST /api/v1/questions/custom/import-translations - Bulk import translations (trusted roles only)
 * Body: { translations: [ { questionId: string, lang: string, translation: object, provenance?: 'human'|'ai'|'mixed' } ] }
 */
router.post('/custom/import-translations', requireRole('teacher','admin','parent'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const payload = req.body;
  if (!payload || !Array.isArray(payload.translations)) {
    throw ApiError.badRequest('Payload must include translations array');
  }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  const reporter: any[] = [];

  for (const item of payload.translations) {
    const { questionId, lang, translation, provenance } = item as any;
    if (!questionId || !lang || !translation) {
      reporter.push({ questionId: questionId || null, lang: lang || null, status: 'error', error: 'Missing questionId/lang/translation' });
      continue;
    }

    // Find existing custom question by id (support both numeric custom id and prefixed custom-<id>)
    let qId = questionId;
    if (typeof qId === 'string' && qId.startsWith('custom-')) {
      qId = qId.replace('custom-', '');
    }

    const question = await CustomQuestion.findByPk(qId as any);
    if (!question) {
      reporter.push({ questionId, lang, status: 'error', error: 'Question not found' });
      continue;
    }

    // Merge/update translations object on the question
    const existingTranslations = (question.get('translations') as any) || {};

    existingTranslations[lang] = {
      ...existingTranslations[lang],
      ...translation,
      provenance: provenance || 'human',
      translationStatus: 'approved',
      approvedBy: user ? user.id : null,
      approvedAt: new Date()
    };

    question.set('translations', existingTranslations);
    await question.save();

    reporter.push({ questionId, lang, status: 'applied', approvedBy: user ? user.id : null });
  }

  res.json({ success: true, results: reporter });
}));

export default router;
