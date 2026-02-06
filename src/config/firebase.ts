// src/config/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAnalytics, type Analytics } from "firebase/analytics";

// Prefer Vite environment variables (VITE_FIREBASE_*). If they're not provided (local/dev),
// fall back to the explicit hardcoded config below so the app works without env setup.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "AIzaSyAFq736VxEJ2QCPmSMne0xgD47Rxiwz19Y",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "think-feel-play.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "think-feel-play",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "think-feel-play.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "329642866374",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "1:329642866374:web:1666ee9e4ea948526a89c7",
  // measurementId is optional
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? "G-FPH0Y270JP"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize analytics only in browser environments and when supported.
// Some environments (SSR, test runners, Docker containers without window) will not have analytics.
let _analytics: Analytics | null = null;
if (typeof window !== 'undefined') {
  try {
    // getAnalytics may throw if analytics is not supported in the current environment.
    _analytics = getAnalytics(app);
    console.log('[firebase] Analytics initialized');
  } catch (err) {
    // Fail gracefully - analytics is optional for local dev/test.
    console.warn('[firebase] Analytics not available in this environment:', err && (err as Error).message);
    _analytics = null;
  }
}

export const analytics = _analytics;

// Emulator wiring
// Use Vite env var VITE_FIREBASE_USE_EMULATOR to opt-in. For convenience, also accept
// FIREBASE_USE_EMULATOR (non-VITE) which is useful when docker-compose sets env files for services.
// Priority: VITE_FIREBASE_USE_EMULATOR -> FIREBASE_USE_EMULATOR -> 'false'
const rawUseEmulator = (import.meta.env.VITE_FIREBASE_USE_EMULATOR as string) ?? (import.meta.env.FIREBASE_USE_EMULATOR as string) ?? 'false';
const useEmulator = rawUseEmulator === 'true';

if (useEmulator) {
  // Allow override of auth emulator host: check VITE_FIREBASE_AUTH_EMULATOR_HOST first then FIREBASE_AUTH_EMULATOR_HOST
  const rawAuthHost = (import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_HOST as string) || (import.meta.env.FIREBASE_AUTH_EMULATOR_HOST as string) || '127.0.0.1:9099';
  // Ensure proper URL with protocol for connectAuthEmulator
  const authUrl = rawAuthHost.startsWith('http://') || rawAuthHost.startsWith('https://')
    ? rawAuthHost
    : `http://${rawAuthHost}`;

  try {
    connectAuthEmulator(auth, authUrl, { disableWarnings: true });
    console.info(`[firebase] Connected Auth emulator at ${authUrl}`);
  } catch (err) {
    console.warn('[firebase] Failed to connect to Auth emulator:', err);
  }

  // Firestore emulator host/port
  const fsHostRaw = (import.meta.env.VITE_FIRESTORE_EMULATOR_HOST as string) || (import.meta.env.FIRESTORE_EMULATOR_HOST as string) || '127.0.0.1';
  const fsPortRaw = (import.meta.env.VITE_FIRESTORE_EMULATOR_PORT as string) || (import.meta.env.FIRESTORE_EMULATOR_PORT as string) || '8080';
  const fsPort = Number(fsPortRaw) || 8080;
  try {
    connectFirestoreEmulator(db, fsHostRaw, fsPort);
    console.info(`[firebase] Connected Firestore emulator at ${fsHostRaw}:${fsPort}`);
  } catch (err) {
    console.warn('[firebase] Failed to connect to Firestore emulator:', err);
  }

  console.log("🔥 Connected to Firebase Emulator Suite (auth/firestore)");
} else {
  if (import.meta.env.DEV) {
    console.log("⚠️ DEV mode and not using emulator — connecting to production Firebase for local testing");
  } else {
    console.log("ℹ️ Production mode — connecting to production Firebase");
  }
}
