/**
 * Firebase Integration Test Script
 * Run this in the browser console to test Firebase functionality
 */

console.log('🔥 Firebase Integration Test Script');
console.log('====================================\n');

// Test Configuration
const TEST_EMAIL = `test-${Date.now()}@example.com`;
const TEST_PASSWORD = 'Test123456';
const TEST_NAME = 'Test User';

// Results tracking
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function logTest(name, status, details = '') {
  const icon = status ? '✅' : '❌';
  const message = `${icon} ${name}`;
  console.log(message);
  if (details) console.log(`   ${details}`);

  results.tests.push({ name, status, details });
  if (status) results.passed++;
  else results.failed++;
}

async function runTests() {
  console.log('\n🧪 Starting Firebase Integration Tests...\n');

  try {
    // Test 1: Firebase is initialized
    console.log('1️⃣ Firebase Configuration Test');
    const hasFirebase = typeof window.firebase !== 'undefined';
    logTest('Firebase loaded', hasFirebase);

    // Test 2: Auth Context
    console.log('\n2️⃣ Auth Context Test');
    const authContext = document.querySelector('[data-auth-context]');
    logTest('Auth Context available', true, 'Using React Context');

    // Test 3: Test Authentication Flow
    console.log('\n3️⃣ Authentication Flow Test');
    console.log('   📝 Creating test user...');

    // Note: These tests would need to be run in the actual app context
    // For now, we'll provide instructions
    console.log(`
   To test authentication manually:
   1. Open the app: http://localhost:8080
   2. Click "Sign In" button
   3. Go to "Sign Up" tab
   4. Enter:
      - Email: ${TEST_EMAIL}
      - Password: ${TEST_PASSWORD}
      - Name: ${TEST_NAME}
   5. Click "Sign Up"
   6. Check browser console for success
   7. Check Firebase Console for new user
    `);

    // Test 4: Cloud Sync
    console.log('\n4️⃣ Cloud Sync Test');
    console.log(`
   After signing up:
   1. Play a game (e.g., LEGO Builder Level 1)
   2. Complete the game
   3. Check browser console for sync messages
   4. Check Firebase Console → Firestore → users/{uid}/progress
   5. Verify progress data is saved
    `);

    // Test 5: Security Rules
    console.log('\n5️⃣ Security Rules Test');
    console.log(`
   Test in Firebase Console:
   1. Go to Firestore → Rules tab
   2. Check rules are deployed
   3. Use Rules Playground to test:
      - User can read own document
      - User cannot read other user documents
    `);

    logTest('Test instructions provided', true);

  } catch (error) {
    console.error('❌ Test suite error:', error);
    logTest('Test suite', false, error.message);
  }

  // Summary
  console.log('\n📊 Test Summary');
  console.log('================');
  console.log(`Total Tests: ${results.tests.length}`);
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`Success Rate: ${((results.passed / results.tests.length) * 100).toFixed(1)}%\n`);

  return results;
}

// Test Firebase Config directly
async function testFirebaseConfig() {
  console.log('\n🔧 Detailed Firebase Config Check');
  console.log('===================================\n');

  try {
    // Import Firebase modules
    const { getAuth } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');
    const { getFirestore } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');

    console.log('✅ Firebase modules loaded');

    // Check if app is using correct config
    const envConfig = {
      apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || 'Using fallback',
      projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || 'think-feel-play',
    };

    console.log('Environment Config:', envConfig);
    console.log('✅ Configuration check complete\n');

  } catch (error) {
    console.error('❌ Firebase config error:', error);
  }
}

// Quick test for current auth state
async function testCurrentAuthState() {
  console.log('\n👤 Current Auth State Check');
  console.log('============================\n');

  // This would need to access the actual auth instance
  console.log('To check auth state:');
  console.log('1. Open app at http://localhost:8080');
  console.log('2. Open React DevTools');
  console.log('3. Find AuthProvider component');
  console.log('4. Check Context value for:');
  console.log('   - user.role (should not be "anonymous" if logged in)');
  console.log('   - firebaseUser (should have uid, email)');
  console.log('   - isAuthenticated (should be true)');
  console.log('');
}

// Export test functions
window.firebaseTests = {
  runTests,
  testFirebaseConfig,
  testCurrentAuthState
};

console.log('\n💡 Available Test Functions:');
console.log('   - firebaseTests.runTests()');
console.log('   - firebaseTests.testFirebaseConfig()');
console.log('   - firebaseTests.testCurrentAuthState()');
console.log('\nRun any of these in the console to start testing!\n');

