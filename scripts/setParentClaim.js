// scripts/setParentClaim.js
// Usage: node scripts/setParentClaim.js <UID>
// Connects to the Firebase Auth emulator (if FIREBASE_AUTH_EMULATOR_HOST set) and sets custom claims

const admin = require('firebase-admin');

const uid = process.argv[2];
if (!uid) {
  console.error('Usage: node scripts/setParentClaim.js <uid>');
  process.exit(1);
}

// Allow overriding via env
const projectId = process.env.FIREBASE_PROJECT_ID || 'pequemente-local';
const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';

// When pointing at the emulator, set the env var so admin SDK uses it
process.env.FIREBASE_AUTH_EMULATOR_HOST = emulatorHost;

// Initialize admin SDK for the project (no credentials required when using emulator)
admin.initializeApp({ projectId });

(async () => {
  try {
    await admin.auth().setCustomUserClaims(uid, { role: 'parentAdmin', userType: 'parent-admin' });
    console.log(`Set parentAdmin claim for ${uid}`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to set custom claim:', err);
    process.exit(2);
  }
})();
