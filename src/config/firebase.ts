// src/config/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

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

// Connect to emulator in development only if explicitly enabled via VITE_FIREBASE_USE_EMULATOR
// Default is now 'false' so local dev uses the real Firebase project unless you opt in.
const useEmulator = (import.meta.env.VITE_FIREBASE_USE_EMULATOR ?? 'false') === 'true';
if (import.meta.env.DEV && useEmulator) {
  // http://localhost:9099
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

  // Firestore emulator runs on 8080 by default in the emulator suite.
  // Allow override so local setups stay flexible.
  const fsPort = Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT ?? 8080);
  connectFirestoreEmulator(db, '127.0.0.1', fsPort);

  console.log("🔥 Connected to Firebase Auth & Firestore Emulator", { fsPort });
} else if (import.meta.env.DEV && !useEmulator) {
  console.log("⚠️ DEV mode and not using emulator — connecting to production Firebase for local testing");
}
