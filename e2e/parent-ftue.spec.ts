import { test, expect } from '@playwright/test';

// Smoke E2E test skeleton for Parent FTUE
// Requires: app running locally with the current auth provider configured

test('Parent FTUE smoke', async ({ page }) => {
  // Navigate to FTUE
  await page.goto('http://localhost:5173/ftue');

  // Step: Language
  await expect(page.locator('text=Choose Your Language')).toBeVisible({ timeout: 5000 });
  await page.click('button:has-text("Continue")');

  // Step: Age Gate
  await expect(page.locator('text=How old are you?')).toBeVisible({ timeout: 5000 });
  await page.click('button:has-text("Continue")');

  // Parent verification path uses the current auth provider.
  // This skeleton ensures basic navigation works.
});
