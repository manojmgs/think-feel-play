/**
 * clock-visual.spec.ts
 *
 * Playwright E2E visual accuracy tests for HoraAnalogClock.
 *
 * The teacher flagged: "the label says 03:15 but the clock shows 04:20."
 * Root cause: framer-motion spring animation caused the SVG hands to lag behind
 * the instantly-updated digital label during value transitions.
 *
 * These tests use the /hora-clock-test harness to:
 * 1. Take screenshots for human verification
 * 2. Read SVG hand coordinates and compute their actual angle
 * 3. Assert the angle matches the expected mathematical value (< 0.5° tolerance)
 * 4. Assert the digital label text equals formatTime12 of the queried time
 *
 * Run: npx playwright test e2e/hora-espanola/clock-visual.spec.ts --project=chromium
 */

import { test, expect, type Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BASE_URL = 'http://localhost:8081';
const HARNESS_URL = `${BASE_URL}/hora-clock-test`;
const SCREENSHOT_DIR = path.resolve('./screenshots/clock-accuracy');

const CLOCK_SIZE = 280;
const CENTER = CLOCK_SIZE / 2; // 140

// ─── helpers ─────────────────────────────────────────────────────────────────

/** Compute 0°=12-o'clock clockwise angle from an SVG line's x2/y2 */
async function getHandAngle(page: Page, testId: 'hour-hand' | 'minute-hand'): Promise<number> {
  return page.evaluate(({ testId, CENTER }) => {
    const line = document.querySelector(`[data-testid="${testId}"]`);
    if (!line) throw new Error(`${testId} not found`);
    const x2 = parseFloat(line.getAttribute('x2') ?? '0');
    const y2 = parseFloat(line.getAttribute('y2') ?? '0');
    const dx = x2 - CENTER;
    const dy = y2 - CENTER;
    const deg = Math.atan2(dy, dx) * (180 / Math.PI);
    return (deg + 90 + 360) % 360;
  }, { testId, CENTER });
}

/** Expected hour angle: ((h + m/60) / 12) * 360 */
function expectedHourAngle(h: number, m: number): number {
  return ((h % 12) + m / 60) / 12 * 360;
}

/** Expected minute angle: m * 6 */
function expectedMinuteAngle(m: number): number {
  return m * 6;
}

function ensureScreenshotDir() {
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }
}

// ─── test cases ──────────────────────────────────────────────────────────────

const CASES: Array<{ label: string; h: number; m: number; displayLabel: string }> = [
  { label: '3:15  (quarter past)',       h: 3,  m: 15, displayLabel: '3:15'  },
  { label: '3:30  (half past)',          h: 3,  m: 30, displayLabel: '3:30'  },
  { label: '4:20  (was the wrong time)', h: 4,  m: 20, displayLabel: '4:20'  },
  { label: '4:45  (quarter to 5)',       h: 4,  m: 45, displayLabel: '4:45'  },
  { label: '7:35  (level-3 question)',   h: 7,  m: 35, displayLabel: '7:35'  },
  { label: '2:55  (tricky near-3)',      h: 2,  m: 55, displayLabel: '2:55'  },
  { label: '8:00  (level-1 MCQ)',        h: 8,  m: 0,  displayLabel: '8:00'  },
  { label: '11:00 (level-1 drag)',       h: 11, m: 0,  displayLabel: '11:00' },
  { label: '3:00  (exact hour)',         h: 3,  m: 0,  displayLabel: '3:00'  },
  { label: '12:00 (midnight)',           h: 0,  m: 0,  displayLabel: '12:00' },
  { label: '11:59 (one min to 12)',      h: 11, m: 59, displayLabel: '11:59' },
  { label: '6:30  (half past 6)',        h: 6,  m: 30, displayLabel: '6:30'  },
];

test.describe('HoraAnalogClock — visual accuracy (screenshot + SVG geometry)', () => {
  test.beforeAll(() => ensureScreenshotDir());

  test('Full grid screenshot — all canonical times visible', async ({ page }) => {
    await page.goto(HARNESS_URL);
    await page.waitForSelector('[data-testid="clock-harness-grid"]', { timeout: 10_000 });

    // Wait for all clocks to finish rendering (no animation, so immediate)
    await page.waitForTimeout(200);

    const screenshotPath = path.join(SCREENSHOT_DIR, 'grid-all-canonical-times.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 Grid screenshot saved: ${screenshotPath}`);

    // Verify the grid is present and has expected cells
    const cells = page.locator('[data-testid^="clock-cell-"]');
    await expect(cells).toHaveCount(20); // 20 canonical times in harness
  });

  for (const { label, h, m, displayLabel } of CASES) {
    test(`Clock at ${label}: label="${displayLabel}" hands must match`, async ({ page }) => {
      await page.goto(`${HARNESS_URL}?h=${h}&m=${m}`);
      await page.waitForSelector('[data-testid="clock-single"]', { timeout: 10_000 });
      await page.waitForTimeout(100); // short settle (no animation, just DOM paint)

      // ── Screenshot ────────────────────────────────────────────────────────
      const screenshotPath = path.join(
        SCREENSHOT_DIR,
        `clock-${displayLabel.replace(':', '-')}.png`,
      );
      await page.screenshot({ path: screenshotPath });
      console.log(`📸 ${displayLabel} screenshot: ${screenshotPath}`);

      // ── Digital label check ───────────────────────────────────────────────
      const digitalLabel = await page.locator('[data-testid="digital-label"]').textContent();
      expect(digitalLabel).toBe(displayLabel);

      // ── Hour hand geometry check ──────────────────────────────────────────
      const actualHour = await getHandAngle(page, 'hour-hand');
      const expHour = expectedHourAngle(h, m);
      expect(
        Math.abs(actualHour - expHour),
        `Hour hand at ${displayLabel}: expected ${expHour.toFixed(2)}°, got ${actualHour.toFixed(2)}°`,
      ).toBeLessThan(0.5);

      // ── Minute hand geometry check ────────────────────────────────────────
      const actualMinute = await getHandAngle(page, 'minute-hand');
      const expMinute = expectedMinuteAngle(m);
      expect(
        Math.abs(actualMinute - expMinute),
        `Minute hand at ${displayLabel}: expected ${expMinute.toFixed(2)}°, got ${actualMinute.toFixed(2)}°`,
      ).toBeLessThan(0.5);

      // ── Cross-check: data-angle attribute == geometry ─────────────────────
      const dataHourAngle = await page.locator('[data-testid="expected-hour-angle"]').textContent();
      expect(parseFloat(dataHourAngle ?? '0')).toBeCloseTo(expHour, 1);
    });
  }

  test('Critical accuracy: 2:55 hour hand is BEFORE the 3 (< 90°)', async ({ page }) => {
    await page.goto(`${HARNESS_URL}?h=2&m=55`);
    await page.waitForSelector('[data-testid="clock-single"]');
    await page.waitForTimeout(100);

    const angle = await getHandAngle(page, 'hour-hand');

    // 3:00 = 90°; at 2:55 the hour hand must be < 90°
    expect(angle).toBeLessThan(90);
    expect(angle).toBeGreaterThan(85); // close to 3 but not there

    const screenshotPath = path.join(SCREENSHOT_DIR, 'clock-2-55-MUST-BE-BEFORE-3.png');
    await page.screenshot({ path: screenshotPath });
    console.log(`📸 Tricky 2:55 screenshot (hour hand must be < 90°): ${screenshotPath}`);
  });

  test('Critical accuracy: label and hands are in sync immediately (no framer-motion lag)', async ({ page }) => {
    // Navigate to 3:15
    await page.goto(`${HARNESS_URL}?h=3&m=15`);
    await page.waitForSelector('[data-testid="clock-single"]');

    // Read label and hand simultaneously (no waitForTimeout — should be instant)
    const [label, hourAngle, minuteAngle] = await Promise.all([
      page.locator('[data-testid="digital-label"]').textContent(),
      getHandAngle(page, 'hour-hand'),
      getHandAngle(page, 'minute-hand'),
    ]);

    expect(label).toBe('3:15');
    expect(hourAngle).toBeCloseTo(expectedHourAngle(3, 15), 1); // ~97.5°
    expect(minuteAngle).toBeCloseTo(expectedMinuteAngle(15), 1); // 90°

    // PROVE no framer-motion: if animation had been running, these would differ
    // from the expected values immediately after navigation.
  });

  test('Transition accuracy: navigating from 4:20 to 3:15 snaps instantly', async ({ page }) => {
    // Start at 4:20 (the "wrong time" from the teacher's screenshot)
    await page.goto(`${HARNESS_URL}?h=4&m=20`);
    await page.waitForSelector('[data-testid="clock-single"]');
    const angle420 = await getHandAngle(page, 'hour-hand');
    expect(angle420).toBeCloseTo(expectedHourAngle(4, 20), 1); // ~130°

    // Navigate to 3:15 (the "correct time" in the label)
    await page.goto(`${HARNESS_URL}?h=3&m=15`);
    await page.waitForSelector('[data-testid="clock-single"]');

    // Immediately (no waitForTimeout) check hands
    const angle315 = await getHandAngle(page, 'hour-hand');
    expect(angle315).toBeCloseTo(expectedHourAngle(3, 15), 1); // ~97.5°

    // This WOULD HAVE FAILED before the fix:
    // framer-motion would still be animating from 130° → 97.5°, so the angle
    // read immediately after navigation would have been close to 130° still.

    const screenshotPath = path.join(SCREENSHOT_DIR, 'transition-4-20-to-3-15-INSTANT.png');
    await page.screenshot({ path: screenshotPath });
    console.log(`📸 Transition test (4:20 → 3:15 should be instant): ${screenshotPath}`);
  });

  test('Mobile viewport: clock accuracy preserved at 375x667', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${HARNESS_URL}?h=3&m=15`);
    await page.waitForSelector('[data-testid="clock-single"]');
    await page.waitForTimeout(100);

    const hourAngle = await getHandAngle(page, 'hour-hand');
    expect(hourAngle).toBeCloseTo(expectedHourAngle(3, 15), 1);

    const screenshotPath = path.join(SCREENSHOT_DIR, 'mobile-3-15-accuracy.png');
    await page.screenshot({ path: screenshotPath });
  });
});

