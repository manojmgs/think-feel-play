/**
 * E2E Screenshot Capture Test - Emma Johnson Flow
 *
 * This test captures screenshots across Kid, Parent, and Teacher dashboards
 * using Emma Johnson (age 6) as the test subject.
 *
 * Run with: npx playwright test tests/e2e/screenshot-capture.spec.ts
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:8080';
const SCREENSHOT_DIR = './screenshots/2026-01-26';

test.describe('Emma Johnson - E2E Screenshot Capture', () => {

  test.beforeEach(async ({ page }) => {
    // Clear localStorage to start fresh
    await page.goto(BASE_URL);
    await page.evaluate(() => localStorage.clear());
  });

  test.describe('Part 1: Kid Flow', () => {

    test('01 - Loading Screen', async ({ page }) => {
      await page.goto(BASE_URL);
      // Capture immediately during loading animation
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/01_kid_flow/01_loading_screen.png`,
        fullPage: true
      });
    });

    test('02 - Role Selection (FTUE)', async ({ page }) => {
      await page.goto(BASE_URL);
      // Wait for loading to complete and FTUE to show
      await page.waitForTimeout(3000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/01_kid_flow/02_role_selection.png`,
        fullPage: true
      });
    });

    test('03 - Profile Selection', async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForTimeout(3000);

      // Complete minimal FTUE if needed
      const kidButton = page.getByRole('button', { name: /kid/i });
      if (await kidButton.isVisible()) {
        await kidButton.click();
        await page.waitForTimeout(1000);
      }

      // Look for profile screen
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/01_kid_flow/03_profile_selection.png`,
        fullPage: true
      });
    });

    test('04 - Game Mode Selection', async ({ page }) => {
      await page.goto(BASE_URL);
      await page.waitForTimeout(3000);

      // Navigate through flow
      const continueBtn = page.getByRole('button', { name: /continue|start|play/i });
      if (await continueBtn.isVisible()) {
        await continueBtn.click();
        await page.waitForTimeout(1000);
      }

      await page.screenshot({
        path: `${SCREENSHOT_DIR}/01_kid_flow/05_game_mode_select.png`,
        fullPage: true
      });
    });

  });

  test.describe('Part 2: Parent Dashboard', () => {

    test('11 - Parent Dashboard Home', async ({ page }) => {
      await page.goto(`${BASE_URL}/parent`);
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/02_parent_dashboard/11_parent_dashboard_home.png`,
        fullPage: true
      });
    });

    test('12 - Week Highlights Section', async ({ page }) => {
      await page.goto(`${BASE_URL}/parent`);
      await page.waitForTimeout(2000);

      // Scroll to see full dashboard
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/02_parent_dashboard/12_week_highlights.png`,
        fullPage: false
      });
    });

    test('13 - Cognitive Development Section', async ({ page }) => {
      await page.goto(`${BASE_URL}/parent`);
      await page.waitForTimeout(2000);

      // Scroll to cognitive section
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.waitForTimeout(500);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/02_parent_dashboard/13_cognitive_development.png`,
        fullPage: false
      });
    });

    test('14 - Thinking Patterns Section', async ({ page }) => {
      await page.goto(`${BASE_URL}/parent`);
      await page.waitForTimeout(2000);

      // Scroll to thinking patterns
      await page.evaluate(() => window.scrollTo(0, 800));
      await page.waitForTimeout(500);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/02_parent_dashboard/14_thinking_patterns.png`,
        fullPage: false
      });
    });

    test('15 - Conversation Starters', async ({ page }) => {
      await page.goto(`${BASE_URL}/parent`);
      await page.waitForTimeout(2000);

      // Scroll to conversation starters
      await page.evaluate(() => window.scrollTo(0, 1200));
      await page.waitForTimeout(500);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/02_parent_dashboard/15_conversation_starters.png`,
        fullPage: false
      });
    });

    test('16 - Full Parent Dashboard', async ({ page }) => {
      await page.goto(`${BASE_URL}/parent`);
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/02_parent_dashboard/16_full_parent_dashboard.png`,
        fullPage: true
      });
    });

  });

  test.describe('Part 3: Teacher Dashboard', () => {

    test('18 - Teacher Dashboard Home', async ({ page }) => {
      await page.goto(`${BASE_URL}/teacher`);
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/03_teacher_dashboard/18_teacher_dashboard_home.png`,
        fullPage: true
      });
    });

    test('19 - Student Roster', async ({ page }) => {
      await page.goto(`${BASE_URL}/teacher`);
      await page.waitForTimeout(2000);

      // Click on Students tab if available
      const studentsTab = page.getByRole('tab', { name: /students/i });
      if (await studentsTab.isVisible()) {
        await studentsTab.click();
        await page.waitForTimeout(1000);
      }

      await page.screenshot({
        path: `${SCREENSHOT_DIR}/03_teacher_dashboard/19_student_roster.png`,
        fullPage: true
      });
    });

    test('20 - Class Pulse Metrics', async ({ page }) => {
      await page.goto(`${BASE_URL}/teacher`);
      await page.waitForTimeout(2000);

      // Capture top section with metrics
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/03_teacher_dashboard/20_class_pulse.png`,
        fullPage: false
      });
    });

    test('21 - Assignments Tab', async ({ page }) => {
      await page.goto(`${BASE_URL}/teacher`);
      await page.waitForTimeout(2000);

      // Click on Assignments tab
      const assignmentsTab = page.getByRole('tab', { name: /assignments/i });
      if (await assignmentsTab.isVisible()) {
        await assignmentsTab.click();
        await page.waitForTimeout(1000);
      }

      await page.screenshot({
        path: `${SCREENSHOT_DIR}/03_teacher_dashboard/21_assignments_tab.png`,
        fullPage: true
      });
    });

    test('22 - Analytics Tab', async ({ page }) => {
      await page.goto(`${BASE_URL}/teacher`);
      await page.waitForTimeout(2000);

      // Click on Analytics tab
      const analyticsTab = page.getByRole('tab', { name: /analytics/i });
      if (await analyticsTab.isVisible()) {
        await analyticsTab.click();
        await page.waitForTimeout(1000);
      }

      await page.screenshot({
        path: `${SCREENSHOT_DIR}/03_teacher_dashboard/22_analytics_tab.png`,
        fullPage: true
      });
    });

    test('23 - Reports Tab', async ({ page }) => {
      await page.goto(`${BASE_URL}/teacher`);
      await page.waitForTimeout(2000);

      // Click on Reports tab
      const reportsTab = page.getByRole('tab', { name: /reports/i });
      if (await reportsTab.isVisible()) {
        await reportsTab.click();
        await page.waitForTimeout(1000);
      }

      await page.screenshot({
        path: `${SCREENSHOT_DIR}/03_teacher_dashboard/23_reports_tab.png`,
        fullPage: true
      });
    });

    test('24 - Full Teacher Dashboard', async ({ page }) => {
      await page.goto(`${BASE_URL}/teacher`);
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/03_teacher_dashboard/24_full_teacher_dashboard.png`,
        fullPage: true
      });
    });

  });

  test.describe('Part 4: App Demo Flow', () => {

    test('25 - App Demo Home', async ({ page }) => {
      // Set demo as verified to skip verification
      await page.goto(BASE_URL);
      await page.evaluate(() => {
        localStorage.setItem('pequemente_demo_verified', 'true');
        localStorage.setItem('pequemente_demo_policy_accepted', 'true');
      });

      await page.goto(`${BASE_URL}/app-demo`);
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/04_app_demo/25_app_demo_home.png`,
        fullPage: true
      });
    });

    test('26 - Thinking Island Home', async ({ page }) => {
      await page.goto(BASE_URL);
      await page.evaluate(() => {
        localStorage.setItem('pequemente_demo_verified', 'true');
        localStorage.setItem('pequemente_demo_policy_accepted', 'true');
      });

      await page.goto(`${BASE_URL}/app-demo`);
      await page.waitForTimeout(2000);

      // Click Home button if available
      const homeBtn = page.getByRole('button', { name: /home|island/i });
      if (await homeBtn.isVisible()) {
        await homeBtn.click();
        await page.waitForTimeout(1000);
      }

      await page.screenshot({
        path: `${SCREENSHOT_DIR}/04_app_demo/26_thinking_island.png`,
        fullPage: true
      });
    });

    test('27 - Game Library', async ({ page }) => {
      await page.goto(BASE_URL);
      await page.evaluate(() => {
        localStorage.setItem('pequemente_demo_verified', 'true');
        localStorage.setItem('pequemente_demo_policy_accepted', 'true');
      });

      await page.goto(`${BASE_URL}/app-demo`);
      await page.waitForTimeout(2000);

      // Click Games button if available
      const gamesBtn = page.getByRole('button', { name: /games|library/i });
      if (await gamesBtn.isVisible()) {
        await gamesBtn.click();
        await page.waitForTimeout(1000);
      }

      await page.screenshot({
        path: `${SCREENSHOT_DIR}/04_app_demo/27_game_library.png`,
        fullPage: true
      });
    });

  });

});

// Mobile viewport tests
test.describe('Mobile Screenshots (375x667)', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('Mobile - Main App', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForTimeout(3000);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/05_mobile/28_mobile_main.png`,
      fullPage: true
    });
  });

  test('Mobile - Parent Dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/parent`);
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/05_mobile/29_mobile_parent.png`,
      fullPage: true
    });
  });

  test('Mobile - Teacher Dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/teacher`);
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/05_mobile/30_mobile_teacher.png`,
      fullPage: true
    });
  });

});
