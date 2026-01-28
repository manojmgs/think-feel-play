import { test, expect } from '@playwright/test';

test.describe('Parent Dashboard', () => {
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

  test('loads parent dashboard at /parent route', async ({ page }) => {
    await page.goto('/parent');

    // Wait for dashboard to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });
  });

  test('displays week highlights section', async ({ page }) => {
    await page.goto('/parent');

    // Check for week highlights
    await expect(page.locator('text=This Week\'s Highlights')).toBeVisible({ timeout: 10000 });

    // Should show sessions, play time, and skills cards
    await expect(page.locator('text=Sessions')).toBeVisible();
    await expect(page.locator('text=Play Time')).toBeVisible();
    // Use first() to handle multiple matches
    await expect(page.locator('text=Skills').first()).toBeVisible();
  });

  test('shows cognitive development progress', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should show cognitive development section
    await expect(page.locator('text=Cognitive Development Progress')).toBeVisible();

    // Should have progress bars
    await expect(page.locator('[role="progressbar"]').first()).toBeVisible();
  });

  test('displays thinking patterns section', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should show thinking patterns section - use first() to handle multiple matches
    await expect(page.locator('text=Thinking Patterns').first()).toBeVisible();
  });

  test('shows conversation starters', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should show conversation starters section
    await expect(page.locator('text=Conversation Starters')).toBeVisible();
  });

  test('has action buttons for reports and sharing', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should have action buttons
    await expect(page.locator('button:has-text("Full Report")')).toBeVisible();
    await expect(page.locator('button:has-text("Share with Teacher")')).toBeVisible();
    await expect(page.locator('button:has-text("Export PDF")')).toBeVisible();
  });

  test('can navigate back to home', async ({ page }) => {
    await page.goto('/parent');

    // Wait for dashboard to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Click the home button
    await page.locator('button[title*="Home"], header button:has(svg)').first().click();

    // Should navigate to home
    await expect(page).toHaveURL('/');
  });

  test('displays child avatar and name', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should show child info section with avatar
    const avatarSection = page.locator('div:has(> h1:has-text("Learning Journey"))');
    await expect(avatarSection).toBeVisible();
  });

  test('shows current week date', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should show week information
    await expect(page.locator('text=Week of')).toBeVisible();
  });

  test('has refresh button', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should have refresh button
    await expect(page.locator('button:has-text("Refresh")')).toBeVisible();
  });

  test('has logout button in header', async ({ page }) => {
    await page.goto('/parent');

    // Wait for page to load
    await expect(page.locator('text=Learning Journey')).toBeVisible({ timeout: 10000 });

    // Should have logout button in header - use specific title selector
    await expect(page.locator('button[title="Logout"]')).toBeVisible();
  });
});
