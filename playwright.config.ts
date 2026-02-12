import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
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
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173',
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

  webServer: {
    command: 'npm --prefix apps/web run dev -- --port 8081',
    port: 8081,
    reuseExistingServer: true,
    timeout: 120000,
  },
});
