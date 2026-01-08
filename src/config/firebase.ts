// src/config/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";

const firebaseConfig = {
  // Your app's Firebase configuration
  // For now, in development/emulator mode, these values can be dummy placeholders
  // as the emulator will handle requests.
  apiKey: "demo-api-key",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "think-feel-play",
  storageBucket: "think-feel-play.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:1234567890"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Connect to emulator in development
if (import.meta.env.DEV) {
  // http://localhost:9099
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  console.log("🔥 Connected to Firebase Auth Emulator");
}

