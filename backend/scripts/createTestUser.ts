/**
 * Create Test User Script
 *
 * Creates a dedicated Firebase test user for E2E testing.
 * This user is marked with `isTestUser: true` custom claim for easy identification.
 *
 * Usage: npm run seed:test-user
 * Or: npx ts-node scripts/createTestUser.ts
 */

import { auth } from '../src/config/firebase-admin';
import * as dotenv from 'dotenv';

dotenv.config();

// Test user credentials
const TEST_USER = {
  email: process.env.E2E_TEST_USER_EMAIL || 'test-parent@pequemente.test',
  password: process.env.E2E_TEST_USER_PASSWORD || 'TestPass123!',
  displayName: 'Test Parent',
  role: 'parentAdmin',
};

interface FirebaseAuthError extends Error {
  code?: string;
}

/**
 * Ensures the test user exists in Firebase Auth.
 * Creates the user if not exists, updates custom claims if already exists.
 * Idempotent - safe to run multiple times.
 */
async function ensureTestUser(): Promise<{ uid: string; email: string; created: boolean }> {
  console.log('🔍 Checking for existing test user:', TEST_USER.email);

  try {
    // Check if user already exists
    const existingUser = await auth.getUserByEmail(TEST_USER.email);
    console.log('✅ Test user already exists:', existingUser.uid);

    // Update custom claims to ensure they're correct
    await auth.setCustomUserClaims(existingUser.uid, {
      role: TEST_USER.role,
      isTestUser: true,
      testCreatedAt: existingUser.customClaims?.testCreatedAt || new Date().toISOString(),
    });
    console.log('✅ Updated custom claims for test user');

    return {
      uid: existingUser.uid,
      email: existingUser.email || TEST_USER.email,
      created: false,
    };
  } catch (error: unknown) {
    const authError = error as FirebaseAuthError;
    // User doesn't exist, create them
    if (authError.code === 'auth/user-not-found') {
      console.log('📝 Creating new test user...');

      const newUser = await auth.createUser({
        email: TEST_USER.email,
        password: TEST_USER.password,
        displayName: TEST_USER.displayName,
        emailVerified: true, // Pre-verify for testing
      });

      // Set custom claims
      await auth.setCustomUserClaims(newUser.uid, {
        role: TEST_USER.role,
        isTestUser: true,
        testCreatedAt: new Date().toISOString(),
      });

      console.log('✅ Test user created successfully:', newUser.uid);
      console.log('📧 Email:', TEST_USER.email);
      console.log('🔐 Password:', TEST_USER.password);

      return {
        uid: newUser.uid,
        email: newUser.email || TEST_USER.email,
        created: true,
      };
    }

    // Re-throw unexpected errors
    throw error;
  }
}

/**
 * Delete all test users (cleanup utility)
 */
async function deleteTestUsers(): Promise<number> {
  console.log('🧹 Searching for test users to delete...');

  let deletedCount = 0;
  let pageToken: string | undefined;

  do {
    const listResult = await auth.listUsers(1000, pageToken);

    for (const user of listResult.users) {
      if (user.customClaims?.isTestUser === true) {
        console.log(`  Deleting test user: ${user.email} (${user.uid})`);
        await auth.deleteUser(user.uid);
        deletedCount++;
      }
    }

    pageToken = listResult.pageToken;
  } while (pageToken);

  console.log(`✅ Deleted ${deletedCount} test user(s)`);
  return deletedCount;
}

/**
 * Main entry point
 */
async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'create';

  try {
    if (command === 'create') {
      const result = await ensureTestUser();
      console.log('\n========================================');
      console.log('Test User Ready for E2E Testing');
      console.log('========================================');
      console.log(`UID:      ${result.uid}`);
      console.log(`Email:    ${result.email}`);
      console.log(`Password: ${TEST_USER.password}`);
      console.log(`Created:  ${result.created ? 'Yes (new)' : 'No (already existed)'}`);
      console.log('========================================\n');
    } else if (command === 'delete') {
      await deleteTestUsers();
    } else if (command === 'info') {
      try {
        const user = await auth.getUserByEmail(TEST_USER.email);
        console.log('\n========================================');
        console.log('Test User Info');
        console.log('========================================');
        console.log(`UID:           ${user.uid}`);
        console.log(`Email:         ${user.email}`);
        console.log(`Display Name:  ${user.displayName}`);
        console.log(`Verified:      ${user.emailVerified}`);
        console.log(`Custom Claims: ${JSON.stringify(user.customClaims, null, 2)}`);
        console.log('========================================\n');
      } catch (infoError: unknown) {
        const authError = infoError as FirebaseAuthError;
        if (authError.code === 'auth/user-not-found') {
          console.log('❌ Test user does not exist. Run with "create" first.');
        } else {
          throw infoError;
        }
      }
    } else {
      console.log('Usage: ts-node createTestUser.ts [create|delete|info]');
      console.log('  create - Create or update test user (default)');
      console.log('  delete - Delete all test users');
      console.log('  info   - Show test user info');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Export for programmatic use
export { ensureTestUser, deleteTestUsers, TEST_USER };

// Run if executed directly
main();
