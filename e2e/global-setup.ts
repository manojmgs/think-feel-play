import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Playwright global setup
 *
 * Strict mode (no dev-bypass): ensure the E2E test user exists in the Firebase Auth emulator
 * before any browser tests execute.
 */
export default async function globalSetup() {
  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) {
    throw new Error('VITE_FIREBASE_API_KEY is missing. Ensure it exists in the repo root .env file.');
  }

  const email = process.env.VITE_E2E_TEST_USER_EMAIL || 'test-parent@pequemente.test';
  const password = process.env.VITE_E2E_TEST_USER_PASSWORD || 'TestPass123!';

  const emulatorBase = process.env.FIREBASE_AUTH_EMULATOR_HOST
    ? `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`
    : 'http://127.0.0.1:9099';

  const signUpUrl = `${emulatorBase}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`;
  const signInUrl = `${emulatorBase}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`;

  const trySignIn = async (): Promise<boolean> => {
    const resp = await fetch(signInUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    });

    if (resp.ok) return true;

    const json = (await resp.json().catch(() => null)) as unknown;
    const msg = (json as { error?: { message?: string } } | null)?.error?.message;
    if (msg === 'EMAIL_NOT_FOUND') return false;

    throw new Error(`Auth emulator sign-in failed in globalSetup: ${resp.status} ${JSON.stringify(json)}`);
  };

  const exists = await trySignIn();
  if (exists) return;

  const createResp = await fetch(signUpUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });

  const createJson = (await createResp.json().catch(() => null)) as unknown;
  if (!createResp.ok) {
    throw new Error(`Auth emulator sign-up failed in globalSetup: ${createResp.status} ${JSON.stringify(createJson)}`);
  }

  const okAfter = await trySignIn();
  if (!okAfter) {
    throw new Error('Auth emulator user creation did not persist; still cannot sign in after signUp.');
  }
}
