import { defineConfig, devices } from '@playwright/test';

const playwrightPort = Number(process.env.PLAYWRIGHT_WEB_PORT || '8081');
const playwrightBaseUrl = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${playwrightPort}`;
const hasExternalBaseUrl = Boolean(process.env.PLAYWRIGHT_BASE_URL);
const playwrightApiBaseUrl = process.env.PLAYWRIGHT_API_BASE_URL || process.env.VITE_API_BASE_URL || '';

const config = defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/global-setup.ts',
  timeout: 120000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',

  use: {
    baseURL: playwrightBaseUrl,
    headless: true,
    viewport: { width: 1280, height: 800 },
    actionTimeout: 10000,
    ignoreHTTPSErrors: true,
    video: 'retain-on-failure',
    launchOptions: {
      slowMo: 0,
    },
    // Make app bypass auth wall during Playwright runs
    extraHTTPHeaders: {
      ...(process.env.PLAYWRIGHT_E2E_HEADER ? { 'x-pequemente-e2e': '1' } : {}),
    },
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  ...(hasExternalBaseUrl
    ? {}
    : {
        webServer: {
          command: `npm --prefix apps/web run dev -- --port ${playwrightPort}`,
          port: playwrightPort,
          reuseExistingServer: true,
          timeout: 120000,
          env: {
            ...process.env,
            ...(playwrightApiBaseUrl ? { VITE_API_BASE_URL: playwrightApiBaseUrl } : {}),
          },
        },
      }),
});

export default config;

