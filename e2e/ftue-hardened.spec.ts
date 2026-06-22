import { expect, test, type Page, type Route } from '@playwright/test';

type FtueRole = 'parent' | 'teacher';
type FtueLanguage = 'en' | 'hi' | 'ar';

interface SeededFtueState {
  currentStep: string;
  role: FtueRole;
  isDemoFlow: boolean;
  parentEmail: string | null;
  parentName: string | null;
  teacherName: string | null;
  teacherEmail: string | null;
  teacherInstitutionName: string | null;
  teacherClassName: string | null;
  teacherPath: 'independent' | 'school' | null;
  schoolCode: string | null;
  consentSettings: Record<string, unknown> | null;
  consentVersion: string | null;
  consentLocale: string | null;
  language: FtueLanguage | string;
  age: number;
  ageGroup: string;
  avatar: {
    name: string;
    skinTone: number;
    hairStyle: number;
    hairColor: number;
    eyeStyle: number;
    outfit: number;
    accessory: number;
    emoji: string;
  } | null;
  parentSettings: Record<string, unknown> | null;
  tutorialCompleted: boolean;
  parentPinSet: boolean;
}

const BASE_FTUE_STATE: SeededFtueState = {
  currentStep: 'splash',
  role: 'parent',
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
  age: 6,
  ageGroup: '5-7',
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
  parentPinSet: false,
};

const DEMO_SESSION_ID = 'demo-session-001';
const PARENT_PIN_STATUS_KEY = 'pequemente_parent_status_cache_v1';
const AUTH_STORAGE_KEY = 'userProfile';
const LOCAL_DEV_CACHE_RESET_FLAG = 'pequemente-dev-cache-reset-done';
const SUPABASE_AUTH_STORAGE_KEY = `sb-${new URL(process.env.VITE_SUPABASE_URL ?? 'https://ucdhebhcyvemdevgdtvb.supabase.co').hostname.split('.')[0]}-auth-token`;

const FAKE_SUPABASE_SESSION = {
  access_token: 'playwright-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'playwright-refresh-token',
  user: {
    id: 'auth-user-1',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'parent.e2e@example.com',
    email_confirmed_at: '2026-01-01T00:00:00.000Z',
    phone: '',
    confirmed_at: '2026-01-01T00:00:00.000Z',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { display_name: 'Parent E2E' },
    identities: [],
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  },
};

const FAKE_USER_PROFILE_ROW = {
  id: 'profile-row-1',
  auth_user_id: 'auth-user-1',
  roles: ['parent'],
  active_role: 'parent',
  subscription_status: 'free',
  subscription_plan: null,
  billing_interval: null,
  display_name: 'Parent E2E',
  email: 'parent.e2e@example.com',
  phone: null,
  photo_url: null,
  country_code: null,
  preferred_language: 'en',
  ai_insights_enabled: false,
  trial_started_at: null,
  trial_ends_at: null,
  subscription_expires_at: null,
  org_id: null,
  school_id: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

function createFtueState(overrides: Partial<SeededFtueState>): SeededFtueState {
  return {
    ...BASE_FTUE_STATE,
    ...overrides,
  };
}

async function clearClientState(page: Page) {
  await page.addInitScript((cacheResetFlag) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem(cacheResetFlag, '1');
      indexedDB.deleteDatabase('pequemente_offline');
    } catch {
      // ignore storage cleanup errors in the browser sandbox
    }
  }, LOCAL_DEV_CACHE_RESET_FLAG);
}

async function seedFtueState(page: Page, state: SeededFtueState) {
  await page.addInitScript(({ seededState, cacheResetFlag }) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem(cacheResetFlag, '1');
      indexedDB.deleteDatabase('pequemente_offline');
    } catch {
      // ignore storage cleanup errors in the browser sandbox
    }

    const cacheKey = seededState.role === 'teacher' ? 'ftue_state_teacher_v1' : 'ftue_state_parent_v1';
    const cachedState = {
      ...seededState,
      cached_at: Date.now(),
      sync_status: 'offline',
    };

    localStorage.setItem(cacheKey, JSON.stringify(cachedState));
    localStorage.setItem('pequemente_ftue_state', JSON.stringify(seededState));
    localStorage.setItem('ftue:draft:v1', JSON.stringify(seededState));
    localStorage.setItem('pequemente_language_cache_v1', JSON.stringify({
      language: seededState.language,
      source: 'local',
      timestamp: Date.now(),
    }));
    localStorage.setItem('pequemente_ftue_required', 'true');
    localStorage.removeItem('pequemente_ftue_completed');
    localStorage.removeItem('pequemente_existing_auth_session');
    localStorage.removeItem('pequemente_parent_ftue_redirect');
    sessionStorage.removeItem('parent_email_verified');
  }, {
    seededState: state,
    cacheResetFlag: LOCAL_DEV_CACHE_RESET_FLAG,
  });
}

async function openFtueRolePicker(page: Page) {
  await page.goto('/ftue', { waitUntil: 'commit', timeout: 20000 });

  const splashCta = page.getByRole('button', { name: /let'?s go|go\s*→?/i });
  if (await splashCta.isVisible().catch(() => false)) {
    await expect(splashCta).toBeEnabled({ timeout: 15000 });
    await splashCta.click();
  }

  const languageContinue = page.getByRole('button', { name: /continue|continuar|जारी रखें|weiter|استمر/i }).first();
  const roleHeading = page.getByText(
    /who's using this device\?|यह डिवाइस कौन इस्तेमाल कर रहा है\?|من يستخدم هذا الجهاز؟/i,
  );

  await expect.poll(async () => {
    if (await roleHeading.isVisible().catch(() => false)) return 'role';
    if (await languageContinue.isVisible().catch(() => false)) return 'language';
    return 'pending';
  }, { timeout: 20000 }).toMatch(/role|language/);

  if (await languageContinue.isVisible().catch(() => false)) {
    await languageContinue.click();
  }

  await expect(roleHeading).toBeVisible({ timeout: 15000 });
}

async function openParentAccountStep(page: Page) {
  await openFtueRolePicker(page);
  await page.getByRole('button', { name: /i'm a parent|मैं एक अभिभावक हूं|أنا ولي أمر/i }).click();

  const continueSetup = page.getByRole('button', { name: /continue setup|सेटअप जारी रखें|متابعة الإعداد/i });
  const accountHeading = page.getByRole('heading', {
    name: /create the parent account|अभिभावक खाता बनाएं|إنشاء حساب وليّ الأمر/i,
  });

  await expect.poll(async () => {
    if (await accountHeading.isVisible().catch(() => false)) return 'account';
    if (await continueSetup.isVisible().catch(() => false)) return 'value-prop';
    return 'pending';
  }, { timeout: 15000 }).toMatch(/account|value-prop/);

  if (await continueSetup.isVisible().catch(() => false)) {
    await continueSetup.click();
  }

  await expect(accountHeading).toBeVisible({ timeout: 10000 });
}

async function openTeacherAccountStep(page: Page) {
  await openFtueRolePicker(page);
  await page.getByRole('button', { name: /i'm a teacher|मैं एक शिक्षक हूं|أنا معلم/i }).click();
  await expect(page.getByRole('heading', { name: 'Create the teacher account' })).toBeVisible({ timeout: 10000 });
}

function getConsentSaveButton(page: Page) {
  return page.getByRole('button', {
    name: /save consent|enregistrer le consentement|guardar el consentimiento|حفظ الموافقة|सहमति सहेजें/i,
  }).first();
}

async function mockConsentSave(page: Page) {
  await page.route('**/api/consent-accept', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true }),
    });
  });
}

async function mockParentPinSecurityQuestions(page: Page) {
  await page.route(/\/api\/parent-pin\?route=security-questions(?:&|$).*/, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [] }),
    });
  });
}

async function seedAuthenticatedCallbackState(page: Page) {
  await page.addInitScript(({ session, pendingDemoId, cacheResetFlag, authStorageKey }) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem(cacheResetFlag, '1');
      indexedDB.deleteDatabase('pequemente_offline');
      Object.defineProperty(window.navigator, 'locks', {
        configurable: true,
        value: {
          request: async (_name: string, _options: unknown, callback: (lock: { name: string }) => Promise<unknown> | unknown) => callback({ name: 'playwright-lock' }),
          query: async () => ({ held: [], pending: [] }),
        },
      });
    } catch {
      // ignore storage cleanup errors in the browser sandbox
    }

    localStorage.setItem('pending_demo_migration', pendingDemoId);
    localStorage.setItem('demo_converting', 'true');
    localStorage.setItem(authStorageKey, JSON.stringify(session));
  }, {
    session: FAKE_SUPABASE_SESSION,
    pendingDemoId: DEMO_SESSION_ID,
    cacheResetFlag: LOCAL_DEV_CACHE_RESET_FLAG,
    authStorageKey: SUPABASE_AUTH_STORAGE_KEY,
  });
}

async function fulfillUserProfiles(route: Route) {
  const method = route.request().method();

  if (method === 'GET') {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(FAKE_USER_PROFILE_ROW),
    });
    return;
  }

  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([FAKE_USER_PROFILE_ROW]),
  });
}

async function mockAuthenticatedParentSession(page: Page) {
  await page.route('**/rest/v1/user_profiles*', fulfillUserProfiles);
  await page.route('**/auth/v1/user', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ user: FAKE_SUPABASE_SESSION.user }),
    });
  });
  await page.route('**/api/register-session', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    });
  });
}

async function mockDemoConversionFailure(page: Page) {
  await page.route('**/api/demo-session-convert', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, error: 'mocked conversion failure' }),
    });
  });
}

async function seedReturningParent(page: Page) {
  await page.addInitScript(({ authStorageKey, parentPinStatusKey, cacheResetFlag }) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem(cacheResetFlag, '1');
      indexedDB.deleteDatabase('pequemente_offline');
      Object.defineProperty(window.navigator, 'onLine', {
        configurable: true,
        get: () => false,
      });
    } catch {
      // ignore storage cleanup errors in the browser sandbox
    }

    localStorage.setItem('pequemente_ftue_completed', 'true');
    localStorage.setItem(authStorageKey, JSON.stringify({
      id: 'parent-user-1',
      supabaseUid: 'parent-user-1',
      firebaseUid: 'parent-user-1',
      displayName: 'Mina Parent',
      emailOrPhone: 'mina.parent@example.com',
      role: 'parent',
      roles: ['parent'],
      activeRole: 'parent',
      userType: 'parent',
      subscriptionStatus: 'free',
      preferredLanguage: 'en',
    }));

    localStorage.setItem('thinkfeel_profiles', JSON.stringify([
      {
        id: 'child-1',
        name: 'Noor',
        avatar: '🧒',
        age: 6,
        createdAt: new Date().toISOString(),
        synced: false,
      },
    ]));
    localStorage.setItem('pequemente_current_profile_id', 'child-1');
    localStorage.setItem(parentPinStatusKey, JSON.stringify({
      version: 1,
      isPinSet: true,
      pinCloudConfirmedAtIso: '2026-01-01T00:00:00.000Z',
      updatedAtIso: '2026-01-01T00:00:00.000Z',
    }));
  }, {
    authStorageKey: AUTH_STORAGE_KEY,
    parentPinStatusKey: PARENT_PIN_STATUS_KEY,
    cacheResetFlag: LOCAL_DEV_CACHE_RESET_FLAG,
  });
}

test.describe('Hardened FTUE flows', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
  });

  test('parent FTUE exposes only Google, email/password, and magic link on the account step', async ({ page }) => {
    await openParentAccountStep(page);

    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
    await expect(page.getByText('Email + Password')).toBeVisible();
    await expect(page.getByText('Magic Link', { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send magic link' })).toBeVisible();
    await expect(page.getByText(/email\s*\+\s*pin/i)).toHaveCount(0);
    await expect(page.getByText(/^phone$/i)).toHaveCount(0);
  });

  test('parent consent advances to PIN setup after mocked auth state', async ({ page }) => {
    await mockConsentSave(page);
    await mockParentPinSecurityQuestions(page);
    await seedFtueState(page, createFtueState({
      currentStep: 'consent',
      role: 'parent',
      parentEmail: 'parent.e2e@example.com',
      parentName: 'Parent E2E',
      language: 'en',
    }));

    await page.goto('/ftue', { waitUntil: 'commit', timeout: 20000 });
    await expect(getConsentSaveButton(page)).toBeVisible({ timeout: 15000 });
    await getConsentSaveButton(page).click();
    await expect(page.getByRole('heading', { name: 'Set Parent PIN' })).toBeVisible({ timeout: 15000 });
  });

  test('parent avatar step requires an explicit child name before completion', async ({ page }) => {
    await seedFtueState(page, createFtueState({
      currentStep: 'avatar',
      role: 'parent',
      parentEmail: 'parent.e2e@example.com',
      parentName: 'Parent E2E',
      language: 'en',
      avatar: {
        name: '',
        skinTone: 0,
        hairStyle: 0,
        hairColor: 0,
        eyeStyle: 0,
        outfit: 0,
        accessory: 0,
        emoji: '🧒',
      },
    }));

    await page.goto('/ftue', { waitUntil: 'commit', timeout: 20000 });
    await expect(page.getByPlaceholder('Type your name here!')).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: /let's go/i })).toBeDisabled();

    await page.getByPlaceholder('Type your name here!').fill('Mia');
    await expect(page.getByRole('button', { name: /let's go/i })).toBeEnabled();
  });

  test('teacher FTUE routes fresh setup to the teacher account step', async ({ page }) => {
    await openTeacherAccountStep(page);

    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
    await expect(page.getByText('Email + Password')).toBeVisible();
    await expect(page.getByText('Magic Link', { exact: true }).first()).toBeVisible();
  });

  test('teacher consent appears before path select and setup', async ({ page }) => {
    await mockConsentSave(page);
    await seedFtueState(page, createFtueState({
      currentStep: 'consent',
      role: 'teacher',
      language: 'en',
      teacherName: 'Teacher E2E',
      teacherEmail: 'teacher.e2e@example.com',
    }));

    await page.goto('/ftue', { waitUntil: 'commit', timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'Consent for your teacher account' })).toBeVisible({ timeout: 15000 });
  await getConsentSaveButton(page).click();
    await expect(page.getByRole('heading', { name: 'How are you using pequeMente?' })).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: 'Just me — personal workspace' }).click();
    await expect(page.getByRole('heading', { name: 'Teacher Setup' })).toBeVisible({ timeout: 15000 });
  });

  test('demo conversion failure keeps pending markers and shows retry affordance', async ({ page }) => {
    await seedAuthenticatedCallbackState(page);
    await mockAuthenticatedParentSession(page);
    await mockDemoConversionFailure(page);

    await page.goto('/auth/callback', { waitUntil: 'commit', timeout: 20000 });
    await expect(page.getByText('We could not finish converting your demo yet. Please try again.')).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();

    const markers = await page.evaluate(() => ({
      pendingDemoMigration: localStorage.getItem('pending_demo_migration'),
      demoConverting: localStorage.getItem('demo_converting'),
    }));

    expect(markers).toEqual({
      pendingDemoMigration: DEMO_SESSION_ID,
      demoConverting: 'true',
    });
  });

  test('returning parent session shows the PIN gate before dashboard content', async ({ page }) => {
    await seedReturningParent(page);

    await page.goto('/parent', { waitUntil: 'commit', timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'Enter your PIN' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/Learning Journey/i)).toHaveCount(0);
  });

  test('parent account copy renders in Hindi', async ({ page }) => {
    await seedFtueState(page, createFtueState({
      currentStep: 'parent-verification',
      role: 'parent',
      language: 'hi',
    }));

    await page.goto('/ftue', { waitUntil: 'commit', timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'अभिभावक खाता बनाएं' })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('एक ही अभिभावक खाता consent, PIN setup और child profiles को parent और kid दोनों FTUE के लिए खोलता है।')).toBeVisible();
  });

  test('parent account copy renders in Arabic', async ({ page }) => {
    await seedFtueState(page, createFtueState({
      currentStep: 'parent-verification',
      role: 'parent',
      language: 'ar',
    }));

    await page.goto('/ftue', { waitUntil: 'commit', timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'إنشاء حساب وليّ الأمر' })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('حساب ولي أمر واحد يفتح الموافقة وإعداد PIN وملفات الطفل في مسار FTUE للوالد والطفل.')).toBeVisible();
  });
});