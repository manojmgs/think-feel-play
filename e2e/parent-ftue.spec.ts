import { test, expect } from '@playwright/test';

// Smoke E2E test skeleton for Parent FTUE
// Requires: app running locally and firebase emulator configured for Google sign-in flow

test('Parent FTUE smoke', async ({ page }) => {
  // Navigate to FTUE
  await page.goto('http://localhost:5173/ftue');

  // Step: Language
  await expect(page.locator('text=Choose Your Language')).toBeVisible({ timeout: 5000 });
  await page.click('button:has-text("Continue")');

  // Step: Age Gate
  await expect(page.locator('text=How old are you?')).toBeVisible({ timeout: 5000 });
  await page.click('button:has-text("Continue")');

  // Parent verification path will require integration with Firebase emulator for sign-in.
  // This skeleton ensures basic navigation works.
});
