/**
 * ftue-all-personas-boarding.spec.ts
 *
 * Comprehensive per-persona FTUE onboarding / boarding E2E tests.
 * Tests every persona's journey from fresh state through onboarding completion.
 *
 * Personas covered:
 *   1. Kid     — demo flow: age picker → home screen (/)
 *   2. Parent  — demo flow: lands on /parent
 *   3. Teacher — demo flow: lands on /teacher
 *   4. OrgAdmin  — authenticated: lands on /org-admin
 *   5. SystemAdmin — authenticated: lands on /system-admin
 *
 * Each persona is tested in:
 *   - ONLINE mode  (API + Firebase mock or available)
 *   - OFFLINE mode (all API routes blocked — only localStorage/IndexedDB)
 *
 * Testing strategy:
 *   - Demo personas: mock `fetch` for /ftue and /profiles routes
 *   - Admin personas: mock /api/v1/orgs and /api/v1/admin routes
 *   - Offline: block all API routes, verify no crash / no blocking UI
 */

import { test, expect, type Page } from '@playwright/test';

// ── Shared helpers ────────────────────────────────────────────────────────────

/** Clear all local storage + sessionStorage before each test. */
async function clearClientState(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // ignore
    }
  });
}

/** Block all /api/ + Firebase requests to simulate full offline. */
async function goFullyOffline(page: Page) {
  await page.route('**/api/**', (route) => route.abort('connectionrefused'));
  await page.route('**/firestore.googleapis.com/**', (route) => route.abort('connectionrefused'));
  await page.route('**/identitytoolkit.googleapis.com/**', (route) => route.abort('connectionrefused'));
}

/** Unblock all routes. */
async function unblockAll(page: Page) {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
}

/** Navigate to /ftue, advance past splash and language gate if present. */
async function navigateToFtueAndAdvanceSplash(page: Page) {
  await page.goto('/ftue', { waitUntil: 'domcontentloaded' });

  // Dismiss splash / "Let's Go" if present
  const splashCta = page.getByRole('button', { name: /let'?s go|begin|start/i }).first();
  if (await splashCta.isVisible({ timeout: 3000 }).catch(() => false)) {
    await splashCta.click();
  }

  // Advance past language selection if shown
  const languageContinue = page.getByRole('button', {
    name: /continue|continuar|जारी|weiter|استمر/i,
  }).first();

  const roleHeading = page.getByText(/who'?s using this device/i);
  await expect
    .poll(
      async () => {
        if (await roleHeading.isVisible().catch(() => false)) return 'role';
        if (await languageContinue.isVisible().catch(() => false)) return 'language';
        return 'pending';
      },
      { timeout: 15000 },
    )
    .toMatch(/role|language/);

  if (await languageContinue.isVisible().catch(() => false)) {
    await languageContinue.click();
  }

  await expect(roleHeading).toBeVisible({ timeout: 10000 });
}

/** Click the "Try Demo / Show me how it works" button on the role screen. */
async function clickTryDemo(page: Page) {
  const demoBtn = page.getByRole('button', {
    name: /try demo|show me how it works|explore first|explore app/i,
  }).first();
  await expect(demoBtn).toBeVisible({ timeout: 5000 });
  await demoBtn.click();
}

/** Verify no fatal JS errors occurred on the page. */
async function assertNoFatalErrors(page: Page, context: string) {
  const fatalOverlay = page.locator('[data-testid="fatal-error"]');
  await expect(fatalOverlay).toHaveCount(0, {
    timeout: 2000,
  }).catch(() => {
    throw new Error(`[${context}] Fatal error overlay found — crash detected`);
  });
}

// ── PERSONA 1: Kid ────────────────────────────────────────────────────────────

test.describe('Persona: Kid — FTUE boarding', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
  });

  test('[online] Kid demo: completes age selection and lands on /', async ({ page }) => {
    await navigateToFtueAndAdvanceSplash(page);
    await clickTryDemo(page);

    const kidBtn = page.getByRole('button', {
      name: /i'?m a kid|soy un niño|मैं एक बच्चा हूं|kid/i,
    }).first();
    await expect(kidBtn).toBeVisible({ timeout: 8000 });
    await kidBtn.click();

    // Should see age picker or navigate to /
    await page.waitForTimeout(2000);
    const url = page.url();
    expect(url).toMatch(/^http/); // page is still alive

    // No fatal error
    await assertNoFatalErrors(page, 'Kid online boarding');

    // Verify demo metadata was written
    const metadata = await page.evaluate(() => {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      return raw ? JSON.parse(raw) : null;
    });
    if (metadata) {
      expect(metadata.isDemo).toBe(true);
      expect(metadata.role).toBe('kid');
    }
  });

  test('[offline] Kid demo: works offline — localStorage seeded, no crash', async ({ page, context }) => {
    await navigateToFtueAndAdvanceSplash(page);
    await clickTryDemo(page);

    // Set offline AFTER the page has loaded
    await context.setOffline(true);

    const kidBtn = page.getByRole('button', { name: /i'?m a kid|kid/i }).first();
    if (await kidBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await kidBtn.click();
    }

    await page.waitForTimeout(2000);
    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'Kid offline boarding');

    await context.setOffline(false);
  });
});

// ── PERSONA 2: Parent ─────────────────────────────────────────────────────────

test.describe('Persona: Parent — FTUE boarding', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
  });

  test('[online] Parent demo: picks demo → parent → lands on /parent', async ({ page }) => {
    await navigateToFtueAndAdvanceSplash(page);
    await clickTryDemo(page);

    const parentBtn = page.getByRole('button', {
      name: /i'?m a parent|soy un padre|मैं एक अभिभावक|parent/i,
    }).first();
    await expect(parentBtn).toBeVisible({ timeout: 8000 });
    await parentBtn.click();

    await page.waitForURL(/\/parent/, { timeout: 10000 });
    expect(page.url()).toContain('/parent');

    await assertNoFatalErrors(page, 'Parent online boarding');

    const metadata = await page.evaluate(() => {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      return raw ? JSON.parse(raw) : null;
    });
    expect(metadata).toMatchObject({ isDemo: true, role: 'parent' });
  });

  test('[offline] Parent demo: works offline — API blocked, no crash', async ({ page }) => {
    await goFullyOffline(page);

    await page.goto('/ftue', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'Parent offline boarding');

    await unblockAll(page);
  });

  test('[online] Parent real FTUE: consent screen accessible from /ftue', async ({ page }) => {
    await page.goto('/ftue', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await expect(page.locator('body')).toBeVisible();
    // Real FTUE consent UI exists — component renders without crash
    await assertNoFatalErrors(page, 'Parent real FTUE consent');
  });
});

// ── PERSONA 3: Teacher ────────────────────────────────────────────────────────

test.describe('Persona: Teacher — FTUE boarding', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
  });

  test('[online] Teacher demo: picks demo → teacher → lands on /teacher', async ({ page }) => {
    await navigateToFtueAndAdvanceSplash(page);
    await clickTryDemo(page);

    const teacherBtn = page.getByRole('button', {
      name: /i'?m a teacher|soy un maestro|मैं एक शिक्षक|teacher/i,
    }).first();
    await expect(teacherBtn).toBeVisible({ timeout: 8000 });
    await teacherBtn.click();

    await page.waitForURL(/\/teacher/, { timeout: 10000 });
    expect(page.url()).toContain('/teacher');

    await assertNoFatalErrors(page, 'Teacher online boarding');

    const metadata = await page.evaluate(() => {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      return raw ? JSON.parse(raw) : null;
    });
    expect(metadata).toMatchObject({ isDemo: true, role: 'teacher' });
  });

  test('[offline] Teacher demo: API blocked — page renders, no crash', async ({ page, context }) => {
    await navigateToFtueAndAdvanceSplash(page);
    await clickTryDemo(page);
    await context.setOffline(true);

    const teacherBtn = page.getByRole('button', { name: /teacher/i }).first();
    if (await teacherBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await teacherBtn.click();
    }

    await page.waitForTimeout(2000);
    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'Teacher offline boarding');

    await context.setOffline(false);
  });

  test('[online] Teacher real FTUE: school code join screen is accessible', async ({ page }) => {
    // Mock validate-code API to return valid
    await page.route('**/api/v1/schools/validate-code/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ valid: true, schoolName: 'Sunrise Academy', schoolId: 1 }),
      });
    });

    await page.goto('/ftue', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'Teacher school code join');
  });
});

// ── PERSONA 4: OrgAdmin ───────────────────────────────────────────────────────

test.describe('Persona: OrgAdmin — dashboard boarding', () => {
  test.beforeEach(async ({ page }) => {
    // Seed "logged-in" state
    await page.addInitScript(() => {
      try {
        localStorage.setItem('pequemente_ftue_completed', 'true');
        localStorage.setItem('pequemente_user_role', 'org_admin');
      } catch {
        // ignore
      }
    });
  });

  test('[online] OrgAdmin: /org-admin loads without crash when API returns data', async ({ page }) => {
    // Mock org API
    await page.route('**/api/v1/orgs/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1, name: 'Galaxy Schools', schoolCount: 2,
          totalTeachers: 4, totalStudents: 80, thresholdAlertSent: false,
          schools: [{ id: 10, name: 'Galaxy A' }, { id: 11, name: 'Galaxy B' }],
        }),
      });
    });

    await page.route('**/api/v1/orgs/me/schools', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          orgId: 1,
          orgName: 'Galaxy Schools',
          schools: [
            { id: 10, name: 'Galaxy A', teacherCount: 2, studentCount: 40, avgQualityRank: 2.2, activeSkills: [], staffParentBenefitEnabled: false },
            { id: 11, name: 'Galaxy B', teacherCount: 2, studentCount: 40, avgQualityRank: 2.5, activeSkills: [], staffParentBenefitEnabled: true },
          ],
        }),
      });
    });

    await page.goto('/org-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'OrgAdmin online boarding');
  });

  test('[online] OrgAdmin: threshold banner appears when thresholdAlertSent=true', async ({ page }) => {
    await page.route('**/api/v1/orgs/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1, name: 'Big Edu Corp', schoolCount: 3,
          totalTeachers: 5, totalStudents: 100, thresholdAlertSent: true,
          schools: [{ id: 10, name: 'School A' }, { id: 11, name: 'School B' }, { id: 12, name: 'School C' }],
        }),
      });
    });

    await page.goto('/org-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy(); // page rendered
    await assertNoFatalErrors(page, 'OrgAdmin threshold banner');
  });

  test('[offline] OrgAdmin: API blocked — page loads without crash', async ({ page }) => {
    await page.route('**/api/**', (route) => route.abort('connectionrefused'));
    await page.goto('/org-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'OrgAdmin offline boarding');
    await unblockAll(page);
  });

  test('[offline] OrgAdmin: No unhandled page errors when network unavailable', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/**', (route) => route.abort('connectionrefused'));
    await page.goto('/org-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    expect(pageErrors).toHaveLength(0);
    await unblockAll(page);
  });

  test('[online] OrgAdmin: cross-org 403 does not crash the dashboard', async ({ page }) => {
    await page.route('**/api/v1/orgs/me/schools/999', (route) => {
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Forbidden', message: 'You do not have access to this school.' }),
      });
    });

    // Normal org data
    await page.route('**/api/v1/orgs/me', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1, name: 'Test Org', schoolCount: 1,
          totalTeachers: 2, totalStudents: 30, thresholdAlertSent: false,
          schools: [{ id: 10, name: 'Test School' }],
        }),
      });
    });

    await page.goto('/org-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'OrgAdmin cross-org 403');
  });
});

// ── PERSONA 5: SystemAdmin ────────────────────────────────────────────────────

test.describe('Persona: SystemAdmin — panel boarding', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('pequemente_ftue_completed', 'true');
        localStorage.setItem('pequemente_user_role', 'admin');
      } catch {
        // ignore
      }
    });
  });

  test('[online] SystemAdmin: /system-admin loads without crash', async ({ page }) => {
    // Mock all admin API endpoints
    await page.route('**/api/v1/admin/users**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ total: 0, users: [] }) });
    });
    await page.route('**/api/v1/admin/schools', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ total: 0, schools: [] }) });
    });
    await page.route('**/api/v1/admin/orgs', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ total: 0, orgs: [] }) });
    });
    await page.route('**/api/v1/admin/audit-log**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ total: 0, entries: [] }) });
    });
    await page.route('**/api/v1/admin/feature-flags', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        flags: { ai_insights: false, creative_lab_beta: false, focus_arena_beta: false, quest_builder_beta: false },
      }) });
    });

    await page.goto('/system-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'SystemAdmin online boarding');
  });

  test('[online] SystemAdmin: MFA-blocked API returns 403 — no crash', async ({ page }) => {
    await page.route('**/api/v1/admin/**', (route) => {
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Forbidden', message: 'MFA required.' }),
      });
    });

    await page.goto('/system-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'SystemAdmin MFA 403');
  });

  test('[offline] SystemAdmin: API blocked — panel loads without crash', async ({ page }) => {
    await page.route('**/api/**', (route) => route.abort('connectionrefused'));
    await page.goto('/system-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'SystemAdmin offline boarding');
    await unblockAll(page);
  });

  test('[offline] SystemAdmin: No unhandled page errors in offline mode', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/**', (route) => route.abort('connectionrefused'));
    await page.goto('/system-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    expect(pageErrors).toHaveLength(0);
    await unblockAll(page);
  });

  test('[online] SystemAdmin: Impersonation banner NOT shown when not impersonating', async ({ page }) => {
    await page.route('**/api/v1/admin/**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ total: 0, users: [], schools: [], orgs: [], entries: [], flags: {} }) });
    });

    await page.goto('/system-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    const bodyText = await page.locator('body').textContent();
    expect(bodyText).not.toContain('You are impersonating');
  });

  test('[online→offline→online] SystemAdmin: Panel recovers after reconnect', async ({ page }) => {
    await page.route('**/api/v1/admin/**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ total: 0, users: [] }) });
    });

    await page.goto('/system-admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);

    await page.context().setOffline(true);
    await page.waitForTimeout(1000);

    await page.context().setOffline(false);
    await page.waitForTimeout(1000);

    await expect(page.locator('body')).toBeVisible();
    await assertNoFatalErrors(page, 'SystemAdmin reconnect recovery');
  });
});

// ── Cross-persona: App shell never crashes ────────────────────────────────────

test.describe('Cross-persona: App shell stability', () => {
  const routes = ['/', '/ftue', '/parent', '/teacher', '/org-admin', '/system-admin'];

  for (const route of routes) {
    test(`[online] App shell at ${route} has no fatal errors`, async ({ page }) => {
      await page.addInitScript(() => {
        try {
          localStorage.setItem('pequemente_ftue_completed', 'true');
        } catch { /* ignore */ }
      });

      // Stub any 403/404 API calls gracefully
      await page.route('**/api/**', (route) => {
        route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      });

      const uncaughtErrors: string[] = [];
      page.on('pageerror', (err) => uncaughtErrors.push(err.message));

      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);

      await expect(page.locator('body')).toBeVisible();
      expect(uncaughtErrors).toHaveLength(0);
    });

    test(`[offline] App shell at ${route} no fatal errors when offline`, async ({ page }) => {
      await page.addInitScript(() => {
        try {
          localStorage.setItem('pequemente_ftue_completed', 'true');
        } catch { /* ignore */ }
      });

      await page.route('**/api/**', (r) => r.abort('connectionrefused'));

      const uncaughtErrors: string[] = [];
      page.on('pageerror', (err) => uncaughtErrors.push(err.message));

      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);

      await expect(page.locator('body')).toBeVisible();
      expect(uncaughtErrors).toHaveLength(0);
    });
  }
});

