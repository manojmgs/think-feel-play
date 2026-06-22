import { expect, test } from '@playwright/test';

const EXISTING_EMAIL = 'manoj.geet@gmail.com';
const FTUE_DRAFT = {
  currentStep: 'parent-verification',
  role: 'kid',
  isDemoFlow: false,
  parentEmail: null,
  parentName: null,
  teacherName: null,
  teacherEmail: null,
  teacherInstitutionName: null,
  teacherClassName: null,
  teacherPath: null,
  schoolCode: null,
  consentSettings: null,
  consentVersion: null,
  consentLocale: null,
  language: 'en',
  age: 0,
  ageGroup: 'tiny',
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
  parentPinSet: false,
};

test('kid FTUE redirects existing parent email to login without calling OTP', async ({ page }) => {
  let otpCalled = false;

  await page.addInitScript((draft) => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    try {
      indexedDB.deleteDatabase('pequemente_offline');
    } catch {
      // ignore
    }
    window.localStorage.setItem('ftue:draft:v1', JSON.stringify(draft));
    window.localStorage.setItem('pequemente_ftue_state', JSON.stringify(draft));
    window.localStorage.setItem('pequemente_ftue_required', 'true');
    window.localStorage.removeItem('pequemente_ftue_completed');
  }, FTUE_DRAFT);

  await page.route('**/rest/v1/rpc/email_exists_for_ftue', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: 'true',
    });
  });

  await page.route('**/auth/v1/otp**', async (route) => {
    otpCalled = true;
    await route.abort();
  });

  await page.goto('/ftue', { waitUntil: 'commit' });

  await page.getByPlaceholder('John Doe').fill('Manoj Singh');
  await page.getByPlaceholder('parent@example.com').fill(EXISTING_EMAIL);
  await page.getByRole('button', { name: 'Send Verification' }).click();

  await page.waitForURL(`**/login?email=${encodeURIComponent(EXISTING_EMAIL)}&from=ftue-existing-user`);
  await expect(page.getByTestId('email-input')).toHaveValue(EXISTING_EMAIL);
  await expect(page.getByTestId('login-button')).toBeVisible();
  expect(otpCalled).toBe(false);

  await page.screenshot({
    path: 'test-results/kid-ftue-existing-email-redirect.png',
    fullPage: true,
  });
});

