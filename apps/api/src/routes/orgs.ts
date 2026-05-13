/**
 * Org Admin Routes — Sprint 7
 *
 * POST  /api/v1/orgs                        → create org (OrgAdmin)
 * GET   /api/v1/orgs/me                     → get my org + schools summary
 * GET   /api/v1/orgs/me/schools             → list all schools in org
 * GET   /api/v1/orgs/me/schools/:schoolId   → drill into one school (SchoolAdmin view)
 * POST  /api/v1/orgs/me/schools/:schoolId/assign  → assign school to this org
 * GET   /api/v1/orgs/me/billing             → org-level billing summary
 *
 * Security rules:
 *   - All queries scoped by org_id === actor's org. Cross-org → 403 + AuditLog entry.
 *   - OrgAdmin CANNOT impersonate users (405 Method Not Allowed).
 */

import { Router, Request, Response } from 'express';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { User, School, SchoolMembership, Profile, GameSession, Subscription } from '../models';
import Organisation from '../models/Organisation';
import AuditLog from '../models/AuditLog';
import { Op } from 'sequelize';

const router = Router();

/** Resolve the Organisation owned by the current user, throw 403 if not OrgAdmin. */
async function resolveOrgForActor(uid: string): Promise<Organisation> {
  const user = await User.findOne({ where: { firebase_uid: uid } });
  if (!user) throw ApiError.notFound('User not found');

  const org = await Organisation.findOne({ where: { admin_user_id: user.id, is_active: true } });
  if (!org) throw ApiError.forbidden('Only an OrgAdmin with an active organisation can access this resource.');

  return org;
}

/** Write an audit entry (fire-and-forget — never block the request). */
async function audit(actorUid: string, action: string, payload: object, ip?: string): Promise<void> {
  try {
    await AuditLog.create({ actor_uid: actorUid, action, payload, ip_address: ip ?? null });
  } catch (err) {
    console.error('[org/audit] Failed to write audit log (non-blocking):', err);
  }
}

// ── POST / — create org ───────────────────────────────────────────────────────
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const { name, countryCode } = req.body as { name: string; countryCode?: string };
  if (!name?.trim()) throw ApiError.badRequest('Organisation name is required');

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user) throw ApiError.notFound('User not found');

  // Idempotent — return existing if already exists
  const existing = await Organisation.findOne({ where: { admin_user_id: user.id, is_active: true } });
  if (existing) {
    res.status(200).json({ id: existing.id, name: existing.name });
    return;
  }

  const org = await Organisation.create({
    admin_user_id: user.id,
    name: name.trim(),
    country_code: countryCode ?? null,
  });

  await audit(req.user.uid, 'ORG_CREATE', { orgId: org.id, name: org.name }, req.ip);

  res.status(201).json({ id: org.id, name: org.name });
}));

// ── GET /me — my org summary ─────────────────────────────────────────────────
router.get('/me', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const org = await resolveOrgForActor(req.user.uid);

  const schools = await School.findAll({
    where: { org_id: org.id, is_active: true },
    attributes: ['id', 'name', 'invite_code', 'staff_parent_benefit_enabled'],
  });

  // Aggregate metrics
  let totalTeachers = 0;
  let totalStudents = 0;

  for (const school of schools) {
    const teacherCount = await SchoolMembership.count({ where: { school_id: school.id, status: 'active' } });
    totalTeachers += teacherCount;

    const memberRows = await SchoolMembership.findAll({
      where: { school_id: school.id, status: 'active' },
      attributes: ['teacher_user_id'],
    });
    const teacherIds = memberRows.map((m) => m.teacher_user_id);
    if (teacherIds.length > 0) {
      const studentCount = await Profile.count({ where: { user_id: teacherIds } });
      totalStudents += studentCount;
    }
  }

  // Fire threshold alert when 5+ teachers or 100+ students (once only)
  if (!org.threshold_alert_sent && (totalTeachers >= 5 || totalStudents >= 100)) {
    await org.update({ threshold_alert_sent: true });
    await audit(req.user.uid, 'ORG_THRESHOLD_REACHED', {
      orgId: org.id, totalTeachers, totalStudents,
    });
    // In production this would fire an internal Slack/email alert
    console.info(`[org] 🔔 Threshold reached for org ${org.id} — teachers:${totalTeachers} students:${totalStudents}`);
  }

  res.json({
    id: org.id,
    name: org.name,
    schoolCount: schools.length,
    totalTeachers,
    totalStudents,
    thresholdAlertSent: org.threshold_alert_sent,
    schools: schools.map((s) => ({ id: s.id, name: s.name })),
  });
}));

// ── GET /me/schools — all schools in org ─────────────────────────────────────
router.get('/me/schools', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const org = await resolveOrgForActor(req.user.uid);

  const schools = await School.findAll({ where: { org_id: org.id, is_active: true } });

  const result = await Promise.all(
    schools.map(async (school) => {
      const teacherCount = await SchoolMembership.count({ where: { school_id: school.id, status: 'active' } });

      const memberRows = await SchoolMembership.findAll({
        where: { school_id: school.id, status: 'active' },
        attributes: ['teacher_user_id'],
      });
      const teacherIds = memberRows.map((m) => m.teacher_user_id);
      let studentCount = 0;
      let avgQualityRank = 0;
      let activeSkills: string[] = [];

      if (teacherIds.length > 0) {
        const profiles = await Profile.findAll({ where: { user_id: teacherIds, is_active: true }, attributes: ['id'] });
        const profileIds = profiles.map((p) => (p as { id: number }).id);
        studentCount = profileIds.length;

        if (profileIds.length > 0) {
          const sessions = await GameSession.findAll({
            where: { profile_id: profileIds },
            attributes: ['game_type', 'score'],
            limit: 300,
            order: [['created_at', 'DESC']],
          });
          const scores = sessions.map((s) => (s as { score?: number }).score ?? 0).filter((s) => s > 0);
          avgQualityRank = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
          activeSkills = [...new Set(sessions.map((s) => (s as { game_type?: string }).game_type ?? '').filter(Boolean))];
        }
      }

      return {
        id: school.id,
        name: school.name,
        teacherCount,
        studentCount,
        avgQualityRank: Math.round(avgQualityRank * 100) / 100,
        activeSkills,
        staffParentBenefitEnabled: school.staff_parent_benefit_enabled,
      };
    }),
  );

  res.json({ orgId: org.id, orgName: org.name, schools: result });
}));

// ── GET /me/schools/:schoolId — drill into one school ─────────────────────────
router.get('/me/schools/:schoolId', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const org = await resolveOrgForActor(req.user.uid);

  const schoolId = Number(String(req.params.schoolId));
  if (isNaN(schoolId)) throw ApiError.badRequest('Invalid school ID');

  const school = await School.findOne({ where: { id: schoolId, org_id: org.id, is_active: true } });
  if (!school) {
    // Cross-org attempt — log and 403
    await audit(req.user.uid, 'CROSS_ORG_ACCESS_ATTEMPT', {
      orgId: org.id,
      requestedSchoolId: schoolId,
    }, req.ip);
    throw ApiError.forbidden('You do not have access to this school.');
  }

  const memberships = await SchoolMembership.findAll({
    where: { school_id: school.id, status: 'active' },
    include: [{ model: User, as: 'teacher', attributes: ['id', 'display_name', 'email'] }],
  });

  type TeacherUser = { id: number; display_name: string | null; email: string | null };

  const classes = await Promise.all(
    memberships.map(async (m) => {
      const teacher = (m as SchoolMembership & { teacher?: TeacherUser }).teacher;
      const profiles = await Profile.findAll({
        where: { user_id: m.teacher_user_id, is_active: true },
        attributes: ['id'],
      });
      return {
        teacherId: m.teacher_user_id,
        teacherName: teacher?.display_name ?? 'Unknown',
        teacherEmail: teacher?.email ?? null,
        studentCount: profiles.length,
        parentBenefitGranted: m.parent_benefit_granted,
      };
    }),
  );

  res.json({
    id: school.id,
    name: school.name,
    inviteCode: school.invite_code,
    staffParentBenefitEnabled: school.staff_parent_benefit_enabled,
    classes,
  });
}));

// ── POST /me/schools/:schoolId/assign — pull an existing school into this org ──
router.post('/me/schools/:schoolId/assign', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const org = await resolveOrgForActor(req.user.uid);

  const schoolId = Number(String(req.params.schoolId));
  if (isNaN(schoolId)) throw ApiError.badRequest('Invalid school ID');

  const school = await School.findOne({ where: { id: schoolId, is_active: true } });
  if (!school) throw ApiError.notFound('School');

  // Prevent cross-org reassignment without explicit confirmation
  if (school.org_id !== null && school.org_id !== org.id) {
    await audit(req.user.uid, 'CROSS_ORG_REASSIGN_ATTEMPT', { schoolId, existingOrgId: school.org_id, targetOrgId: org.id }, req.ip);
    throw ApiError.forbidden('This school belongs to another organisation.');
  }

  await school.update({ org_id: org.id });
  await audit(req.user.uid, 'SCHOOL_ASSIGNED_TO_ORG', { schoolId, orgId: org.id }, req.ip);

  res.json({ success: true, schoolId, orgId: org.id });
}));

// ── GET /me/billing — org billing summary ─────────────────────────────────────
router.get('/me/billing', asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const org = await resolveOrgForActor(req.user.uid);

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  const sub = user ? await Subscription.findOne({ where: { user_id: user.id } }) : null;

  const schoolCount = await School.count({ where: { org_id: org.id, is_active: true } });

  // Count all teachers across all schools
  const schoolRows = await School.findAll({ where: { org_id: org.id, is_active: true }, attributes: ['id'] });
  const schoolIds = schoolRows.map((s) => (s as { id: number }).id);
  const totalTeachers = schoolIds.length
    ? await SchoolMembership.count({ where: { school_id: schoolIds, status: 'active' } })
    : 0;

  res.json({
    orgId: org.id,
    orgName: org.name,
    schoolCount,
    totalTeachers,
    subscription: sub
      ? { status: sub.status, plan: sub.plan, expiresAt: sub.expires_at?.toISOString() ?? null }
      : { status: 'free', plan: 'free', expiresAt: null },
  });
}));

// ── Block OrgAdmin impersonation attempts ─────────────────────────────────────
router.all('/impersonate*', (_req: Request, res: Response) => {
  res.status(405).json({ error: 'Method Not Allowed', message: 'OrgAdmin cannot impersonate users.' });
});

export default router;

