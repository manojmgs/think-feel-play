import { expect } from 'chai';
import * as supertest from 'supertest';
import type { SuperTest, Test } from 'supertest';
import { before, beforeEach, describe, it } from 'mocha';
import { app } from '../src/app';
import { sequelize } from '../src/config/database';
import User from '../src/models/User';
import ParentSecurityQuestion from '../src/models/ParentSecurityQuestion';

const request: (app: unknown) => SuperTest<Test> =
  ((supertest as unknown as { default?: (app: unknown) => SuperTest<Test> }).default)
    ? (supertest as unknown as { default: (app: unknown) => SuperTest<Test> }).default
    : (supertest as unknown as (app: unknown) => SuperTest<Test>);

/**
 * NOTE: In test env the app has a helper that accepts Bearer test-token.
 * That helper only sets req.user.uid/email; we create a SQL user with firebase_uid=test-firebase-uid.
 */

describe('Parent security questions (integration)', () => {
  before(async () => {
    await sequelize.authenticate();
    // IMPORTANT: never run destructive sync against the developer database.
    // These tests assume a dedicated test DB/schema configured via env.
    // If misconfigured, fail fast instead of dropping local dev tables.
    if (!process.env.DB_NAME || !process.env.DB_NAME.toLowerCase().includes('test')) {
      throw new Error(
        `Refusing to run destructive sync because DB_NAME is not a dedicated test database (DB_NAME=${process.env.DB_NAME || 'undefined'}). ` +
        `Set DB_NAME=pequemente_test (or similar) when running tests.`
      );
    }

    await sequelize.sync({ force: true });
  });

  beforeEach(async () => {
    await ParentSecurityQuestion.destroy({ where: {} });
    await User.destroy({ where: {} });

    const created = await User.create({
      firebase_uid: 'test-firebase-uid',
      email: 'linktest@example.com',
      normalized_email: 'linktest@example.com',
      display_name: 'Test Parent',
      role: 'parent',
    } as unknown as User);

    // Ensure the test-only auth helper's placeholder id (1) matches the actual DB id.
    // In this codebase, tests sometimes force-sync which can reset auto-increment, but not always.
    (globalThis as unknown as { __TEST_DB_USER_ID__?: number }).__TEST_DB_USER_ID__ = created.id as number;
  });

  it('can set and fetch security questions', async () => {
    const setRes = await request(app)
      .post('/api/v1/parent/pin/security-questions')
      .set('Authorization', 'Bearer test-token')
      .send({
        questions: [
          { question_i18n: { en: 'What is your favorite color?', es: '¿Cuál es tu color favorito?' }, answer: 'Blue' },
          { question_i18n: { en: 'What city were you born in?' }, answer: 'Delhi' },
        ],
      });

    expect(setRes.status).to.equal(200);
    expect(setRes.body).to.have.property('success', true);
    expect(setRes.body).to.have.property('count', 2);

    const getRes = await request(app)
      .get('/api/v1/parent/pin/security-questions?language=es')
      .set('Authorization', 'Bearer test-token');

    expect(getRes.status).to.equal(200);
    expect(getRes.body).to.have.property('questions');
    expect(getRes.body.questions).to.be.an('array');
    expect(getRes.body.questions[0]).to.have.property('question');
  });

  it('verifies answers with 2-of-3 rule', async () => {
    const setRes = await request(app)
      .post('/api/v1/parent/pin/security-questions')
      .set('Authorization', 'Bearer test-token')
      .send({
        questions: [
          { question_i18n: { en: 'Q1' }, answer: 'A1' },
          { question_i18n: { en: 'Q2' }, answer: 'A2' },
          { question_i18n: { en: 'Q3' }, answer: 'A3' },
        ],
      });
    expect(setRes.status).to.equal(200);

    const start = await request(app)
      .post('/api/v1/parent/pin/recovery/start')
      .set('Authorization', 'Bearer test-token')
      .send({ method: 'security_qa' });

    expect(start.status).to.equal(200);
    expect(start.body).to.have.property('ok', true);
    const sessionId = start.body.sessionId as number;

    const prompts = await request(app)
      .get(`/api/v1/parent/pin/recovery/${sessionId}/security-questions?language=en`)
      .set('Authorization', 'Bearer test-token');

    const ids = (prompts.body.questions as Array<{ id: number; question: string }>).map((q) => q.id);

    const verifyRes = await request(app)
      .post(`/api/v1/parent/pin/recovery/${sessionId}/security-questions/verify`)
      .set('Authorization', 'Bearer test-token')
      .send({
        answers: [
          { id: ids[0], answer: 'A1' },
          { id: ids[1], answer: 'wrong' },
          { id: ids[2], answer: 'A3' },
        ],
      });

    expect(verifyRes.status).to.equal(200);
    expect(verifyRes.body).to.have.property('ok', true);
    expect(verifyRes.body).to.have.property('requiredCorrect');
    expect(verifyRes.body).to.have.property('proofToken');
  });
});
