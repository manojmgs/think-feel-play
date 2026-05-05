/**
 * EQ Questions Route — /api/v1/eq-questions
 *
 * Endpoints:
 *   POST   /           — Create EQ question (teacher/parent/admin)
 *   GET    /           — List own questions (admin sees all with ?all=true)
 *   GET    /pending-approval — Admin only: list draft unapproved questions
 *   GET    /:id        — Get single question
 *   PUT    /:id        — Update (owner if draft, or admin)
 *   DELETE /:id        — Soft delete (archive)
 *   POST   /:id/approve — Admin only: approve question
 *   POST   /:id/reject  — Admin only: reject question (status stays draft, adds reject_reason)
 *
 * NEVER reads or writes: question_history, game_sessions, band_progress.
 * Child progress is affected only when an approved question is played via game engine.
 */

import { Router, Request, Response } from 'express';
import { CustomQuestion, User } from '../models';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { authMiddleware } from '../middleware/authMiddleware';
import crypto from 'crypto';
import { runSmartApproval } from '@pequemente/shared/schemas/smartApprovalEngine';

const router = Router();

// Apply auth to all routes
router.use(authMiddleware);

// ── Helpers ──────────────────────────────────────────────────────────────────

function generateContentHash(data: Record<string, unknown>): string {
  return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0, 64);
}

async function requireUser(req: Request) {
  if (!req.user) throw ApiError.unauthorized();
  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User');
  return user;
}

function resolveCreatorType(role?: string): 'teacher' | 'parent' | 'admin' {
  if (role === 'admin') return 'admin';
  if (role === 'teacherAdmin' || role === 'collegeAdmin') return 'teacher';
  return 'parent';
}

// ── POST / — Create ──────────────────────────────────────────────────────────

router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);

  const {
    ageBand,
    subSkill,
    bloomLevel,
    competencyId,
    difficulty,
    saveAsDraft = false,
    questionData,
  } = req.body;

  if (!ageBand || !subSkill || !bloomLevel || !questionData) {
    throw ApiError.badRequest('ageBand, subSkill, bloomLevel, and questionData are required');
  }

  if (!difficulty) {
    throw ApiError.badRequest('difficulty is required (easy | medium | hard | expert)');
  }

  // Server-side Zod validation — import dynamically to keep this file thin
  // The full Zod schema is in @pequemente/shared; at runtime we do a quick structural check:
  validateEQPayloadStructure({ ageBand, subSkill, bloomLevel, competencyId, questionData });

  const contentHash = generateContentHash(questionData);

  // Deduplication check
  const existing = await CustomQuestion.findOne({ where: { content_hash: contentHash, status: ['active', 'draft'] as any } });
  if (existing) throw ApiError.conflict('A similar EQ question already exists.');

  const creatorType = resolveCreatorType(user.role);
  const isAdmin = creatorType === 'admin';

  // ── Smart Approval Engine ─────────────────────────────────────────────────
  const reviewResult = runSmartApproval(
    { ageBand, subSkill, bloomLevel, competencyId, questionData },
  );

  // Determine final status:
  //   - Admin + not draft + smart check passed → active
  //   - Non-admin + smart check passed → active (auto-approved by engine!)
  //   - Any failure or explicit saveAsDraft → draft / pending
  const autoApproved = reviewResult.approved && !saveAsDraft;
  const finalStatus = autoApproved ? 'active' : 'draft';
  const finalApproved = autoApproved;

  const question = await CustomQuestion.create({
    creator_user_id: user.id,
    creator_type: creatorType,
    game_type: 'think-feel',
    age_group: ageBand,
    difficulty: difficulty as string,
    skill_focus: subSkill,
    question_data: {
      ...questionData,
      bloomLevel,
      competencyId,
      subSkill,
      _autoReview: reviewResult,
    } as Record<string, unknown>,
    content_hash: contentHash,
    status: finalStatus,
    is_approved: finalApproved,
    ...(finalApproved ? { approved_by: user.id, approved_at: new Date() } : {}),
  });

  const message = autoApproved
    ? 'Question auto-approved by Smart Engine and published.'
    : saveAsDraft
      ? 'Question saved as draft.'
      : `Question pending review. ${reviewResult.failures.length} issue(s) found.`;

  res.status(201).json({
    id: question.id,
    status: question.status,
    is_approved: question.is_approved,
    autoReview: reviewResult,
    message,
  });
}));

// ── GET / — List ─────────────────────────────────────────────────────────────

router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);
  const isAdmin = user.role === 'admin';

  const { all, status = 'active', age_group, sub_skill } = req.query;

  const where: Record<string, unknown> = {
    game_type: 'think-feel',
    status,
  };

  if (!isAdmin || all !== 'true') {
    where.creator_user_id = user.id;
  }
  if (age_group) where.age_group = age_group;
  if (sub_skill) where.skill_focus = sub_skill;

  const questions = await CustomQuestion.findAll({
    where,
    order: [['created_at', 'DESC']],
    attributes: ['id', 'creator_type', 'age_group', 'difficulty', 'skill_focus', 'status', 'is_approved', 'created_at', 'updated_at'],
  });

  res.json(questions);
}));

// ── GET /pending-approval — Admin only ───────────────────────────────────────

router.get('/pending-approval', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);
  if (user.role !== 'admin') throw ApiError.forbidden('Admin only');

  const questions = await CustomQuestion.findAll({
    where: {
      game_type: 'think-feel',
      status: 'draft',
      is_approved: false,
    },
    order: [['created_at', 'ASC']],
  });

  res.json(questions);
}));

// ── GET /:id — Single question ────────────────────────────────────────────────

router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);

  const where: Record<string, unknown> = { id: req.params.id, game_type: 'think-feel' };
  if (user.role !== 'admin') where.creator_user_id = user.id;

  const question = await CustomQuestion.findOne({ where });
  if (!question) throw ApiError.notFound('Question');

  res.json(question);
}));

// ── PUT /:id — Update ─────────────────────────────────────────────────────────

router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);

  const where: Record<string, unknown> = { id: req.params.id, game_type: 'think-feel' };
  if (user.role !== 'admin') {
    where.creator_user_id = user.id;
    where.status = 'draft'; // non-admin can only edit drafts
  }

  const question = await CustomQuestion.findOne({ where });
  if (!question) throw ApiError.notFound('Question or permission denied');

  const { questionData, difficulty, ageBand } = req.body;

  const updates: Partial<typeof question._attributes> = {};
  if (questionData) {
    updates.question_data = questionData as Record<string, unknown>;
    updates.content_hash = generateContentHash(questionData);
    updates.is_approved = false; // re-editing resets approval
  }
  if (difficulty) updates.difficulty = difficulty;
  if (ageBand) updates.age_group = ageBand;

  await question.update(updates);
  res.json({ id: question.id, status: question.status, is_approved: question.is_approved });
}));

// ── DELETE /:id — Archive ──────────────────────────────────────────────────────

router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);

  const where: Record<string, unknown> = { id: req.params.id, game_type: 'think-feel' };
  if (user.role !== 'admin') where.creator_user_id = user.id;

  const question = await CustomQuestion.findOne({ where });
  if (!question) throw ApiError.notFound('Question');

  await question.update({ status: 'archived' });
  res.json({ message: 'Question archived.' });
}));

// ── POST /:id/approve — Admin only ────────────────────────────────────────────

router.post('/:id/approve', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);
  if (user.role !== 'admin') throw ApiError.forbidden('Admin only');

  const question = await CustomQuestion.findOne({
    where: { id: req.params.id, game_type: 'think-feel' },
  });
  if (!question) throw ApiError.notFound('Question');

  await question.update({
    status: 'active',
    is_approved: true,
    approved_by: user.id,
    approved_at: new Date(),
  });

  res.json({ id: question.id, status: 'active', is_approved: true });
}));

// ── POST /:id/reject — Admin only ─────────────────────────────────────────────

router.post('/:id/reject', asyncHandler(async (req: Request, res: Response) => {
  const user = await requireUser(req);
  if (user.role !== 'admin') throw ApiError.forbidden('Admin only');

  const question = await CustomQuestion.findOne({
    where: { id: req.params.id, game_type: 'think-feel' },
  });
  if (!question) throw ApiError.notFound('Question');

  const { reason } = req.body;

  // Store rejection reason inside question_data (no schema migration needed)
  await question.update({
    status: 'draft',
    is_approved: false,
    question_data: {
      ...(question.question_data as Record<string, unknown>),
      _rejection: { reason: reason || 'Rejected by admin', rejectedBy: user.id, rejectedAt: new Date() },
    } as Record<string, unknown>,
  });

  res.json({ id: question.id, status: 'draft', is_approved: false, rejection_reason: reason });
}));

// ── Structural validation (lightweight, no Zod dependency here) ──────────────

function validateEQPayloadStructure(payload: Record<string, unknown>) {
  const qd = payload.questionData as Record<string, unknown> | undefined;

  if (!qd) throw ApiError.badRequest('questionData is required');

  const ALLOWED_BLOOM: string[] = ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'];
  if (!ALLOWED_BLOOM.includes(payload.bloomLevel as string)) {
    throw ApiError.badRequest(`Invalid bloomLevel: ${payload.bloomLevel}`);
  }

  const choices = qd.choices as unknown[] | undefined;
  if (!choices || choices.length < 2) {
    throw ApiError.badRequest('At least 2 choices required');
  }

  // Guard: reject any payload containing isCorrect
  const raw = JSON.stringify(payload);
  if (/"isCorrect"/.test(raw)) {
    throw ApiError.badRequest('isCorrect is FORBIDDEN. Use qualityRank (0-3). (MODULE_BIBLE §7)');
  }
}

export default router;


