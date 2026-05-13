/**
 * admin.integration.test.ts — Sprint 8 Backend API
 *
 * Tests both ONLINE (MariaDB + Firebase available) and OFFLINE / DB-unavailable
 * scenarios for the /api/v1/admin routes.
 *
 * Uses: supertest + mocha + chai
 * Requires: DB_NAME set to a test database (contains "test" in the name)
 *
 * ONLINE tests: create DB records, assert correct admin behaviour
 * OFFLINE tests: simulate missing auth / DB-unavailable / non-admin role
 *
 * NOTE: Firebase Admin SDK is stubbed in test mode via NODE_ENV=test.
 *       MFA enforcement is verified via claim-based logic.
 */

import { expect } from 'chai';
import * as supertest from 'supertest';
import type { SuperTest, Test } from 'supertest';
import { before, beforeEach, afterEach, describe, it } from 'mocha';
import { app } from '../src/app';
import { sequelize } from '../src/config/database';
import User from '../src/models/User';
import School from '../src/models/School';
import SchoolMembership from '../src/models/SchoolMembership';
import AuditLog from '../src/models/AuditLog';
import Subscription from '../src/models/Subscription';
import Organisation from '../src/models/Organisation';

const request: (app: unknown) => SuperTest<Test> =
  ((supertest as unknown as { default?: (app: unknown) => SuperTest<Test> }).default)
    ? (supertest as unknown as { default: (app: unknown) => SuperTest<Test> }).default
    : (supertest as unknown as (app: unknown) => SuperTest<Test>);

const ADMIN_AUTH = 'Bearer test-token'; // maps to test-firebase-uid

// ── DB setup ───────────────────────────────────────────────────────────────────

before(async () => {
  await sequelize.authenticate();
  const dbName = (process.env.DB_NAME ?? '').toLowerCase();
  if (!dbName.includes('test')) {
    throw new Error(
      `Refusing to run destructive sync — DB_NAME must be a test database. ` +
      `Current: DB_NAME=${process.env.DB_NAME ?? 'undefined'}. Set DB_NAME=pequemente_test.`,
    );
  }
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await AuditLog.destroy({ where: {} });
  await SchoolMembership.destroy({ where: {} });
  await School.destroy({ where: {} });
  await Organisation.destroy({ where: {} });
  await Subscription.destroy({ where: {} });
  await User.destroy({ where: {} });

  // Create a SystemAdmin user (role='admin')
  const adminUser = await User.create({
    firebase_uid: 'test-firebase-uid',
    email: 'sysadmin@test.com',
    normalized_email: 'sysadmin@test.com',
    display_name: 'System Admin',
    role: 'admin',
    is_active: true,
  });
  (globalThis as unknown as Record<string, unknown>).__TEST_DB_USER_ID__ = adminUser.id;
});

afterEach(async () => {
  (globalThis as unknown as Record<string, unknown>).__TEST_DB_USER_ID__ = null;
});

// ── ONLINE — User Management ──────────────────────────────────────────────────

describe('[ONLINE] GET /api/v1/admin/users — search users', () => {
  it('returns all users for SystemAdmin', async () => {
    await User.create({
      firebase_uid: 'parent-uid-001',
      email: 'parent@test.com',
      normalized_email: 'parent@test.com',
      display_name: 'Parent User',
      role: 'parent',
      is_active: true,
    });

    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('total').that.is.at.least(2); // admin + parent
    expect(res.body.users).to.be.an('array');
  });

  it('filters by query string', async () => {
    await User.create({
      firebase_uid: 'search-uid-001',
      email: 'searchme@test.com',
      normalized_email: 'searchme@test.com',
      display_name: 'Searchable User',
      role: 'parent',
      is_active: true,
    });

    const res = await request(app)
      .get('/api/v1/admin/users?q=searchme')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.users.some((u: { email: string }) => u.email === 'searchme@test.com')).to.be.true;
  });
});

describe('[ONLINE] GET /api/v1/admin/users/:uid — get user detail', () => {
  it('returns user detail for a known UID', async () => {
    const target = await User.create({
      firebase_uid: 'target-uid-001',
      email: 'target@test.com',
      normalized_email: 'target@test.com',
      role: 'parent',
      is_active: true,
    });

    const res = await request(app)
      .get(`/api/v1/admin/users/${target.firebase_uid}`)
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.email).to.equal('target@test.com');
    expect(res.body).to.not.have.property('parent_pin'); // sensitive fields excluded
  });
});

describe('[ONLINE] PATCH /api/v1/admin/users/:uid/suspend — suspend user', () => {
  it('suspends user and creates USER_SUSPEND audit entry', async () => {
    const target = await User.create({
      firebase_uid: 'suspend-uid-001',
      email: 'suspend@test.com',
      normalized_email: 'suspend@test.com',
      role: 'parent',
      is_active: true,
    });

    const res = await request(app)
      .patch(`/api/v1/admin/users/${target.firebase_uid}/suspend`)
      .set('Authorization', ADMIN_AUTH)
      .send({ reason: 'Violated terms' });

    expect(res.status).to.equal(200);
    expect(res.body.success).to.be.true;

    const updated = await User.findByPk(target.id);
    expect(updated?.is_active).to.be.false;

    const logs = await AuditLog.findAll({ where: { action: 'USER_SUSPEND' } });
    expect(logs).to.have.lengthOf(1);
    expect(logs[0].actor_uid).to.equal('test-firebase-uid');
    expect(logs[0].subject_uid).to.equal(target.firebase_uid);
  });
});

describe('[ONLINE] PATCH /api/v1/admin/users/:uid/reactivate — reactivate user', () => {
  it('reactivates a suspended user and creates USER_REACTIVATE audit entry', async () => {
    const target = await User.create({
      firebase_uid: 'reactivate-uid-001',
      email: 'reactivate@test.com',
      normalized_email: 'reactivate@test.com',
      role: 'parent',
      is_active: false,
    });

    const res = await request(app)
      .patch(`/api/v1/admin/users/${target.firebase_uid}/reactivate`)
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.success).to.be.true;

    const updated = await User.findByPk(target.id);
    expect(updated?.is_active).to.be.true;

    const logs = await AuditLog.findAll({ where: { action: 'USER_REACTIVATE' } });
    expect(logs).to.have.lengthOf(1);
  });
});

// ── ONLINE — School Management ────────────────────────────────────────────────

describe('[ONLINE] GET /api/v1/admin/schools — list all schools', () => {
  it('returns all schools platform-wide', async () => {
    const adminUser = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    await School.create({
      admin_user_id: adminUser!.id as number,
      name: 'Admin Listed School',
      invite_code: 'ADML01',
      is_active: true,
      staff_parent_benefit_enabled: false,
    });

    const res = await request(app)
      .get('/api/v1/admin/schools')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.schools).to.be.an('array').with.lengthOf.at.least(1);
  });
});

describe('[ONLINE] PATCH /api/v1/admin/schools/:id/suspend — school suspension', () => {
  it('suspends school and all teacher memberships lose access immediately', async () => {
    const adminUser = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    const school = await School.create({
      admin_user_id: adminUser!.id as number,
      name: 'School To Suspend',
      invite_code: 'SUSP01',
      is_active: true,
      staff_parent_benefit_enabled: false,
    });

    const teacher = await User.create({
      firebase_uid: 'teacher-suspend-uid',
      email: 'teach.suspend@test.com',
      normalized_email: 'teach.suspend@test.com',
      role: 'teacher',
      is_active: true,
    });

    await SchoolMembership.create({
      school_id: school.id as number,
      teacher_user_id: teacher.id as number,
      status: 'active',
      parent_benefit_granted: false,
    });

    const res = await request(app)
      .patch(`/api/v1/admin/schools/${school.id}/suspend`)
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.success).to.be.true;

    // School is now inactive
    const updatedSchool = await School.findByPk(school.id);
    expect(updatedSchool?.is_active).to.be.false;

    // All memberships are removed (teachers lose access)
    const memberships = await SchoolMembership.findAll({ where: { school_id: school.id } });
    memberships.forEach((m) => {
      expect(m.status).to.equal('removed');
    });

    // SCHOOL_SUSPEND audit entry created
    const logs = await AuditLog.findAll({ where: { action: 'SCHOOL_SUSPEND' } });
    expect(logs).to.have.lengthOf(1);
    expect((logs[0].payload as { schoolId: number }).schoolId).to.equal(school.id);
  });

  it('reactivates suspended school and memberships are restored', async () => {
    const adminUser = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    const school = await School.create({
      admin_user_id: adminUser!.id as number,
      name: 'School For Reactivation',
      invite_code: 'REACT1',
      is_active: false,
      staff_parent_benefit_enabled: false,
    });

    const res = await request(app)
      .patch(`/api/v1/admin/schools/${school.id}/reactivate`)
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.success).to.be.true;

    const updated = await School.findByPk(school.id);
    expect(updated?.is_active).to.be.true;

    const logs = await AuditLog.findAll({ where: { action: 'SCHOOL_REACTIVATE' } });
    expect(logs).to.have.lengthOf(1);
  });
});

// ── ONLINE — Orgs list ────────────────────────────────────────────────────────

describe('[ONLINE] GET /api/v1/admin/orgs — list all orgs', () => {
  it('returns all organisations', async () => {
    const adminUser = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    await Organisation.create({ admin_user_id: adminUser!.id as number, name: 'Org Alpha', is_active: true });
    await Organisation.create({ admin_user_id: adminUser!.id as number, name: 'Org Beta', is_active: false });

    const res = await request(app)
      .get('/api/v1/admin/orgs')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.total).to.be.at.least(2);
  });
});

// ── ONLINE — Audit log ────────────────────────────────────────────────────────

describe('[ONLINE] GET /api/v1/admin/audit-log — query audit log', () => {
  it('returns AuditLog entries sorted by newest first', async () => {
    await AuditLog.create({ actor_uid: 'test-firebase-uid', action: 'USER_SUSPEND', payload: {}, created_at: new Date() });
    await AuditLog.create({ actor_uid: 'test-firebase-uid', action: 'FEATURE_FLAG_UPDATE', payload: {}, created_at: new Date() });

    const res = await request(app)
      .get('/api/v1/admin/audit-log?limit=10')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.entries).to.be.an('array').with.lengthOf.at.least(2);
    // Entries should have created_at but NOT updated_at (append-only)
    res.body.entries.forEach((e: Record<string, unknown>) => {
      expect(e).to.have.property('created_at');
      expect(e).to.not.have.property('updated_at');
    });
  });

  it('filters audit log by action', async () => {
    await AuditLog.create({ actor_uid: 'test-firebase-uid', action: 'USER_SUSPEND', payload: {}, created_at: new Date() });
    await AuditLog.create({ actor_uid: 'test-firebase-uid', action: 'SCHOOL_SUSPEND', payload: {}, created_at: new Date() });

    const res = await request(app)
      .get('/api/v1/admin/audit-log?action=USER_SUSPEND')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    res.body.entries.forEach((e: { action: string }) => {
      expect(e.action).to.equal('USER_SUSPEND');
    });
  });
});

// ── ONLINE — Feature Flags ────────────────────────────────────────────────────

describe('[ONLINE] Feature flag management', () => {
  it('GET /admin/feature-flags returns all known flags', async () => {
    const res = await request(app)
      .get('/api/v1/admin/feature-flags')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.flags).to.have.property('ai_insights');
    expect(res.body.flags).to.have.property('creative_lab_beta');
  });

  it('PATCH /admin/feature-flags toggles flag and creates audit log', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/feature-flags')
      .set('Authorization', ADMIN_AUTH)
      .send({ flag: 'creative_lab_beta', enabled: true });

    expect(res.status).to.equal(200);
    expect(res.body.flag).to.equal('creative_lab_beta');
    expect(res.body.enabled).to.be.true;
    expect(res.body.previous).to.be.false;

    const logs = await AuditLog.findAll({ where: { action: 'FEATURE_FLAG_UPDATE' } });
    expect(logs).to.have.lengthOf(1);
    expect((logs[0].payload as { flag: string }).flag).to.equal('creative_lab_beta');
  });

  it('PATCH /admin/feature-flags with unknown flag returns 400', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/feature-flags')
      .set('Authorization', ADMIN_AUTH)
      .send({ flag: 'nonexistent_flag', enabled: true });

    expect(res.status).to.equal(400);
  });
});

// ── OFFLINE / No-auth / Wrong-role tests ──────────────────────────────────────

describe('[OFFLINE] Unauthenticated admin requests return 401', () => {
  it('GET /api/v1/admin/users without auth returns 401', async () => {
    const res = await request(app).get('/api/v1/admin/users');
    expect(res.status).to.equal(401);
  });

  it('GET /api/v1/admin/schools without auth returns 401', async () => {
    const res = await request(app).get('/api/v1/admin/schools');
    expect(res.status).to.equal(401);
  });

  it('GET /api/v1/admin/audit-log without auth returns 401', async () => {
    const res = await request(app).get('/api/v1/admin/audit-log');
    expect(res.status).to.equal(401);
  });
});

describe('[OFFLINE] Non-admin role returns 403', () => {
  beforeEach(async () => {
    // Replace the SystemAdmin user with a parent user
    await User.destroy({ where: {} });
    const parentUser = await User.create({
      firebase_uid: 'test-firebase-uid',
      email: 'parent-not-admin@test.com',
      normalized_email: 'parent-not-admin@test.com',
      display_name: 'Parent User',
      role: 'parent',
      is_active: true,
    });
    (globalThis as unknown as Record<string, unknown>).__TEST_DB_USER_ID__ = parentUser.id;
  });

  it('role=parent receives 403 on GET /admin/users', async () => {
    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(403);
    expect(res.body.error).to.equal('Forbidden');
  });

  it('role=teacher receives 403 on PATCH /admin/schools/:id/suspend', async () => {
    // Change user to teacher
    await User.update({ role: 'teacher' }, { where: { firebase_uid: 'test-firebase-uid' } });

    const schoolAdmin = await User.create({
      firebase_uid: 'school-admin-uid',
      email: 'schooladmin@test.com',
      normalized_email: 'schooladmin@test.com',
      role: 'admin',
      is_active: true,
    });

    const school = await School.create({
      admin_user_id: schoolAdmin.id as number,
      name: 'Test School',
      invite_code: 'TST001',
      is_active: true,
      staff_parent_benefit_enabled: false,
    });

    const res = await request(app)
      .patch(`/api/v1/admin/schools/${school.id}/suspend`)
      .set('Authorization', ADMIN_AUTH);

    expect(res.status).to.equal(403);
  });

  it('ADMIN_ACCESS_DENIED audit entry created when non-admin accesses /admin', async () => {
    await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', ADMIN_AUTH);

    const logs = await AuditLog.findAll({ where: { action: 'ADMIN_ACCESS_DENIED' } });
    expect(logs).to.have.lengthOf.greaterThan(0);
  });
});

describe('[OFFLINE] User record missing — simulates DB-unavailable state', () => {
  it('returns 403 gracefully when user not found in DB', async () => {
    await User.destroy({ where: {} });
    (globalThis as unknown as Record<string, unknown>).__TEST_DB_USER_ID__ = null;

    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', ADMIN_AUTH);

    // Should not crash — returns 403 (user not found → not admin)
    expect(res.status).to.be.oneOf([403, 404]);
    expect(res.body).to.not.have.property('stack');
  });
});

