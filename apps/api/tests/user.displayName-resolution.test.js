"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const mocha_1 = require("mocha");
const database_1 = require("../src/config/database");
const User_1 = __importDefault(require("../src/models/User"));
const UserService_1 = require("../src/services/UserService");
/**
 * Contract:
 * - Never persist generic placeholders like "Parent"/"User".
 * - If FTUE doesn't provide a name, fall back to Firebase displayName.
 */
(0, mocha_1.describe)('UserService displayName resolution', () => {
    (0, mocha_1.before)(async () => {
        await database_1.sequelize.authenticate();
        if (!process.env.DB_NAME || !process.env.DB_NAME.toLowerCase().includes('test')) {
            throw new Error(`Refusing to run destructive sync because DB_NAME is not a dedicated test database (DB_NAME=${process.env.DB_NAME || 'undefined'}). ` +
                `Set DB_NAME=pequemente_test (or similar) when running tests.`);
        }
        await database_1.sequelize.sync({ force: true });
    });
    (0, mocha_1.it)('uses firebaseDisplayName when provided displayName is generic', async () => {
        const user = await UserService_1.UserService.findOrCreateUser({
            firebaseUid: 'uid-1',
            email: 'manoj.geet@gmail.com',
            displayName: 'Parent',
            firebaseDisplayName: 'manoj',
            role: 'parent',
        }, { displayName: null, email: 'manoj.geet@gmail.com' });
        (0, chai_1.expect)(user.display_name).to.equal('manoj');
    });
    (0, mocha_1.it)('updates an existing generic display_name to firebaseDisplayName', async () => {
        await User_1.default.create({
            firebase_uid: 'uid-2',
            email: 'x@example.com',
            normalized_email: 'x@example.com',
            display_name: 'Parent',
            role: 'parent',
        });
        const updated = await UserService_1.UserService.findOrCreateUser({
            firebaseUid: 'uid-2',
            email: 'x@example.com',
            displayName: null,
            firebaseDisplayName: 'Actual Name',
            role: 'parent',
        }, { displayName: null, email: 'x@example.com' });
        (0, chai_1.expect)(updated.display_name).to.equal('Actual Name');
    });
    (0, mocha_1.it)('rejects creating a new user if it cannot resolve a meaningful displayName', async () => {
        // With an email, we always have a safe fallback (email prefix).
        // This test asserts we do NOT persist the generic placeholder.
        const created = await UserService_1.UserService.findOrCreateUser({
            firebaseUid: 'uid-3',
            email: 'no-name@example.com',
            displayName: 'Parent',
            firebaseDisplayName: 'User',
            role: 'parent',
        }, { displayName: null, email: 'no-name@example.com' });
        (0, chai_1.expect)(created.display_name).to.equal('No-name');
        (0, chai_1.expect)(created.display_name?.toLowerCase()).to.not.equal('parent');
        (0, chai_1.expect)(created.display_name?.toLowerCase()).to.not.equal('user');
    });
});
