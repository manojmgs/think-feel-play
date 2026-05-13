import { test, expect, type Page } from '@playwright/test';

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

async function openFtueRolePicker(page: Page) {
  await page.goto('/ftue');

  const splashCta = page.getByRole('button', { name: /let's go/i });
  if (await splashCta.isVisible().catch(() => false)) {
    await expect(splashCta).toBeEnabled({ timeout: 10000 });
    await splashCta.click();
  }

  const languageContinue = page.getByRole('button', { name: /continue|continuar|जारी रखें|weiter|استمر/i }).first();
  const roleHeading = page.getByText(/who's using this device\?/i);

  await expect.poll(async () => {
    if (await roleHeading.isVisible().catch(() => false)) return 'role';
    if (await languageContinue.isVisible().catch(() => false)) return 'language';
    return 'pending';
  }, { timeout: 15000 }).toMatch(/role|language/);

  if (await languageContinue.isVisible().catch(() => false)) {
    await languageContinue.click();
  }

  await expect(roleHeading).toBeVisible({ timeout: 10000 });
}

async function openDemoChooser(page: Page) {
  await openFtueRolePicker(page);
  await page.getByRole('button', { name: /try demo|show me how it works first/i }).click();
}

test.describe('FTUE demo personas', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
  });

  test('parent demo opens locally without account creation', async ({ page }) => {
    await openDemoChooser(page);
    await page.getByRole('button', { name: /i'm a parent|soy un padre|मैं एक अभिभावक हूं/i }).click();

    await page.waitForURL(/\/parent$/, { timeout: 10000 });

    const metadata = await page.evaluate(() => {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      return raw ? JSON.parse(raw) : null;
    });

    expect(metadata).toMatchObject({
      isDemo: true,
      role: 'parent',
      localOnly: true,
    });
  });

  test('teacher demo opens locally without account creation', async ({ page }) => {
    await openDemoChooser(page);
    await page.getByRole('button', { name: /i'm a teacher|soy un maestro|मैं एक शिक्षक हूं/i }).click();

    await page.waitForURL(/\/teacher$/, { timeout: 10000 });

    const metadata = await page.evaluate(() => {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      return raw ? JSON.parse(raw) : null;
    });

    expect(metadata).toMatchObject({
      isDemo: true,
      role: 'teacher',
      localOnly: true,
    });
  });

  test('kid demo continues offline after the shell has loaded', async ({ page, context }) => {
    await openDemoChooser(page);
    await context.setOffline(true);

    await page.getByRole('button', { name: /i'm a kid|soy un niño|मैं एक बच्चा हूं/i }).click();
    await expect(page.getByText(/how old are you\?/i)).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: /continue|continuar|जारी रखें|weiter|استمر/i }).click();

    await page.waitForURL(/\/$/, { timeout: 10000 });

    const metadata = await page.evaluate(() => {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      return raw ? JSON.parse(raw) : null;
    });

    expect(metadata).toMatchObject({
      isDemo: true,
      role: 'kid',
      localOnly: true,
    });

    await context.setOffline(false);
  });
});

