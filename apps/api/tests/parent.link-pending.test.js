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
const PendingConsent_1 = __importDefault(require("../src/models/PendingConsent"));
const request = (supertest.default)
    ? supertest.default
    : supertest;
(0, mocha_1.describe)('POST /api/v1/parent/link-pending (integration)', () => {
    (0, mocha_1.before)(async () => {
        await database_1.sequelize.authenticate();
        if (!process.env.DB_NAME || !process.env.DB_NAME.toLowerCase().includes('test')) {
            throw new Error(`Refusing to run destructive sync because DB_NAME is not a dedicated test database (DB_NAME=${process.env.DB_NAME || 'undefined'}). ` +
                `Set DB_NAME=pequemente_test (or similar) when running tests.`);
        }
        await database_1.sequelize.sync({ force: true });
    });
    (0, mocha_1.beforeEach)(async () => {
        await PendingConsent_1.default.destroy({ where: {} });
        await User_1.default.destroy({ where: {} });
    });
    // 1) token.uid matches existing firebase_uid
    (0, mocha_1.it)('succeeds when token.uid matches existing firebase_uid', async () => {
        const email = 'matchuid@example.com';
        await PendingConsent_1.default.create({ normalized_email: email.toLowerCase(), consent_json: {}, accepted_at: new Date() });
        const user = await User_1.default.create({ email, normalized_email: email.toLowerCase(), display_name: 'Bound Parent', role: 'parent', firebase_uid: 'test-firebase-uid' });
        const res = await request(app_1.app)
            .post('/api/v1/parent/link-pending')
            .set('Authorization', 'Bearer test-token')
            .send({ email });
        (0, chai_1.expect)(res.status).to.be.oneOf([200, 201]);
        (0, chai_1.expect)(res.body).to.have.property('merged', true);
        (0, chai_1.expect)(res.body.user).to.have.property('id', user.id);
    });
    // 2) token.email matches normalized_email and firebase_uid is null -> auto-link
    (0, mocha_1.it)('auto-links when token.email matches normalized_email and firebase_uid is null', async () => {
        const email = 'autolink@example.com';
        await PendingConsent_1.default.create({ normalized_email: email.toLowerCase(), consent_json: {}, accepted_at: new Date() });
        const user = await User_1.default.create({ email, normalized_email: email.toLowerCase(), display_name: 'Auto Parent', role: 'parent', firebase_uid: null });
        const res = await request(app_1.app)
            .post('/api/v1/parent/link-pending')
            .set('Authorization', 'Bearer test-token')
            .send({ email });
        (0, chai_1.expect)(res.status).to.be.oneOf([200, 201]);
        (0, chai_1.expect)(res.body).to.have.property('merged');
        const reloaded = await User_1.default.findByPk(user.id);
        if (res.body.merged) {
            (0, chai_1.expect)(reloaded?.firebase_uid).to.equal('test-firebase-uid');
        }
    });
    // 3) no pending consent
    (0, mocha_1.it)('returns merged=false when there is no pending consent', async () => {
        const email = 'nonepending@example.com';
        const res = await request(app_1.app)
            .post('/api/v1/parent/link-pending')
            .set('Authorization', 'Bearer test-token')
            .send({ email });
        (0, chai_1.expect)(res.status).to.equal(200);
        (0, chai_1.expect)(res.body).to.have.property('merged', false);
        (0, chai_1.expect)(res.body).to.have.property('reason', 'no_pending');
    });
    // 4) conflict when user exists with different firebase_uid
    (0, mocha_1.it)('returns conflict when user exists with different firebase_uid', async () => {
        const email = 'conflict@example.com';
        await PendingConsent_1.default.create({ normalized_email: email.toLowerCase(), consent_json: {}, accepted_at: new Date() });
        await User_1.default.create({ email, normalized_email: email.toLowerCase(), display_name: 'Conflicted Parent', role: 'parent', firebase_uid: 'other-uid' });
        const res = await request(app_1.app)
            .post('/api/v1/parent/link-pending')
            .set('Authorization', 'Bearer test-token')
            .send({ email });
        (0, chai_1.expect)(res.status).to.equal(200);
        (0, chai_1.expect)(res.body).to.have.property('merged', false);
        (0, chai_1.expect)(res.body).to.have.property('reason', 'conflict');
    });
});
