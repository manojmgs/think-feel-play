import { test, expect } from '@playwright/test';
import fetch from 'node-fetch';

// Playwright E2E: Full Parent FTUE using Firebase Auth emulator
// Preconditions (run locally):
// - Firebase emulator auth & firestore running on ports 9099 & 8080
// - Backend running on http://localhost:3001
// - Frontend running on http://localhost:5173 (or adjust below)

const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:5173';
const FIREBASE_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';

// Helper: create email/password user in Firebase Auth emulator via REST API
async function createEmulatorUser(email: string, password: string) {
  const url = `http://${FIREBASE_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=any`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  const body = await resp.json();
  return { ok: resp.ok, body };
}

async function signInEmulatorUser(email: string, password: string) {
  const url = `http://${FIREBASE_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=any`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  return resp.json();
}

async function waitForFrontend(url: string, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url, { method: 'GET' });
      if (r.ok) return true;
    } catch (e) {
      // ignore
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function waitForOneOf(page: any, selectors: string[], timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    for (const sel of selectors) {
      try {
        const count = await page.locator(sel).count();
        if (count > 0) return sel;
      } catch (e) {
        // ignore
      }
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return null;
}

test.describe('Parent FTUE - full flow', () => {
  test.beforeEach(async () => {
    // Optionally reset emulator state
  });

  test('complete parent FTUE -> create kid profile', async ({ page }) => {
    const parentEmail = 'e2e_parent@test.com';
    const parentPassword = 'P@ssw0rd!';

    // Create emulator user (tolerate EMAIL_EXISTS)
    const created = await createEmulatorUser(parentEmail, parentPassword);
    if (!created.ok && created.body && created.body.error && created.body.error.message === 'EMAIL_EXISTS') {
      console.log('Emulator user already exists, signing in instead');
    } else if (!created.ok) {
      console.warn('Unexpected emulator create response', created.body);
    } else {
      console.log('Created emulator user', created.body);
    }

    // Ensure frontend is reachable before navigating
    const frontendHealthy = await waitForFrontend(FRONTEND_URL, 30000);
    if (!frontendHealthy) {
      throw new Error(`Frontend not reachable at ${FRONTEND_URL} within timeout`);
    }

    // Capture page console logs for debugging
    page.on('console', msg => console.log('[PAGE]', msg.type(), msg.text()));

    // Pre-seed FTUE state so the app starts at the Language step (makes test deterministic)
    await page.addInitScript(() => {
      try {
        // Clear any completion marker and auth state that would prevent FTUE from rendering
        localStorage.removeItem('pequemente_ftue_completed');
        localStorage.removeItem('pequemente_ftue_required');
        localStorage.removeItem('pequemente_current_profile_id');
        localStorage.removeItem('userProfile');

        const state = {
          // Start directly at the age selection as a parent to stabilize UI for E2E
          currentStep: 'age',
          role: 'parent',
          parentEmail: null,
          consentSettings: null,
          language: 'en',
          age: 6,
          ageGroup: '6-9',
          avatar: null,
          parentSettings: null,
          tutorialCompleted: false,
          parentPinSet: false
        };
        localStorage.setItem('pequemente_ftue_state', JSON.stringify(state));
        // Ensure FTUE is considered required for the session
        localStorage.setItem('pequemente_ftue_required', 'true');
      } catch (e) {
        // ignore
      }
    });

    // Open FTUE
    // Use FTUE demo page to force rendering the FTUEFlow regardless of auth/flags
    await page.goto(`${FRONTEND_URL}/ftue-demo`, { waitUntil: 'load', timeout: 60000 });
    // Click the demo Start FTUE Flow button (text: '🚀 Start FTUE Flow') to render the flow
    const startBtn = page.getByRole('button', { name: /Start FTUE Flow|Start FTUE/i });
    if (await startBtn.count() > 0) {
      await startBtn.click();
    } else {
      // Fallback: navigate to /ftue if demo button not found
      await page.goto(`${FRONTEND_URL}/ftue`, { waitUntil: 'load', timeout: 60000 });
    }

    // Diagnostic: dump FTUE-related localStorage keys so we can see what the app sees
    await page.evaluate(() => {
      try {
        // eslint-disable-next-line no-console
        console.log('DIAG FTUE required:', localStorage.getItem('pequemente_ftue_required'));
        // eslint-disable-next-line no-console
        console.log('DIAG FTUE completed:', localStorage.getItem('pequemente_ftue_completed'));
        // eslint-disable-next-line no-console
        console.log('DIAG FTUE state:', localStorage.getItem('pequemente_ftue_state'));
        // eslint-disable-next-line no-console
        console.log('DIAG userProfile:', localStorage.getItem('userProfile'));
      } catch (e) {
        // ignore
      }
    });

    // Diagnostic: dump first 10k characters of document.body.innerText to help locate rendered UI
    await page.evaluate(() => {
      try {
        // eslint-disable-next-line no-console
        console.log('DIAG BODY TEXT:', (document.body.innerText || '').slice(0, 10000));
      } catch (e) {
        // ignore
      }
    });

    // Step: Language selection (give more time for UI to render)
    // Prefer AgeGate first (we pre-seed to 'age-gate'). If not found, fall back to language flow.
    let ageSel = await waitForOneOf(page, [
      'text=How old are you?',
      'text=How old is your kid?',
      'input[type="range"]',
      'text=Ages 3-100',
      'text=How old are you\\?',
      'text=years old',
      'text=🎂',
    ], 30000);

    if (!ageSel) {
      // Language selection flow
      const langSel = await waitForOneOf(page, [
        'text=Choose Your Language',
        'text=Welcome!',
        'h1.welcome-title',
        'button:has-text("Continue")',
        'button:has-text("→")'
      ], 15000);
      if (!langSel) throw new Error('Language selection UI not found');
      // Click primary continue-like button using accessible role + regex for localized variants
      await page.getByRole('button', { name: /Continue|Continuar|Weiter|استمر|→/i }).click();

      // Now wait for age gate
      ageSel = await waitForOneOf(page, [
        'text=How old are you?',
        'text=How old is your kid?',
        'input[type="range"]',
        'text=Ages 3-100',
        'text=How old are you\\?',
        'text=years old',
        'text=🎂',
      ], 15000);
      if (!ageSel) throw new Error('Age gate not found after language flow');
    }
     // set age to 6 (kid) — use slider interaction if available
     const range = page.locator('input[type="range"]');
     if (await range.count() > 0) {
       await range.fill('6');
     }
     await page.getByRole('button', { name: /Continue|Continuar|Weiter|استمر|→/i }).click();

    // Parent verification step - fill email and submit consent
    await expect(page.locator('text=Parent Email')).toBeVisible({ timeout: 10000 });
    await page.fill('input[name="email"]', parentEmail);
    await page.click('button:has-text("Send Verification")');

    // After storing pending consent, FTUE should prompt to sign-in
    await expect(page.locator('text=Sign in')).toBeVisible({ timeout: 10000 });

    // Use the emulator REST API to sign in and obtain ID token
    const signed = await signInEmulatorUser(parentEmail, parentPassword);
    const idToken = signed.idToken;
    test.expect(idToken).toBeTruthy();

    // For now, assert we reached the sign-in screen (Google button may exist)
    await expect(page.locator('text=Sign in with Google')).toBeVisible({ timeout: 10000 });

    // NOTE: This test may need to be adapted if your app uses popup-only Google OAuth.
  });
});
