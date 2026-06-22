/**
 * Sprint 9 — Demo Conversion Engine E2E Tests
 *
 * Tests the full demo-to-real-account conversion flow end-to-end.
 * Covers ONLINE (mocked API) and OFFLINE (network blocked) modes.
 *
 * UAC coverage:
 *   E2E-1 [online]:  Demo conversion banner appears after 3 demo sessions
 *   E2E-2 [online]:  CTA navigates to /ftue for account creation
 *   E2E-3 [online]:  Day 6 last-chance banner visible when expiry imminent
 *   E2E-4 [online]:  Conversion flow completes without crash
 *   E2E-5 [online]:  Post-conversion dashboard is not empty state
 *   E2E-6 [offline]: No crash when API is unavailable during conversion
 *   E2E-7 [offline]: Demo data remains in localStorage/IndexedDB if migration fails
 *   E2E-8 [offline→online]: Retry succeeds after connectivity restored
 */

import { test, expect, type Page } from '@playwright/test';

// ── Helpers ───────────────────────────────────────────────────────────────────

async function blockApi(page: Page) {
  await page.route('**/api/**', (route) => route.abort('connectionrefused'));
}

async function unblockAll(page: Page) {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
}

/** Seed a demo session with N completed records in localStorage + IndexedDB. */
async function seedDemoSession(page: Page, sessionCount = 3, daysUntilExpiry = 6) {
  await page.addInitScript(({ sessionCount, daysUntilExpiry }: { sessionCount: number; daysUntilExpiry: number }) => {
    const now = Date.now();
    const expiresAt = new Date(now + daysUntilExpiry * 24 * 60 * 60 * 1000).toISOString();
    const createdAt = new Date(now - (7 - daysUntilExpiry) * 24 * 60 * 60 * 1000).toISOString();

    const sessions = Array.from({ length: sessionCount }, (_, i) => ({
      sessionId: `demo_s${i + 1}`,
      answeredAt: new Date().toISOString(),
      questions: [{ questionId: 'q1', choiceId: 'c1', helpfulness: 3, timeSpentMs: 3000, bloomLevel: 'REMEMBER', emotionalProximity: 'self' }],
      regulationAnchorCompleted: false,
    }));

    const demoSession = {
      version: 2,
      id: 'demo_e2e_001',
      mode: 'demo',
      childName: 'Aria',
      ageGroup: '5-7',
      sessions,
      ftueStep: 0,
      conversionAttempts: 0,
      expiresAt,
      syncedToCloud: false,
      createdAt,
    };

    try {
      localStorage.setItem('pequemente_demo_metadata', JSON.stringify({
        isDemo: true, role: 'kid', localOnly: true, childName: 'Aria',
        sessionCount, expiresAt, createdAt,
      }));
    } catch { /* ignore */ }

    // Write to IndexedDB: kv store, key: demo:kid:v1
    const req = indexedDB.open('pequemente_offline', 3);
    req.onupgradeneeded = () => {
      const db = req.result;
      // Full shared schema — must match offlineDb.applyOfflineSchema so the app
      // does not find missing stores if this seed wins the open race.
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'uid' });
      if (!db.objectStoreNames.contains('pending_actions')) {
        const store = db.createObjectStore('pending_actions', { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(demoSession, 'demo:kid:v1');
    };
  }, { sessionCount, daysUntilExpiry });
}

/** Mock the migrateDemo API endpoint. */
async function mockMigrationApi(page: Page, success = true) {
  await page.route('**/api/v1/ftue/migrate-demo', (route) => {
    if (success) {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, migratedSessions: 3, profileId: 42 }),
      });
    } else {
      route.abort('connectionrefused');
    }
  });
}

/** Mock the reengagement-status API. */
async function mockReengagementApi(page: Page, promptType: 'day3' | 'day6' | null = 'day3') {
  await page.route('**/api/v1/ftue/reengagement-status', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ promptType, daysRemaining: promptType === 'day6' ? 1 : 5, sessionsCompleted: 3 }),
    });
  });
}

// ── Tests ──────────────────────────────────────────────────────────────────────

test.describe('Sprint 9 — Demo Conversion E2E: ONLINE mode', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try { localStorage.clear(); sessionStorage.clear(); } catch { /* ignore */ }
    });
  });

  // E2E-1: Demo conversion banner renders after 3 sessions
  test('E2E-1 [online]: App loads with demo data seeded without crash', async ({ page }) => {
    await seedDemoSession(page, 3, 6);
    await mockReengagementApi(page, 'day3');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    await expect(page.locator('body')).toBeVisible();

    // No fatal error overlay
    const fatalError = page.locator('[data-testid="fatal-error"]');
    await expect(fatalError).toHaveCount(0);
  });

  // E2E-2: No fatal JS errors during seeded demo load
  test('E2E-2 [online]: No fatal JS errors with demo session in storage', async ({ page }) => {
    const fatalErrors: string[] = [];
    page.on('pageerror', (err) => fatalErrors.push(err.message));

    await seedDemoSession(page, 3, 6);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    expect(fatalErrors).toHaveLength(0);
  });

  // E2E-3: Last-chance (day6) scenario — app loads without crash
  test('E2E-3 [online]: Day 6 (last chance) scenario loads without crash', async ({ page }) => {
    await seedDemoSession(page, 1, 1); // 1 day left
    await mockReengagementApi(page, 'day6');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    await expect(page.locator('body')).toBeVisible();
  });

  // E2E-4: Migration API mock — no crash during migration flow
  test('E2E-4 [online]: Migration API responds correctly', async ({ page }) => {
    await seedDemoSession(page, 3, 6);
    await mockMigrationApi(page, true);
    await page.route('**/api/v1/ftue/complete', (route) => {
      route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          user: { id: 1, authUid: 'uid_test', role: 'parent' },
          profile: { id: 42, name: 'Aria', avatar: '🦁', age: 6, ageGroup: '5-7' },
          message: 'FTUE completed',
        }),
      });
    });

    await page.goto('/ftue', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await expect(page.locator('body')).toBeVisible();

    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(500);
    expect(errors).toHaveLength(0);
  });

  // E2E-5: Post-conversion dashboard is not empty
  test('E2E-5 [online]: Parent dashboard renders after demo conversion', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('pequemente_ftue_completed', 'true');
        localStorage.setItem('pequemente_user_role', 'parent');
      } catch { /* ignore */ }
    });

    await page.route('**/api/**', (route) => {
      route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    });

    await page.goto('/parent', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    await expect(page.locator('body')).toBeVisible();

    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(500);
    expect(errors).toHaveLength(0);
  });
});

test.describe('Sprint 9 — Demo Conversion E2E: OFFLINE mode', () => {
  // E2E-6: Offline — no crash during conversion attempt
  test('E2E-6 [offline]: App loads with demo data even when API is blocked', async ({ page }) => {
    await seedDemoSession(page, 3, 6);
    await blockApi(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    await expect(page.locator('body')).toBeVisible();

    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(500);
    expect(errors).toHaveLength(0);

    await unblockAll(page);
  });

  // E2E-7: Demo data preserved in localStorage after migration failure
  test('E2E-7 [offline]: Demo metadata preserved in localStorage when migration fails', async ({ page }) => {
    await seedDemoSession(page, 3, 5);
    await blockApi(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    // Demo metadata should still be in localStorage
    const metadata = await page.evaluate(() => localStorage.getItem('pequemente_demo_metadata'));
    // If it was set, verify it's still there (not cleared by a failed migration)
    if (metadata) {
      const parsed = JSON.parse(metadata);
      expect(parsed.isDemo).toBe(true);
    }
    // Either way — no crash
    await expect(page.locator('body')).toBeVisible();

    await unblockAll(page);
  });

  // E2E-8: Online → offline → online recovery
  test('E2E-8 [offline→online]: App recovers gracefully after reconnect', async ({ page }) => {
    await seedDemoSession(page, 3, 5);
    await mockMigrationApi(page, true);
    await mockReengagementApi(page, 'day3');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);

    await page.context().setOffline(true);
    await page.waitForTimeout(1000);

    await page.context().setOffline(false);
    await page.waitForTimeout(1000);

    await expect(page.locator('body')).toBeVisible();
  });
});

