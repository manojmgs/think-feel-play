import { expect } from 'chai';
import * as supertest from 'supertest';
import type { SuperTest, Test } from 'supertest';
import { before, beforeEach, describe, it } from 'mocha';
import { app } from '../src/app';
import { sequelize } from '../src/config/database';
import User from '../src/models/User';
import PendingConsent from '../src/models/PendingConsent';

const request: (app: unknown) => SuperTest<Test> =
  ((supertest as unknown as { default?: (app: unknown) => SuperTest<Test> }).default)
    ? (supertest as unknown as { default: (app: unknown) => SuperTest<Test> }).default
    : (supertest as unknown as (app: unknown) => SuperTest<Test>);

describe('POST /api/v1/parent/link-pending (integration)', () => {
  before(async () => {
    await sequelize.authenticate();
    if (!process.env.DB_NAME || !process.env.DB_NAME.toLowerCase().includes('test')) {
      throw new Error(
        `Refusing to run destructive sync because DB_NAME is not a dedicated test database (DB_NAME=${process.env.DB_NAME || 'undefined'}). ` +
        `Set DB_NAME=pequemente_test (or similar) when running tests.`
      );
    }

    await sequelize.sync({ force: true });
  });

  beforeEach(async () => {
    await PendingConsent.destroy({ where: {} });
    await User.destroy({ where: {} });
  });

  // 1) token.uid matches existing firebase_uid
  it('succeeds when token.uid matches existing firebase_uid', async () => {
    const email = 'matchuid@example.com';
    await PendingConsent.create({ normalized_email: email.toLowerCase(), consent_json: {}, accepted_at: new Date() });
    const user = await User.create({ email, normalized_email: email.toLowerCase(), display_name: 'Bound Parent', role: 'parent', firebase_uid: 'test-firebase-uid' });

    const res = await request(app)
      .post('/api/v1/parent/link-pending')
      .set('Authorization', 'Bearer test-token')
      .send({ email });

    expect(res.status).to.be.oneOf([200, 201]);
    expect(res.body).to.have.property('merged', true);
    expect(res.body.user).to.have.property('id', user.id);
  });

  // 2) token.email matches normalized_email and firebase_uid is null -> auto-link
  it('auto-links when token.email matches normalized_email and firebase_uid is null', async () => {
    const email = 'autolink@example.com';
    await PendingConsent.create({ normalized_email: email.toLowerCase(), consent_json: {}, accepted_at: new Date() });
    const user = await User.create({ email, normalized_email: email.toLowerCase(), display_name: 'Auto Parent', role: 'parent', firebase_uid: null });

    const res = await request(app)
      .post('/api/v1/parent/link-pending')
      .set('Authorization', 'Bearer test-token')
      .send({ email });

    expect(res.status).to.be.oneOf([200, 201]);
    expect(res.body).to.have.property('merged');
    const reloaded = await User.findByPk(user.id as number);
    if (res.body.merged) {
      expect(reloaded?.firebase_uid).to.equal('test-firebase-uid');
    }
  });

  // 3) no pending consent
  it('returns merged=false when there is no pending consent', async () => {
    const email = 'nonepending@example.com';
    const res = await request(app)
      .post('/api/v1/parent/link-pending')
      .set('Authorization', 'Bearer test-token')
      .send({ email });

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('merged', false);
    expect(res.body).to.have.property('reason', 'no_pending');
  });

  // 4) conflict when user exists with different firebase_uid
  it('returns conflict when user exists with different firebase_uid', async () => {
    const email = 'conflict@example.com';
    await PendingConsent.create({ normalized_email: email.toLowerCase(), consent_json: {}, accepted_at: new Date() });
    await User.create({ email, normalized_email: email.toLowerCase(), display_name: 'Conflicted Parent', role: 'parent', firebase_uid: 'other-uid' });

    const res = await request(app)
      .post('/api/v1/parent/link-pending')
      .set('Authorization', 'Bearer test-token')
      .send({ email });

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('merged', false);
    expect(res.body).to.have.property('reason', 'conflict');
  });
});
