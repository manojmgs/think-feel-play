import { expect, test } from '@playwright/test';

test.describe('Privacy demo parent verification', () => {
  test('shows inline validation and focuses the full name field', async ({ page }) => {
    await page.goto('/privacy-demo?view=verification', { waitUntil: 'commit', timeout: 15000 });
    await page.waitForTimeout(3000);
    const ready = await page.evaluate(async () => {
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const heading = document.querySelector('h1')?.textContent?.trim() ?? '';
        if (heading.includes('Create the parent account')) {
          return true;
        }

        await new Promise((resolve) => setTimeout(resolve, 50));
      }

      return false;
    });
    expect(ready).toBe(true);

    const result = await page.evaluate(async () => {
      const createButton = Array.from(document.querySelectorAll('button')).find((element) => element.textContent?.trim() === 'Create account');
      if (!(createButton instanceof HTMLButtonElement)) {
        throw new Error('Create account button not found');
      }

      createButton.click();
      await new Promise((resolve) => setTimeout(resolve, 80));

      return {
        bodyText: document.body.innerText,
        activeId: document.activeElement instanceof HTMLElement ? document.activeElement.id : '',
      };
    });

    expect(result.bodyText).toContain('Full name is required');
    expect(result.activeId).toBe('parent-full-name');
  });

  test('switches an existing email into sign-in mode and keeps the email field intact', async ({ page }) => {
    await page.route('**/rest/v1/rpc/email_exists_for_ftue', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: 'true',
      });
    });

    await page.goto('/privacy-demo?view=verification', { waitUntil: 'commit', timeout: 15000 });
    await page.waitForTimeout(3000);
    await page.locator('#parent-full-name').fill('Parent Tester');
    await page.locator('#parent-email').fill('parent.tester@example.com');
    await page.locator('#parent-password').fill('Example123!');
    await page.locator('#parent-password-confirm').fill('Example123!');
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.waitForTimeout(1500);

    const result = await page.evaluate(() => ({
      bodyText: document.body.innerText,
      activeId: document.activeElement instanceof HTMLElement ? document.activeElement.id : '',
      emailValue: (document.getElementById('parent-email') as HTMLInputElement | null)?.value ?? '',
      confirmExists: Boolean(document.getElementById('parent-password-confirm')),
    }));

    expect(result.bodyText).toContain('This email already has an account. Sign in to continue.');
    expect(result.activeId).toBe('parent-password');
    expect(result.emailValue).toBe('parent.tester@example.com');
    expect(result.confirmExists).toBe(false);
  });
});
