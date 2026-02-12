"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const supertest = __importStar(require("supertest"));
const mocha_1 = require("mocha");
const app_1 = require("../src/app");
const database_1 = require("../src/config/database");
const User_1 = __importDefault(require("../src/models/User"));
const ParentSecurityQuestion_1 = __importDefault(require("../src/models/ParentSecurityQuestion"));
const request = (supertest.default)
    ? supertest.default
    : supertest;
/**
 * NOTE: In test env the app has a helper that accepts Bearer test-token.
 * That helper only sets req.user.uid/email; we create a SQL user with firebase_uid=test-firebase-uid.
 */
(0, mocha_1.describe)('Parent security questions (integration)', () => {
    (0, mocha_1.before)(async () => {
        await database_1.sequelize.authenticate();
        // IMPORTANT: never run destructive sync against the developer database.
        // These tests assume a dedicated test DB/schema configured via env.
        // If misconfigured, fail fast instead of dropping local dev tables.
        if (!process.env.DB_NAME || !process.env.DB_NAME.toLowerCase().includes('test')) {
            throw new Error(`Refusing to run destructive sync because DB_NAME is not a dedicated test database (DB_NAME=${process.env.DB_NAME || 'undefined'}). ` +
                `Set DB_NAME=pequemente_test (or similar) when running tests.`);
        }
        await database_1.sequelize.sync({ force: true });
    });
    (0, mocha_1.beforeEach)(async () => {
        await ParentSecurityQuestion_1.default.destroy({ where: {} });
        await User_1.default.destroy({ where: {} });
        const created = await User_1.default.create({
            firebase_uid: 'test-firebase-uid',
            email: 'linktest@example.com',
            normalized_email: 'linktest@example.com',
            display_name: 'Test Parent',
            role: 'parent',
        });
        // Ensure the test-only auth helper's placeholder id (1) matches the actual DB id.
        // In this codebase, tests sometimes force-sync which can reset auto-increment, but not always.
        globalThis.__TEST_DB_USER_ID__ = created.id;
    });
    (0, mocha_1.it)('can set and fetch security questions', async () => {
        const setRes = await request(app_1.app)
            .post('/api/v1/parent/pin/security-questions')
            .set('Authorization', 'Bearer test-token')
            .send({
            questions: [
                { question_i18n: { en: 'What is your favorite color?', es: '¿Cuál es tu color favorito?' }, answer: 'Blue' },
                { question_i18n: { en: 'What city were you born in?' }, answer: 'Delhi' },
            ],
        });
        (0, chai_1.expect)(setRes.status).to.equal(200);
        (0, chai_1.expect)(setRes.body).to.have.property('success', true);
        (0, chai_1.expect)(setRes.body).to.have.property('count', 2);
        const getRes = await request(app_1.app)
            .get('/api/v1/parent/pin/security-questions?language=es')
            .set('Authorization', 'Bearer test-token');
        (0, chai_1.expect)(getRes.status).to.equal(200);
        (0, chai_1.expect)(getRes.body).to.have.property('questions');
        (0, chai_1.expect)(getRes.body.questions).to.be.an('array');
        (0, chai_1.expect)(getRes.body.questions[0]).to.have.property('question');
    });
    (0, mocha_1.it)('verifies answers with 2-of-3 rule', async () => {
        const setRes = await request(app_1.app)
            .post('/api/v1/parent/pin/security-questions')
            .set('Authorization', 'Bearer test-token')
            .send({
            questions: [
                { question_i18n: { en: 'Q1' }, answer: 'A1' },
                { question_i18n: { en: 'Q2' }, answer: 'A2' },
                { question_i18n: { en: 'Q3' }, answer: 'A3' },
            ],
        });
        (0, chai_1.expect)(setRes.status).to.equal(200);
        const start = await request(app_1.app)
            .post('/api/v1/parent/pin/recovery/start')
            .set('Authorization', 'Bearer test-token')
            .send({ method: 'security_qa' });
        (0, chai_1.expect)(start.status).to.equal(200);
        (0, chai_1.expect)(start.body).to.have.property('ok', true);
        const sessionId = start.body.sessionId;
        const prompts = await request(app_1.app)
            .get(`/api/v1/parent/pin/recovery/${sessionId}/security-questions?language=en`)
            .set('Authorization', 'Bearer test-token');
        const ids = prompts.body.questions.map((q) => q.id);
        const verifyRes = await request(app_1.app)
            .post(`/api/v1/parent/pin/recovery/${sessionId}/security-questions/verify`)
            .set('Authorization', 'Bearer test-token')
            .send({
            answers: [
                { id: ids[0], answer: 'A1' },
                { id: ids[1], answer: 'wrong' },
                { id: ids[2], answer: 'A3' },
            ],
        });
        (0, chai_1.expect)(verifyRes.status).to.equal(200);
        (0, chai_1.expect)(verifyRes.body).to.have.property('ok', true);
        (0, chai_1.expect)(verifyRes.body).to.have.property('requiredCorrect');
        (0, chai_1.expect)(verifyRes.body).to.have.property('proofToken');
    });
});
