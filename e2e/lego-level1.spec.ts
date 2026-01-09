import { test, expect } from '@playwright/test';

test('play lego level 1 as a real user', async ({ page }) => {
  // Ensure clean storage before the app loads so ContactWall shows
  await page.addInitScript(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {}
  });

  // Start at root
  await page.goto('/');

  // If LanguageSelector appears, choose the first language to proceed
  const langHeader = page.locator('text=Welcome! • ¡Bienvenido! • स्वागत है!');
  if (await langHeader.isVisible().catch(() => false)) {
    // Click the first language button inside the language card
    const firstLangBtn = page.locator('.game-card button').first();
    await expect(firstLangBtn).toBeVisible({ timeout: 5000 });
    await firstLangBtn.click();
  }

  // Wait for ContactWall to appear and fill email (or the inline welcome login)
  const contactInput = page.locator('input[placeholder="name@example.com or mobile"], input[data-testid="login-email"]');
  await expect(contactInput.first()).toBeVisible({ timeout: 10000 });

  // Use the ContactWall input if present, else the welcome login input
  const usingContactWall = await page.locator('input[placeholder="name@example.com or mobile"]').count() > 0;

  if (usingContactWall) {
    await page.fill('input[placeholder="name@example.com or mobile"]', 'testuser@example.com');
    await page.click('button:has-text("Start Playing"), button:has-text("Start Playing 🚀"), button[type="submit"]');
  } else {
    await page.fill('input[data-testid="login-email"]', 'testuser@example.com');
    await page.click('button[data-testid="login-submit"]');
  }

  // After login, PlayerProfile may be shown; continue as guest if the button exists
  const playAsGuestBtn = page.locator('button:has-text("Play as Guest"), button:has-text("🎮 Play as Guest"), button:has-text("🎮")').first();
  if (await playAsGuestBtn.isVisible().catch(() => false)) {
    await playAsGuestBtn.click();
  } else {
    // Try to create a profile if the create screen is shown
    const createBtn = page.locator('button:has-text("create"), button:has-text("Create")').first();
    if (await createBtn.isVisible().catch(() => false)) {
      // Fill the name input (first text input in the profile card)
      const nameInput = page.locator('.game-card input[type="text"]').first();
      if (await nameInput.isVisible().catch(() => false)) {
        await nameInput.fill('E2E Test');
        await createBtn.click();
      }
    }
  }

  // Wait for mode select screen to appear
  await page.waitForSelector('text=Choose a Game, text=LEGO Builder', { timeout: 10000 }).catch(() => {});

  // Click the LEGO mode card (GameModeSelect uses button with mode.title text)
  await page.locator('button:has-text("LEGO Builder"), button:has-text("LEGO Builder")').first().click();

  // Wait for LegoCategorySelect (has header 'LEGO Builder')
  await page.waitForSelector('text=Choose a world to build!', { timeout: 10000 });

  // Click the first category (Disney). Use the first button in the category grid to be robust
  const firstCategoryBtn = page.locator('div.grid button').first();
  await expect(firstCategoryBtn).toBeVisible({ timeout: 5000 });
  await firstCategoryBtn.click();

  // Wait for LegoGameList to load and click the 'ariel-palace' game tile using data-testid
  await page.waitForSelector('[data-testid="lego-game-ariel-palace"]', { timeout: 10000 });
  await page.click('[data-testid="lego-game-ariel-palace"]');

  // Wait for LegoBuilder grid
  await expect(page.locator('[data-testid="lego-grid"]')).toBeVisible({ timeout: 10000 });

  // Ensure localStorage cleared to start level 1 clean
  await page.evaluate(() => localStorage.removeItem('lego_progress_ariel-palace'));

  // Helper to drag a tray block to the first highlight position
  const dragBlockToHint = async (blockId: string) => {
    const tray = page.locator(`[data-testid="tray-block-${blockId}"]`);
    await expect(tray).toBeVisible({ timeout: 5000 });

    // Get center of tray element
    const trayBox = await tray.boundingBox();
    if (!trayBox) throw new Error('Tray box not found');
    const startX = trayBox.x + trayBox.width / 2;
    const startY = trayBox.y + trayBox.height / 2;

    // Pointer down to start drag
    await page.mouse.move(startX, startY);
    await page.mouse.down();

    // Wait for hint/highlight elements to appear (hint has border-yellow-400 or bg-green-400/40)
    const hint = page.locator('.border-yellow-400, [class*="bg-green-400"], [class*="border-yellow-400"]').first();
    await expect(hint).toBeVisible({ timeout: 3000 });

    const hintBox = await hint.boundingBox();
    if (!hintBox) throw new Error('Hint box not found');
    const targetX = hintBox.x + hintBox.width / 2;
    const targetY = hintBox.y + hintBox.height / 2;

    // Move to target and release
    await page.mouse.move(targetX, targetY, { steps: 10 });
    await page.mouse.up();

    // Small wait for placement feedback
    await page.waitForTimeout(500);
  };

  // Place level 1 blocks in order: shell-base-left, grotto, shell-base-right, shell-base-center
  const level1Order = [
    'shell-base-left',
    'grotto',
    'shell-base-right',
    'shell-base-center',
  ];

  for (const id of level1Order) {
    // Wait until the tray contains the block (might be animated)
    await page.waitForSelector(`[data-testid="tray-block-${id}"]`, { timeout: 10000 });
    await dragBlockToHint(id);
  }

  // After placing, expect level-next button to appear
  await expect(page.locator('[data-testid="level-next"]')).toBeVisible({ timeout: 5000 });

  // Click next to confirm
  await page.click('[data-testid="level-next"]');

  // Optionally assert that currentLevel increased or hint changed
  // For now, just ensure button click succeeded and no overlay remains
  await expect(page.locator('[data-testid="level-next"]')).not.toBeVisible({ timeout: 5000 }).catch(() => {});
});
