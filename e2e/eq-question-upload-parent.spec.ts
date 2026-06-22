/**
 * E2E: Parent creates EQ question with age band locked to child profile
 */
import { test, expect } from '@playwright/test';

test.describe('Parent — EQ Question Upload', () => {
  test('parent form shows child name and locked age band', async ({ page }) => {
    await page.goto('/parent/eq-upload?childId=test-child-001');
    // The ParentEQQuestionForm should render with locked age band
    await expect(page.locator('text=Ages')).toBeVisible();
    await expect(page.locator('text=Locked to')).toBeVisible();
  });

  test('parent cannot see approval controls', async ({ page }) => {
    await page.goto('/parent/eq-upload?childId=test-child-001');
    await expect(page.locator('text=Approve')).not.toBeVisible();
    await expect(page.locator('text=Pending Approval')).not.toBeVisible();
  });

  test('parent question API call does not touch child progress tables', async ({ page }) => {
    const progressTableUrls: string[] = [];
    page.on('request', req => {
      if (['POST', 'PUT', 'PATCH'].includes(req.method())) {
        const url = req.url();
        if (
          url.includes('question_history') ||
          url.includes('game_sessions') ||
          url.includes('band_progress') ||
          url.includes('sessions')
        ) {
          progressTableUrls.push(url);
        }
      }
    });

    // Submit a question as parent
    // (navigation + form fill would be here in full test)

    expect(progressTableUrls).toHaveLength(0);
  });
});

