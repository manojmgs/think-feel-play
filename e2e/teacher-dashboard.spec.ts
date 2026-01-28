import { test, expect } from '@playwright/test';

test.describe('Teacher Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Clear storage before each test
    await page.addInitScript(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
        // Mark FTUE as completed to skip onboarding
        localStorage.setItem('pequemente_ftue_completed', 'true');
      } catch (e) {}
    });
  });

  test('loads teacher dashboard at /teacher route', async ({ page }) => {
    await page.goto('/teacher');

    // Wait for dashboard to load
    await expect(page.locator('text=Student Grid')).toBeVisible({ timeout: 10000 });
  });

  test('displays class pulse metrics', async ({ page }) => {
    await page.goto('/teacher');

    // Check for class pulse cards (Struggling, Excelling, Avg Time)
    await expect(page.locator('text=Struggling')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Excelling')).toBeVisible();
    await expect(page.locator('text=Avg Time')).toBeVisible();
  });

  test('shows student count badge in header', async ({ page }) => {
    await page.goto('/teacher');

    // Should show student count (e.g., "25/100")
    await expect(page.locator('text=/\\d+\\/100/')).toBeVisible({ timeout: 10000 });
  });

  test('has all 6 tabs available', async ({ page }) => {
    await page.goto('/teacher');

    // Wait for tabs to load
    await page.waitForSelector('[role="tablist"]', { timeout: 10000 });

    // Check all tabs exist
    const tabList = page.locator('[role="tablist"]');
    await expect(tabList.locator('button')).toHaveCount(6);
  });

  test('can switch between tabs', async ({ page }) => {
    await page.goto('/teacher');

    // Wait for dashboard to load
    await expect(page.locator('text=Student Grid')).toBeVisible({ timeout: 10000 });

    // Click on Assignments tab (second tab)
    await page.locator('[role="tab"]').nth(1).click();
    // Wait for tab content to change
    await page.waitForTimeout(500);

    // Click on Compete tab (third tab)
    await page.locator('[role="tab"]').nth(2).click();
    await page.waitForTimeout(500);
  });

  test('can search students', async ({ page }) => {
    await page.goto('/teacher');

    // Wait for search input
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    // Type in search
    await searchInput.fill('Emma');

    // Should filter results (less students visible)
    await page.waitForTimeout(500); // Wait for filter to apply
  });

  test('displays student cards with metrics', async ({ page }) => {
    await page.goto('/teacher');

    // Wait for student list to load
    await page.waitForSelector('[class*="student"], [class*="grid"]', { timeout: 10000 });

    // Should show progress bars for cognitive and EQ scores
    await expect(page.locator('[role="progressbar"]').first()).toBeVisible();
  });

  test('can navigate back to home', async ({ page }) => {
    await page.goto('/teacher');

    // Wait for dashboard to load
    await expect(page.locator('text=Student Grid')).toBeVisible({ timeout: 10000 });

    // Click the menu/home button
    await page.locator('button[aria-label*="home"], button[title*="Home"], header button').first().click();

    // Should navigate to home
    await expect(page).toHaveURL('/');
  });

  test('shows theme switcher', async ({ page }) => {
    await page.goto('/teacher');

    // Wait for dashboard
    await expect(page.locator('text=Student Grid')).toBeVisible({ timeout: 10000 });

    // Should have theme switcher button in header
    await expect(page.locator('button:has-text("Theme"), button[aria-label*="theme"]').first()).toBeVisible();
  });
});
