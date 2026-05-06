/**
 * Question Set Routes — Custom set management for teachers & parents
 *
 * Priority: Teacher-created > Parent-created > System-generated
 *
 * @see doc/modules/THINK_FEEL_OVERRIDE_SYSTEM.md
 */

import { Router, Request, Response } from 'express';
import { User } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { requireRole } from '../middleware/authMiddleware';
import questionSetService from '../services/questionSetService';

const router = Router();

/**
 * GET /api/v1/question-sets — List user's custom question sets
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');

  const { module_id, age_band, status } = req.query;

  const sets = await questionSetService.getSetsForUser(user.id, {
    moduleId: module_id as string,
    ageBand: age_band as string,
    status: status as string,
  });

  res.json({ sets });
}));

/**
 * GET /api/v1/question-sets/for-module — Get all active sets for gameplay
 * Returns system + custom sets merged (for priority resolution on client)
 */
router.get('/for-module', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const { module_id, age_band } = req.query;

  if (!module_id) {
    throw ApiError.badRequest('module_id is required');
  }

  const customSets = await questionSetService.getActiveSetsForModule(
    module_id as string,
    age_band as string | undefined,
  );

  res.json({ customSets });
}));

/**
 * POST /api/v1/question-sets — Create a new custom question set
 * Teachers: auto-approved. Parents: need approval.
 */
router.post('/', requireRole('teacher', 'parent', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');

  const {
    module_id = 'think-feel',
    sub_skill_id,
    age_band,
    difficulty,
    set_index,
    theme,
    cognitive_objective,
    questions_data,
    pedagogy_tags = [],
    overrides_set_id,
  } = req.body;

  // Validate required fields
  if (!sub_skill_id || !age_band || !difficulty || set_index === undefined || !theme || !cognitive_objective || !questions_data) {
    throw ApiError.badRequest(
      'Required fields: sub_skill_id, age_band, difficulty, set_index, theme, cognitive_objective, questions_data',
    );
  }

  // Validate questions count
  if (!Array.isArray(questions_data) || questions_data.length !== 5) {
    throw ApiError.badRequest('questions_data must be an array of exactly 5 questions');
  }

  // Validate sub_skill_id starts with EQ_
  if (!sub_skill_id.startsWith('EQ_')) {
    throw ApiError.badRequest('sub_skill_id must be a valid EQ_* identifier');
  }

  // Validate age_band
  const validBands = ['3-5', '5-7', '8-10', '11-13', '14-17'];
  if (!validBands.includes(age_band)) {
    throw ApiError.badRequest(`age_band must be one of: ${validBands.join(', ')}`);
  }

  // Validate set_index (0-5)
  if (set_index < 0 || set_index > 5) {
    throw ApiError.badRequest('set_index must be between 0 and 5');
  }

  // Validate each question has required fields
  for (let i = 0; i < questions_data.length; i++) {
    const q = questions_data[i];
    if (!q.scenario || !q.choices || !Array.isArray(q.choices)) {
      throw ApiError.badRequest(`Question ${i + 1} must have scenario and choices`);
    }

    // Validate choice count per age band
    const maxChoices = age_band === '3-5' ? 3 : 4;
    if (q.choices.length > maxChoices) {
      throw ApiError.badRequest(
        `Question ${i + 1}: Age band ${age_band} allows max ${maxChoices} choices, got ${q.choices.length}`,
      );
    }

    // Validate qualityRank spread
    const ranks = q.choices.map((c: Record<string, unknown>) => c.qualityRank);
    if (!ranks.includes(0) || !ranks.includes(3)) {
      throw ApiError.badRequest(
        `Question ${i + 1}: Choices must include qualityRank 0 (most empathic) and 3 (least)`,
      );
    }
  }

  const creatorType = user.role === 'teacher' ? 'teacher'
    : user.role === 'admin' ? 'admin'
    : 'parent';

  try {
    const set = await questionSetService.createSet({
      creatorUserId: user.id,
      creatorType,
      moduleId: module_id,
      subSkillId: sub_skill_id,
      ageBand: age_band,
      difficulty,
      setIndex: set_index,
      theme,
      cognitiveObjective: cognitive_objective,
      questionsData: questions_data,
      pedagogyTags: pedagogy_tags,
      overridesSetId: overrides_set_id,
    });

    res.status(201).json({ set, message: 'Question set created successfully' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create set';
    throw ApiError.badRequest(message);
  }
}));

/**
 * PUT /api/v1/question-sets/:id — Update a custom question set
 */
router.put('/:id', requireRole('teacher', 'parent', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');

  const setId = parseInt(String(req.params.id), 10);
  if (isNaN(setId)) throw ApiError.badRequest('Invalid set ID');

  const { theme, cognitive_objective, questions_data, pedagogy_tags, status } = req.body;

  try {
    const set = await questionSetService.updateSet(setId, user.id, {
      theme,
      cognitiveObjective: cognitive_objective,
      questionsData: questions_data,
      pedagogyTags: pedagogy_tags,
      status,
    });

    res.json({ set, message: 'Question set updated successfully' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update set';
    throw ApiError.badRequest(message);
  }
}));

/**
 * DELETE /api/v1/question-sets/:id — Archive a custom question set
 */
router.delete('/:id', requireRole('teacher', 'parent', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');

  const setId = parseInt(String(req.params.id), 10);
  if (isNaN(setId)) throw ApiError.badRequest('Invalid set ID');

  try {
    await questionSetService.archiveSet(setId, user.id);
    res.json({ success: true, message: 'Question set archived' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to archive set';
    throw ApiError.badRequest(message);
  }
}));

/**
 * POST /api/v1/question-sets/:id/approve — Approve a parent-created set
 * Only teachers and admins can approve.
 */
router.post('/:id/approve', requireRole('teacher', 'admin'), asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');

  const setId = parseInt(String(req.params.id), 10);
  if (isNaN(setId)) throw ApiError.badRequest('Invalid set ID');

  try {
    const set = await questionSetService.approveSet(setId, user.id);
    res.json({ set, message: 'Question set approved' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to approve set';
    throw ApiError.badRequest(message);
  }
}));

export default router;

