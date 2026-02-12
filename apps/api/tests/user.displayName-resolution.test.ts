import { expect } from 'chai';
import { before, describe, it } from 'mocha';
import { sequelize } from '../src/config/database';
import User from '../src/models/User';
import { UserService } from '../src/services/UserService';

/**
 * Contract:
 * - Never persist generic placeholders like "Parent"/"User".
 * - If FTUE doesn't provide a name, fall back to Firebase displayName.
 */

describe('UserService displayName resolution', () => {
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

  it('uses firebaseDisplayName when provided displayName is generic', async () => {
    const user = await UserService.findOrCreateUser(
      {
        firebaseUid: 'uid-1',
        email: 'manoj.geet@gmail.com',
        displayName: 'Parent',
        firebaseDisplayName: 'manoj',
        role: 'parent',
      },
      { displayName: null, email: 'manoj.geet@gmail.com' }
    );

    expect(user.display_name).to.equal('manoj');
  });

  it('updates an existing generic display_name to firebaseDisplayName', async () => {
    await User.create({
      firebase_uid: 'uid-2',
      email: 'x@example.com',
      normalized_email: 'x@example.com',
      display_name: 'Parent',
      role: 'parent',
    } as unknown as User);

    const updated = await UserService.findOrCreateUser(
      {
        firebaseUid: 'uid-2',
        email: 'x@example.com',
        displayName: null,
        firebaseDisplayName: 'Actual Name',
        role: 'parent',
      },
      { displayName: null, email: 'x@example.com' }
    );

    expect(updated.display_name).to.equal('Actual Name');
  });

  it('rejects creating a new user if it cannot resolve a meaningful displayName', async () => {
    // With an email, we always have a safe fallback (email prefix).
    // This test asserts we do NOT persist the generic placeholder.
    const created = await UserService.findOrCreateUser(
      {
        firebaseUid: 'uid-3',
        email: 'no-name@example.com',
        displayName: 'Parent',
        firebaseDisplayName: 'User',
        role: 'parent',
      },
      { displayName: null, email: 'no-name@example.com' }
    );

    expect(created.display_name).to.equal('No-name');
    expect(created.display_name?.toLowerCase()).to.not.equal('parent');
    expect(created.display_name?.toLowerCase()).to.not.equal('user');
  });
});
