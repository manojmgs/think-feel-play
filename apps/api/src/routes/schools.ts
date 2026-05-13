/**
 * School Routes — Sprint 6
 *
 * POST   /api/v1/schools                         → create school (SchoolAdmin)
 * GET    /api/v1/schools/me                       → get my school
 * GET    /api/v1/schools/validate-code/:code      → validate teacher invite code (public)
 * POST   /api/v1/schools/join                     → teacher joins school via invite code
 * PATCH  /api/v1/schools/parent-benefit           → toggle staff parent benefit
 * POST   /api/v1/schools/invite-code/regenerate   → regenerate invite code
 * GET    /api/v1/schools/dashboard                → cross-class heatmap (SchoolAdmin)
 */

import { Router, Request, Response } from 'express';
import { randomBytes } from 'crypto';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { User, Profile, GameSession } from '../models';
import School from '../models/School';
import SchoolMembership from '../models/SchoolMembership';
import Subscription from '../models/Subscription';
import { sequelize } from '../config/database';

const router = Router();

/** Generate a 6-char uppercase alphanumeric code. */
function generateInviteCode(): string {
  return randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
}

// ── POST / — create school ────────────────────────────────────────────────────
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const { name, countryCode } = req.body as { name: string; countryCode?: string };
  if (!name?.trim()) throw ApiError.badRequest('School name is required');

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  // Ensure no duplicate school for this admin
  const existing = await School.findOne({ where: { admin_user_id: user.id, is_active: true } });
  if (existing) {
    res.status(200).json({ id: existing.id, name: existing.name, inviteCode: existing.invite_code });
    return;
  }

  const transaction = await sequelize.transaction();
  try {
    const inviteCode = generateInviteCode();
    const school = await School.create({
      admin_user_id: user.id,
      name: name.trim(),
      country_code: countryCode ?? null,
      invite_code: inviteCode,
      staff_parent_benefit_enabled: false,
    }, { transaction });

    // Admin is also a member with schoolAdmin role — add membership record
    await SchoolMembership.create({
      school_id: school.id,
      teacher_user_id: user.id,
      status: 'active',
      parent_benefit_granted: false,
    }, { transaction });

    await transaction.commit();
    res.status(201).json({ id: school.id, name: school.name, inviteCode: school.invite_code });
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}));

// ── GET /me — get school for current admin ─────────────────────────────────
router.get('/me', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  const school = await School.findOne({ where: { admin_user_id: user.id, is_active: true } });
  if (!school) throw ApiError.notFound('No school found for this admin. Please create one first.');

  const teacherCount = await SchoolMembership.count({ where: { school_id: school.id, status: 'active' } });

  // Count students across all teachers in this school
  const memberRows = await SchoolMembership.findAll({
    where: { school_id: school.id, status: 'active' },
    attributes: ['teacher_user_id'],
  });
  const teacherIds = memberRows.map((m) => m.teacher_user_id);
  let studentCount = 0;
      if (teacherIds.length > 0) {
        studentCount = await Profile.count({
          where: { user_id: teacherIds },
          distinct: true,
          col: 'id',
        });
      }

  res.json({
    id: school.id,
    name: school.name,
    inviteCode: school.invite_code,
    staffParentBenefitEnabled: school.staff_parent_benefit_enabled,
    teacherCount,
    studentCount,
  });
}));

// ── GET /validate-code/:code ───────────────────────────────────────────────
router.get('/validate-code/:code', asyncHandler(async (req: Request, res: Response) => {
  const code = String(req.params.code);
  if (!code || code.length !== 6 || !/^[A-Z0-9]{6}$/.test(code.toUpperCase())) {
    res.json({ valid: false });
    return;
  }

  const school = await School.findOne({
    where: { invite_code: code.toUpperCase(), is_active: true },
  });

  if (!school) {
    res.json({ valid: false });
    return;
  }

  res.json({ valid: true, schoolName: school.name, schoolId: school.id });
}));

// ── POST /join ─────────────────────────────────────────────────────────────
router.post('/join', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const { inviteCode } = req.body as { inviteCode: string };
  if (!inviteCode?.trim()) throw ApiError.badRequest('Invite code is required');

  const normalised = inviteCode.trim().toUpperCase();
  if (normalised.length !== 6 || !/^[A-Z0-9]{6}$/.test(normalised)) {
    throw ApiError.badRequest('School code must be exactly 6 alphanumeric characters');
  }

  const school = await School.findOne({ where: { invite_code: normalised, is_active: true } });
  if (!school) throw ApiError.notFound('School code not found. Check with your SchoolAdmin.');

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  // Idempotent — re-activate if already a member
  const [membership, created] = await SchoolMembership.findOrCreate({
    where: { school_id: school.id, teacher_user_id: user.id },
    defaults: {
      school_id: school.id,
      teacher_user_id: user.id,
      status: 'active',
      parent_benefit_granted: school.staff_parent_benefit_enabled,
      joined_at: new Date(),
    },
  });

  if (!created && membership.status !== 'active') {
    await membership.update({ status: 'active', joined_at: new Date() });
  }

  // If school has parent benefit enabled, grant it immediately
  if (school.staff_parent_benefit_enabled && !membership.parent_benefit_granted) {
    await membership.update({ parent_benefit_granted: true });
  }

  res.status(created ? 201 : 200).json({
    success: true,
    schoolId: school.id,
    schoolName: school.name,
  });
}));

// ── PATCH /parent-benefit ──────────────────────────────────────────────────
router.patch('/parent-benefit', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const { enabled } = req.body as { enabled: boolean };
  if (typeof enabled !== 'boolean') throw ApiError.badRequest('"enabled" must be a boolean');

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  const school = await School.findOne({ where: { admin_user_id: user.id, is_active: true } });
  if (!school) throw ApiError.notFound('No school found. Only SchoolAdmin can update this setting.');

  await school.update({ staff_parent_benefit_enabled: enabled });

  // Propagate to all active memberships
  await SchoolMembership.update(
    { parent_benefit_granted: enabled },
    { where: { school_id: school.id, status: 'active' } },
  );

  // Update subscription addons for each teacher
  if (enabled) {
    const members = await SchoolMembership.findAll({ where: { school_id: school.id, status: 'active' } });
    for (const m of members) {
      const sub = await Subscription.findOne({ where: { user_id: m.teacher_user_id } });
      if (sub) {
        const addons = Object.assign({}, sub.addons as object ?? {}, { parentAddon: true, childSlots: 3 });
        await sub.update({ addons });
      }
    }
  }

  res.json({ success: true, staffParentBenefitEnabled: enabled });
}));

// ── POST /invite-code/regenerate ───────────────────────────────────────────
router.post('/invite-code/regenerate', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  const school = await School.findOne({ where: { admin_user_id: user.id, is_active: true } });
  if (!school) throw ApiError.notFound('School not found');

  const newCode = generateInviteCode();
  await school.update({ invite_code: newCode });

  res.json({ inviteCode: newCode });
}));

// ── GET /dashboard — cross-class heatmap ─────────────────────────────────
router.get('/dashboard', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  const school = await School.findOne({ where: { admin_user_id: user.id, is_active: true } });
  if (!school) throw ApiError.notFound('School not found');

  const memberships = await SchoolMembership.findAll({
    where: { school_id: school.id, status: 'active' },
    include: [{ model: User, as: 'teacher', attributes: ['id', 'display_name'] }],
  });

  const classes = await Promise.all(
    memberships.map(async (m) => {
      const teacher = m as SchoolMembership & { teacher?: { id: number; display_name: string | null } };
      const teacherUser = teacher.teacher;
      const profiles = await Profile.findAll({
        where: { user_id: m.teacher_user_id, is_active: true },
        attributes: ['id'],
      });
      const profileIds = profiles.map((p) => (p as Pick<typeof p, 'id'>).id);

      let avgQualityRank = 0;
      let skills: string[] = [];

      if (profileIds.length > 0) {
        const sessions = await GameSession.findAll({
          where: { profile_id: profileIds },
          attributes: ['game_type', 'score'],
          limit: 200,
          order: [['created_at', 'DESC']],
        });
        const scores = sessions
          .map((s) => (s as { score?: number }).score ?? 0)
          .filter((s) => s > 0);
        avgQualityRank = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
        skills = [...new Set(sessions.map((s) => (s as { game_type?: string }).game_type ?? '').filter(Boolean))];
      }

      return {
        teacherId: m.teacher_user_id,
        teacherName: teacherUser?.display_name ?? 'Unknown',
        studentCount: profileIds.length,
        avgQualityRank: Math.round(avgQualityRank * 100) / 100,
        skills,
      };
    }),
  );

  res.json({ schoolId: school.id, schoolName: school.name, classes });
}));

export default router;

