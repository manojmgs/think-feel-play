/**
 * orgs.integration.test.ts — Sprint 7 Backend API
 *
 * Tests both ONLINE (MariaDB available) and OFFLINE / DB-unavailable scenarios
 * for the /api/v1/orgs routes.
 *
 * Uses: supertest + mocha + chai
 * Requires: DB_NAME set to a test database (contains "test" in the name)
 *
 * ONLINE tests: create DB records, hit real routes, assert responses
 * OFFLINE tests: simulate DB failure by reverting to mock / no record state
 */

import { expect } from 'chai';
import * as supertest from 'supertest';
import type { SuperTest, Test } from 'supertest';
import { before, beforeEach, afterEach, describe, it } from 'mocha';
import { app } from '../src/app';
import { sequelize } from '../src/config/database';
import User from '../src/models/User';
import Organisation from '../src/models/Organisation';
import School from '../src/models/School';
import SchoolMembership from '../src/models/SchoolMembership';
import AuditLog from '../src/models/AuditLog';

const request: (app: unknown) => SuperTest<Test> =
  ((supertest as unknown as { default?: (app: unknown) => SuperTest<Test> }).default)
    ? (supertest as unknown as { default: (app: unknown) => SuperTest<Test> }).default
    : (supertest as unknown as (app: unknown) => SuperTest<Test>);

const AUTH = 'Bearer test-token';

// ── DB setup ───────────────────────────────────────────────────────────────────

before(async () => {
  await sequelize.authenticate();
  const dbName = (process.env.DB_NAME ?? '').toLowerCase();
  if (!dbName.includes('test')) {
    throw new Error(
      `Refusing to run destructive sync — DB_NAME must be a dedicated test database. ` +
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
  await User.destroy({ where: {} });

  // Register the test user ID so the test-token auth bypass can look it up
  const u = await User.create({
    firebase_uid: 'test-firebase-uid',
    email: 'orgadmin@test.com',
    normalized_email: 'orgadmin@test.com',
    display_name: 'Org Admin Test',
    role: 'admin',
    is_active: true,
  });
  (globalThis as unknown as Record<string, unknown>).__TEST_DB_USER_ID__ = u.id;
});

afterEach(async () => {
  (globalThis as unknown as Record<string, unknown>).__TEST_DB_USER_ID__ = null;
});

// ── ONLINE tests ──────────────────────────────────────────────────────────────

describe('[ONLINE] GET /api/v1/orgs/me — org summary', () => {
  it('returns 403 when user has no org', async () => {
    const res = await request(app)
      .get('/api/v1/orgs/me')
      .set('Authorization', AUTH);

    expect(res.status).to.equal(403);
    expect(res.body.error).to.equal('Forbidden');
  });

  it('returns org summary when org exists', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    const org = await Organisation.create({
      admin_user_id: user!.id as number,
      name: 'Integration Test Org',
      is_active: true,
    });

    const res = await request(app)
      .get('/api/v1/orgs/me')
      .set('Authorization', AUTH);

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('id', org.id);
    expect(res.body).to.have.property('name', 'Integration Test Org');
    expect(res.body).to.have.property('schoolCount', 0);
    expect(res.body).to.have.property('totalTeachers', 0);
    expect(res.body).to.have.property('totalStudents', 0);
    expect(res.body).to.have.property('thresholdAlertSent', false);
  });
});

describe('[ONLINE] POST /api/v1/orgs — create org', () => {
  it('creates org and returns id + name', async () => {
    const res = await request(app)
      .post('/api/v1/orgs')
      .set('Authorization', AUTH)
      .send({ name: 'Brand New Org', countryCode: 'GB' });

    expect(res.status).to.be.oneOf([200, 201]);
    expect(res.body).to.have.property('id');
    expect(res.body).to.have.property('name', 'Brand New Org');
  });

  it('is idempotent — second POST returns existing org', async () => {
    await request(app)
      .post('/api/v1/orgs')
      .set('Authorization', AUTH)
      .send({ name: 'Idempotent Org' });

    const second = await request(app)
      .post('/api/v1/orgs')
      .set('Authorization', AUTH)
      .send({ name: 'Idempotent Org' });

    expect(second.status).to.equal(200);
    expect(second.body).to.have.property('name', 'Idempotent Org');
  });

  it('returns 400 when name is missing', async () => {
    const res = await request(app)
      .post('/api/v1/orgs')
      .set('Authorization', AUTH)
      .send({});

    expect(res.status).to.equal(400);
  });
});

describe('[ONLINE] GET /api/v1/orgs/me/schools — list org schools', () => {
  it('returns empty list when no schools in org', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    await Organisation.create({ admin_user_id: user!.id as number, name: 'Empty Org', is_active: true });

    const res = await request(app)
      .get('/api/v1/orgs/me/schools')
      .set('Authorization', AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.schools).to.be.an('array').that.is.empty;
  });

  it('returns schools assigned to this org', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    const org = await Organisation.create({ admin_user_id: user!.id as number, name: 'Org With Schools', is_active: true });

    await School.create({
      admin_user_id: user!.id as number,
      name: 'School Alpha',
      invite_code: 'ALPHA1',
      org_id: org.id as number,
      is_active: true,
      staff_parent_benefit_enabled: false,
    });

    const res = await request(app)
      .get('/api/v1/orgs/me/schools')
      .set('Authorization', AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.schools).to.have.lengthOf(1);
    expect(res.body.schools[0]).to.have.property('name', 'School Alpha');
  });
});

describe('[ONLINE] GET /api/v1/orgs/me/schools/:schoolId — cross-org isolation', () => {
  it('returns 403 when schoolId belongs to a different org', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    await Organisation.create({ admin_user_id: user!.id as number, name: 'My Org', is_active: true });

    // Create school NOT linked to my org
    const other = await User.create({
      firebase_uid: 'other-admin-uid',
      email: 'other@test.com',
      normalized_email: 'other@test.com',
      role: 'admin',
      is_active: true,
    });
    const otherOrg = await Organisation.create({ admin_user_id: other.id as number, name: 'Other Org', is_active: true });
    const foreignSchool = await School.create({
      admin_user_id: other.id as number,
      name: 'Foreign School',
      invite_code: 'FOR001',
      org_id: otherOrg.id as number,
      is_active: true,
      staff_parent_benefit_enabled: false,
    });

    const res = await request(app)
      .get(`/api/v1/orgs/me/schools/${foreignSchool.id}`)
      .set('Authorization', AUTH);

    expect(res.status).to.equal(403);

    // Verify cross-org attempt was audit-logged
    const logs = await AuditLog.findAll({ where: { action: 'CROSS_ORG_ACCESS_ATTEMPT' } });
    expect(logs).to.have.lengthOf.greaterThan(0);
  });
});

describe('[ONLINE] POST /api/v1/orgs/me/schools/:schoolId/assign', () => {
  it('assigns existing school to org successfully', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    const org = await Organisation.create({ admin_user_id: user!.id as number, name: 'Assign Test Org', is_active: true });

    const school = await School.create({
      admin_user_id: user!.id as number,
      name: 'Standalone School',
      invite_code: 'STAND1',
      org_id: null,
      is_active: true,
      staff_parent_benefit_enabled: false,
    });

    const res = await request(app)
      .post(`/api/v1/orgs/me/schools/${school.id}/assign`)
      .set('Authorization', AUTH)
      .send({});

    expect(res.status).to.equal(200);
    expect(res.body.success).to.be.true;
    expect(res.body.orgId).to.equal(org.id);

    // Verify the school is now linked to the org
    const updated = await School.findByPk(school.id);
    expect(updated?.org_id).to.equal(org.id);

    // Verify SCHOOL_ASSIGNED_TO_ORG audit log
    const logs = await AuditLog.findAll({ where: { action: 'SCHOOL_ASSIGNED_TO_ORG' } });
    expect(logs).to.have.lengthOf.greaterThan(0);
  });
});

describe('[ONLINE] GET /api/v1/orgs/me/billing — org billing summary', () => {
  it('returns billing summary with schoolCount and subscription', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    await Organisation.create({ admin_user_id: user!.id as number, name: 'Billing Org', is_active: true });

    const res = await request(app)
      .get('/api/v1/orgs/me/billing')
      .set('Authorization', AUTH);

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('schoolCount');
    expect(res.body).to.have.property('subscription');
    expect(res.body.subscription).to.have.property('status', 'free');
  });
});

describe('[ONLINE] OrgAdmin impersonation endpoint — 405 block', () => {
  it('POST /orgs/impersonate/:uid returns 405', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    await Organisation.create({ admin_user_id: user!.id as number, name: 'Org', is_active: true });

    const res = await request(app)
      .post('/api/v1/orgs/impersonate/some-uid')
      .set('Authorization', AUTH)
      .send({});

    expect(res.status).to.equal(405);
    expect(res.body.error).to.equal('Method Not Allowed');
  });
});

describe('[ONLINE] Threshold alert — fires at 5+ teachers', () => {
  it('thresholdAlertSent flips to true when 5+ teachers exist', async () => {
    const user = await User.findOne({ where: { firebase_uid: 'test-firebase-uid' } });
    const org = await Organisation.create({ admin_user_id: user!.id as number, name: 'Threshold Org', is_active: true });

    // Create 5 teachers and a school in this org
    const school = await School.create({
      admin_user_id: user!.id as number,
      name: 'Threshold School',
      invite_code: 'THRSH1',
      org_id: org.id as number,
      is_active: true,
      staff_parent_benefit_enabled: false,
    });

    for (let i = 0; i < 5; i++) {
      const teacher = await User.create({
        firebase_uid: `teacher-uid-${i}`,
        email: `teacher${i}@test.com`,
        normalized_email: `teacher${i}@test.com`,
        role: 'teacher',
        is_active: true,
      });
      await SchoolMembership.create({
        school_id: school.id as number,
        teacher_user_id: teacher.id as number,
        status: 'active',
        parent_benefit_granted: false,
      });
    }

    const res = await request(app)
      .get('/api/v1/orgs/me')
      .set('Authorization', AUTH);

    expect(res.status).to.equal(200);
    expect(res.body.thresholdAlertSent).to.be.true;
    expect(res.body.totalTeachers).to.be.at.least(5);

    // Verify ORG_THRESHOLD_REACHED audit log
    const logs = await AuditLog.findAll({ where: { action: 'ORG_THRESHOLD_REACHED' } });
    expect(logs).to.have.lengthOf.greaterThan(0);
  });
});

// ── OFFLINE / DB-unavailable tests ────────────────────────────────────────────

describe('[OFFLINE] Unauthenticated requests return 401', () => {
  it('GET /api/v1/orgs/me without auth header returns 401', async () => {
    const res = await request(app)
      .get('/api/v1/orgs/me');
    // authMiddleware applies — no token = 401
    expect(res.status).to.equal(401);
  });

  it('POST /api/v1/orgs without auth header returns 401', async () => {
    const res = await request(app)
      .post('/api/v1/orgs')
      .send({ name: 'Test Org' });
    expect(res.status).to.equal(401);
  });

  it('GET /api/v1/orgs/me/schools without auth returns 401', async () => {
    const res = await request(app).get('/api/v1/orgs/me/schools');
    expect(res.status).to.equal(401);
  });
});

describe('[OFFLINE] User record missing — simulates partial DB failure', () => {
  it('GET /api/v1/orgs/me returns 403 (not 500) when user not in DB', async () => {
    // Wipe all users — simulates the case where the DB is partially stale
    await User.destroy({ where: {} });
    (globalThis as unknown as Record<string, unknown>).__TEST_DB_USER_ID__ = null;

    const res = await request(app)
      .get('/api/v1/orgs/me')
      .set('Authorization', AUTH);

    // Should return 404 (user not found) not 500 (crash)
    expect(res.status).to.be.oneOf([403, 404]);
    expect(res.body).to.not.have.property('stack'); // no stack trace leaked
  });
});

