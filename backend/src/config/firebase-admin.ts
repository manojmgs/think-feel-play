/**
 * Firebase Admin SDK Configuration
 */

import admin from 'firebase-admin';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

// Helper to load service account from env or file
function loadServiceAccount(): any | null {
  // Priority 1: FIREBASE_SERVICE_ACCOUNT_JSON (raw JSON or base64)
  const envRaw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (envRaw) {
    try {
      // If it looks like JSON, parse directly
      if (envRaw.trim().startsWith('{')) {
        return JSON.parse(envRaw);
      }
      // Otherwise try base64 decode
      const decoded = Buffer.from(envRaw, 'base64').toString('utf8');
      return JSON.parse(decoded);
    } catch (e) {
      console.warn('⚠️ FIREBASE_SERVICE_ACCOUNT_JSON present but failed to parse:', e);
    }
  }

  // Priority 2: GOOGLE_APPLICATION_CREDENTIALS file path
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || '/app/config/firebase-service-account.json';
  try {
    if (fs.existsSync(credPath)) {
      const fileContent = fs.readFileSync(credPath, 'utf8');
      return JSON.parse(fileContent);
    }
  } catch (e) {
    // ignore
  }

  return null;
}

// Initialize Firebase Admin only once
if (!admin.apps.length) {
  try {
    const serviceAccount = loadServiceAccount();

    // If emulator mode requested, initialize with projectId (no credentials) but warn
    const useEmulator = (process.env.FIREBASE_USE_EMULATOR || 'false').toLowerCase() === 'true';

    // Normalize emulator host for Docker: Admin SDK reads FIREBASE_AUTH_EMULATOR_HOST from env.
    // It must be host:port (no scheme). In docker-compose, the emulator is reachable as 'firebase:9099'.
    if (useEmulator) {
      const raw = process.env.FIREBASE_AUTH_EMULATOR_HOST;
      if (raw) {
        process.env.FIREBASE_AUTH_EMULATOR_HOST = raw
          .replace(/^https?:\/\//, '')
          .trim();
      }
    }

    if (serviceAccount) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id || 'think-feel-play'
      });
      console.log('✅ Firebase Admin initialized with service account (from env or file)');
    } else if (useEmulator) {
      // Initialize with projectId only. NOTE: Some admin SDK features may be limited without creds.
      admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || 'think-feel-play' });
      console.log('⚠️ Firebase Admin initialized in EMULATOR mode (no service account). Use only for local testing.');
      if (!process.env.FIREBASE_AUTH_EMULATOR_HOST) {
        console.log('ℹ️ To use the Firebase Auth emulator, set FIREBASE_AUTH_EMULATOR_HOST=firebase:9099 (in docker) or localhost:9099 (on host).');
      } else {
        console.log('ℹ️ Using FIREBASE_AUTH_EMULATOR_HOST=', process.env.FIREBASE_AUTH_EMULATOR_HOST);
      }
    } else if (process.env.FIREBASE_PROJECT_ID) {
      // Try application default (useful if running in GCP or service account is provided via env var)
      admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
      console.log('⚠️ Firebase Admin initialized without explicit service account (limited functionality)');
    } else {
      // Last resort: attempt applicationDefault (may fail)
      admin.initializeApp();
      console.log('⚠️ Firebase Admin initialized with default credentials (may fail if none available)');
    }
  } catch (error) {
    console.error('❌ Firebase Admin initialization failed:', error);
  }
}

export const firebaseAdmin = admin;
export const auth = admin.auth();
export const messaging = admin.messaging();

/**
 * Verify Firebase ID token
 */
export async function verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken | null> {
  try {
    const decodedToken = await auth.verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * Send push notification via FCM
 */
export async function sendPushNotification(
  token: string,
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<string | null> {
  try {
    const message: admin.messaging.Message = {
      token,
      notification: {
        title,
        body
      },
      data,
      webpush: {
        notification: {
          icon: '/icons/icon-192.png',
          badge: '/icons/badge-72.png'
        }
      }
    };

    const response = await messaging.send(message);
    console.log('✅ Push notification sent:', response);
    return response;
  } catch (error) {
    console.error('❌ Failed to send push notification:', error);
    return null;
  }
}

/**
 * Send notification to multiple devices
 */
export async function sendMulticastNotification(
  tokens: string[],
  title: string,
  body: string,
  data?: Record<string, string>
): Promise<admin.messaging.BatchResponse | null> {
  try {
    const message: admin.messaging.MulticastMessage = {
      tokens,
      notification: {
        title,
        body
      },
      data
    };

    const response = await messaging.sendEachForMulticast(message);
    console.log(`✅ Multicast sent: ${response.successCount}/${tokens.length} successful`);
    return response;
  } catch (error) {
    console.error('❌ Failed to send multicast notification:', error);
    return null;
  }
}

export default firebaseAdmin;
