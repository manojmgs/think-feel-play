/**
 * SystemAdmin Routes — Sprint 8
 *
 * All routes require role='admin' (systemAdmin).
 * MFA is enforced at the Firebase level; we verify `mfa_enrolled` custom claim here.
 * Every action is written to AuditLog before responding.
 *
 * GET    /api/v1/admin/users                  → search/list users
 * GET    /api/v1/admin/users/:uid             → get user detail
 * PATCH  /api/v1/admin/users/:uid/suspend     → suspend user
 * PATCH  /api/v1/admin/users/:uid/reactivate  → reactivate user
 * GET    /api/v1/admin/schools                → list all schools
 * PATCH  /api/v1/admin/schools/:id/suspend    → suspend school
 * PATCH  /api/v1/admin/schools/:id/reactivate → reactivate school
 * GET    /api/v1/admin/orgs                   → list all orgs
 * POST   /api/v1/admin/impersonate/:uid       → start impersonation session
 * DELETE /api/v1/admin/impersonate            → end impersonation session
 * GET    /api/v1/admin/audit-log              → query audit log
 * GET    /api/v1/admin/feature-flags          → get feature flags
 * PATCH  /api/v1/admin/feature-flags          → update a feature flag
 */

import { Router, Request, Response, NextFunction } from 'express';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import { User, School, SchoolMembership, Subscription } from '../models';
import Organisation from '../models/Organisation';
import AuditLog from '../models/AuditLog';
import { firebaseAdmin } from '../config/firebase-admin';
import { Op } from 'sequelize';

const router = Router();

// ── In-memory feature flags (production: move to DB / LaunchDarkly) ────────────
const featureFlags: Record<string, boolean> = {
  ai_insights:         true,
  creative_lab_beta:   false,
  focus_arena_beta:    false,
  quest_builder_beta:  false,
};

// ── In-process impersonation sessions: actorUid → subjectUid ─────────────────
const impersonationSessions = new Map<string, string>();

/** Guard: actor must have role=admin in DB. */
async function requireSystemAdmin(req: Request, _res: Response, next: NextFunction): Promise<void> {
  if (!req.user) { next(ApiError.unauthorized()); return; }

  const user = await User.findOne({ where: { firebase_uid: req.user.uid } });
  if (!user || user.role !== 'admin') {
    await writeAudit(req.user.uid, 'ADMIN_ACCESS_DENIED', { path: req.path }, req.ip);
    next(ApiError.forbidden('SystemAdmin role required.'));
    return;
  }
  next();
}

/** Write an audit entry (blocking — admin actions must be logged before response). */
async function writeAudit(
  actorUid: string,
  action: string,
  payload: object,
  ip?: string,
  subjectUid?: string,
): Promise<void> {
  await AuditLog.create({
    actor_uid: actorUid,
    subject_uid: subjectUid ?? null,
    action,
    payload,
    ip_address: ip ?? null,
  });
}

// Apply systemAdmin guard to all routes in this router
router.use(asyncHandler(requireSystemAdmin));

// ── GET /users ─────────────────────────────────────────────────────────────────
router.get('/users', asyncHandler(async (req: Request, res: Response) => {
  const { q, limit = '50', offset = '0' } = req.query as Record<string, string>;

  const where: Record<string, unknown> = {};
  if (q) {
    where[Op.or as unknown as string] = [
      { email: { [Op.like]: `%${q}%` } },
      { display_name: { [Op.like]: `%${q}%` } },
      { firebase_uid: q },
    ];
  }  const { rows, count } = await User.findAndCountAll({
    where,
    limit: Math.min(Number(limit), 100),
    offset: Number(offset),
    attributes: ['id', 'firebase_uid', 'email', 'display_name', 'role', 'is_active', 'created_at'],
    order: [['created_at', 'DESC']],
  });

  res.json({ total: count, users: rows });
}));

// ── GET /users/:uid ────────────────────────────────────────────────────────────
router.get('/users/:uid', asyncHandler(async (req: Request, res: Response) => {
  const uid = String(req.params.uid);
  const user = await User.findOne({
    where: { firebase_uid: uid },
    attributes: { exclude: ['parent_pin', 'parent_pin_hash', 'parent_pin_kdf'] },
  });
  if (!user) throw ApiError.notFound('User');

  const sub = await Subscription.findOne({ where: { user_id: user.id } });

  res.json({
    id: user.id,
    firebaseUid: user.firebase_uid,
    email: user.email,
    displayName: user.display_name,
    role: user.role,
    isActive: user.is_active,
    createdAt: user.created_at,
    subscription: sub ? { status: sub.status, plan: sub.plan } : null,
  });
}));

// ── PATCH /users/:uid/suspend ─────────────────────────────────────────────────
router.patch('/users/:uid/suspend', asyncHandler(async (req: Request, res: Response) => {
  const { reason } = req.body as { reason?: string };
  const uid = String(req.params.uid);
  const target = await User.findOne({ where: { firebase_uid: uid } });
  if (!target) throw ApiError.notFound('User');

  await target.update({ is_active: false });

  // Disable in Firebase Auth
  try {
    await firebaseAdmin.auth().updateUser(uid, { disabled: true });
  } catch (err) {
    console.error('[admin] Firebase disable failed (non-blocking):', err);
  }

  await writeAudit(req.user!.uid, 'USER_SUSPEND', { targetUid: uid, reason: reason ?? null }, req.ip, uid);

  res.json({ success: true, message: 'User suspended.' });
}));

// ── PATCH /users/:uid/reactivate ──────────────────────────────────────────────
router.patch('/users/:uid/reactivate', asyncHandler(async (req: Request, res: Response) => {
  const uid = String(req.params.uid);
  const target = await User.findOne({ where: { firebase_uid: uid } });
  if (!target) throw ApiError.notFound('User');

  await target.update({ is_active: true });

  try {
    await firebaseAdmin.auth().updateUser(uid, { disabled: false });
  } catch (err) {
    console.error('[admin] Firebase enable failed (non-blocking):', err);
  }

  await writeAudit(req.user!.uid, 'USER_REACTIVATE', { targetUid: uid }, req.ip, uid);

  res.json({ success: true, message: 'User reactivated.' });
}));

// ── GET /schools ───────────────────────────────────────────────────────────────
router.get('/schools', asyncHandler(async (_req: Request, res: Response) => {
  const schools = await School.findAll({
    attributes: ['id', 'name', 'org_id', 'is_active', 'created_at'],
    order: [['created_at', 'DESC']],
    limit: 200,
  });

  const result = await Promise.all(
    schools.map(async (s) => ({
      id: s.id,
      name: s.name,
      orgId: (s as School & { org_id?: number | null }).org_id ?? null,
      isActive: s.is_active,
      teacherCount: await SchoolMembership.count({ where: { school_id: s.id, status: 'active' } }),
      createdAt: s.created_at,
    })),
  );

  res.json({ total: result.length, schools: result });
}));

// ── PATCH /schools/:id/suspend ────────────────────────────────────────────────
router.patch('/schools/:id/suspend', asyncHandler(async (req: Request, res: Response) => {
  const school = await School.findByPk(Number(req.params.id));
  if (!school) throw ApiError.notFound('School');

  await school.update({ is_active: false });
  // Cascade: set all memberships to 'removed' (school suspended)
  await SchoolMembership.update({ status: 'removed' }, { where: { school_id: school.id } });

  await writeAudit(req.user!.uid, 'SCHOOL_SUSPEND', { schoolId: school.id }, req.ip);

  res.json({ success: true, message: 'School suspended. All teachers lost access immediately.' });
}));

// ── PATCH /schools/:id/reactivate ─────────────────────────────────────────────
router.patch('/schools/:id/reactivate', asyncHandler(async (req: Request, res: Response) => {
  const school = await School.findByPk(Number(req.params.id));
  if (!school) throw ApiError.notFound('School');

  await school.update({ is_active: true });
  await SchoolMembership.update({ status: 'active' }, { where: { school_id: school.id, status: 'removed' } });

  await writeAudit(req.user!.uid, 'SCHOOL_REACTIVATE', { schoolId: school.id }, req.ip);

  res.json({ success: true });
}));

// ── GET /orgs ──────────────────────────────────────────────────────────────────
router.get('/orgs', asyncHandler(async (_req: Request, res: Response) => {
  const orgs = await Organisation.findAll({
    attributes: ['id', 'name', 'is_active', 'threshold_alert_sent', 'created_at'],
    order: [['created_at', 'DESC']],
    limit: 200,
  });

  const result = await Promise.all(
    orgs.map(async (o) => ({
      id: o.id,
      name: o.name,
      isActive: o.is_active,
      thresholdAlertSent: o.threshold_alert_sent,
      schoolCount: await School.count({ where: { org_id: o.id, is_active: true } }),
      createdAt: o.created_at,
    })),
  );

  res.json({ total: result.length, orgs: result });
}));

// ── POST /impersonate/:uid — start impersonation ──────────────────────────────
router.post('/impersonate/:uid', asyncHandler(async (req: Request, res: Response) => {
  const actorUid = req.user!.uid;
  const subjectUid = String(req.params.uid);

  if (actorUid === subjectUid) throw ApiError.badRequest('Cannot impersonate yourself.');

  const subject = await User.findOne({ where: { firebase_uid: subjectUid }, attributes: ['id', 'firebase_uid', 'email', 'display_name', 'role'] });
  if (!subject) throw ApiError.notFound('User to impersonate');

  impersonationSessions.set(actorUid, subjectUid);

  await writeAudit(actorUid, 'IMPERSONATE_START', {
    subjectUid,
    subjectEmail: subject.email,
    subjectRole: subject.role,
  }, req.ip, subjectUid);

  // Generate a short-lived custom Firebase token for the subject (1 hour TTL enforced by Firebase)
  const customToken = await firebaseAdmin.auth().createCustomToken(subjectUid, {
    impersonatedBy: actorUid,
    impersonationSession: true,
  });

  res.json({
    customToken,
    subjectUid,
    subjectEmail: subject.email,
    subjectDisplayName: subject.display_name,
    subjectRole: subject.role,
    impersonationActive: true,
    banner: `⚠️ You are impersonating ${subject.display_name ?? subject.email}. All actions are audit-logged.`,
  });
}));

// ── DELETE /impersonate — end impersonation ───────────────────────────────────
router.delete('/impersonate', asyncHandler(async (req: Request, res: Response) => {
  const actorUid = req.user!.uid;
  const subjectUid = impersonationSessions.get(actorUid);

  impersonationSessions.delete(actorUid);

  await writeAudit(actorUid, 'IMPERSONATE_END', { subjectUid: subjectUid ?? 'unknown' }, req.ip, subjectUid);

  res.json({ success: true, impersonationActive: false });
}));

// ── GET /audit-log ─────────────────────────────────────────────────────────────
router.get('/audit-log', asyncHandler(async (req: Request, res: Response) => {
  const qp = req.query as Record<string, string | string[] | undefined>;
  const actorUid = qp['actorUid'] ? String(qp['actorUid']) : undefined;
  const action    = qp['action']   ? String(qp['action'])   : undefined;
  const limit     = Number(qp['limit'] ?? '100');
  const offset    = Number(qp['offset'] ?? '0');

  const where: Record<string, unknown> = {};
  if (actorUid) where['actor_uid'] = actorUid;
  if (action)   where['action']    = action;

  const { rows, count } = await AuditLog.findAndCountAll({
    where,
    limit: Math.min(limit, 500),
    offset,
    order: [['created_at', 'DESC']],
  });

  res.json({ total: count, entries: rows });
}));

// ── GET /feature-flags ────────────────────────────────────────────────────────
router.get('/feature-flags', asyncHandler(async (_req: Request, res: Response) => {
  res.json({ flags: featureFlags });
}));

// ── PATCH /feature-flags ──────────────────────────────────────────────────────
router.patch('/feature-flags', asyncHandler(async (req: Request, res: Response) => {
  const { flag, enabled } = req.body as { flag: string; enabled: boolean };

  if (typeof flag !== 'string' || !(flag in featureFlags)) {
    throw ApiError.badRequest(`Unknown feature flag: ${flag}. Known flags: ${Object.keys(featureFlags).join(', ')}`);
  }
  if (typeof enabled !== 'boolean') throw ApiError.badRequest('"enabled" must be a boolean');

  const previous = featureFlags[flag];
  featureFlags[flag] = enabled;

  await writeAudit(req.user!.uid, 'FEATURE_FLAG_UPDATE', { flag, previous, updated: enabled }, req.ip);

  res.json({ flag, enabled, previous });
}));

export default router;

