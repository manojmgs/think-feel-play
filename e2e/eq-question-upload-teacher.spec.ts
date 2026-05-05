/**
 * E2E: Teacher creates EQ question — cannot self-approve
 */
import { test, expect } from '@playwright/test';

const TEACHER_EMAIL = process.env.TEST_TEACHER_EMAIL || 'teacher@test.pequemente.com';
const TEACHER_PASSWORD = process.env.TEST_TEACHER_PASSWORD || 'testteacher123';

test.describe('Teacher — EQ Question Upload', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('[data-testid="email-input"]', TEACHER_EMAIL);
    await page.fill('[data-testid="password-input"]', TEACHER_PASSWORD);
    await page.click('[data-testid="login-button"]');
    await page.waitForURL(/\/(admin|dashboard)/);
  });

  test('teacher can see the EQ Questions tab in education section', async ({ page }) => {
    await page.click('text=Education');
    await page.click('[role="tab"]:has-text("EQ Questions")');
    await expect(page.locator('text=EQ Question Library')).toBeVisible();
    await expect(page.locator('text=Create EQ Question')).toBeVisible();
  });

  test('teacher question is saved as draft (not auto-approved)', async ({ page }) => {
    await page.click('text=Education');
    await page.click('[role="tab"]:has-text("EQ Questions")');
    await page.click('text=Create EQ Question');

    // Intercept the API response
    const [response] = await Promise.all([
      page.waitForResponse(res => res.url().includes('/api/v1/eq-questions') && res.status() === 201),
      // Fill wizard minimal...
      page.click('button:has-text("Submit for Review")').catch(() => {}),
    ]);

    if (response) {
      const body = await response.json().catch(() => ({}));
      expect(body.status).toBe('draft');
      expect(body.is_approved).toBe(false);
      expect(body.message).toMatch(/Pending admin approval/i);
    }
  });

  test('teacher cannot access pending-approval endpoint', async ({ page }) => {
    const response = await page.request.get('/api/v1/eq-questions/pending-approval');
    expect(response.status()).toBe(403);
  });

  test('teacher cannot approve a question', async ({ page }) => {
    const response = await page.request.post('/api/v1/eq-questions/1/approve');
    expect(response.status()).toBe(403);
  });
});

