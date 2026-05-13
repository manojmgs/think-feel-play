import { test, expect } from '@playwright/test';

test.describe('Demo Kid FTUE - Diagnostic', () => {
  test('shows complete FTUE flow with element inspection', async ({ page }) => {
    console.log('=== DIAGNOSTIC: Demo Kid FTUE Flow ===');

    // Clear storage
    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    console.log('1. Navigating to /');
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    console.log('2. Waiting for page to stabilize');
    await page.waitForTimeout(2000);

    // Get all text on the page
    const allText = await page.evaluate(() => document.body.innerText);
    console.log('--- PAGE TEXT ---');
    console.log(allText.substring(0, 500));
    console.log('--- END PAGE TEXT ---');

    // Look for any button elements
    const buttons = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('button')).map(b => ({
        text: b.innerText,
        classes: b.className,
        visible: (b as any).offsetParent !== null
      }));
    });
    console.log('Buttons found:', JSON.stringify(buttons, null, 2));

    // Check if we're on FTUE or game shell
    const urlAfterLoad = page.url();
    console.log(`URL: ${urlAfterLoad}`);

    const isFtuePage = urlAfterLoad.includes('/ftue');
    const isIndexPage = urlAfterLoad.endsWith('/');
    console.log(`Is FTUE page: ${isFtuePage}, Is Index page: ${isIndexPage}`);

    // Try to find any element containing "Who's" or "role"
    const roleSelector = await page.$('text=/Who.?s using/i');
    const kidButton = await page.$('button:has-text("Kid")');
    const completeButton = await page.$('button:has-text("Complete")');

    console.log(`Found role selector: ${!!roleSelector}`);
    console.log(`Found kid button: ${!!kidButton}`);
    console.log(`Found complete button: ${!!completeButton}`);

    if (!roleSelector && !kidButton) {
      console.log('⚠️ FTUE role selection not found - app may be skipping to game shell directly');
      console.log('📊 This is expected if ftueRequired=false or FTUE is already completed');

      // This means the app thinks FTUE is already complete or not required
      // Let's verify the storage state
      const ftueCompleted = await page.evaluate(() => localStorage.getItem('pequemente_ftue_completed'));
      const demoMetadata = await page.evaluate(() => localStorage.getItem('pequemente_demo_metadata'));
      console.log(`localStorage_ftue_completed: ${ftueCompleted}`);
      console.log(`localStorage_demo_metadata: ${demoMetadata}`);

      // Check for game content
      const hasGameContent = await page.$('[class*="game"], [class*="Game"]');
      console.log(`Has game content: ${!!hasGameContent}`);

      if (isIndexPage && !ftueCompleted) {
        console.log('✅ On index page without FTUE mark - expecting game shell to load');
      }
    } else {
      console.log('✅ Found FTUE role selection screen');

      // Try to click kid button
      if (kidButton) {
        console.log('3. Clicking kid button');
        await kidButton.click();

        await page.waitForTimeout(1500);

        // Look for language or profile screen
        const languageElements = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('*')).filter(el =>
            el.innerText?.toLowerCase().includes('language') ||
            el.innerText?.toLowerCase().includes('language')
          ).map(el => ({
            tag: el.tagName,
            text: el.innerText?.substring(0, 100),
            visible: (el as any).offsetParent !== null
          }));
        });

        console.log('Language screen elements:', JSON.stringify(languageElements, null, 2));

        // Look for complete button
        const completeBtn = await page.$('button:has-text("Complete"), button:has-text("Start"), button:has-text("Finish")');
        if (completeBtn) {
          console.log('4. Found complete button, clicking it');

          // Log before click
          const dataBefore = await page.evaluate(() => ({
            ftueCompleted: localStorage.getItem('pequemente_ftue_completed'),
            url: window.location.href
          }));
          console.log(`Before click: ${JSON.stringify(dataBefore)}`);

          await completeBtn.click();
          console.log('✅ Complete button clicked');

          await page.waitForTimeout(2000);

          // Log after click
          const dataAfter = await page.evaluate(() => ({
            ftueCompleted: localStorage.getItem('pequemente_ftue_completed'),
            demoMetadata: localStorage.getItem('pequemente_demo_metadata'),
            url: window.location.href
          }));
          console.log(`After click: ${JSON.stringify(dataAfter)}`);

          const finalUrl = page.url();
          console.log(`Final URL: ${finalUrl}`);

          if (finalUrl.endsWith('/') && dataAfter.ftueCompleted === 'true') {
            console.log('✅ SUCCESS: Navigated to game shell with completion marker');
          }
        }
      }
    }

    console.log('=== END DIAGNOSTIC ===');
  });

  test('inspect console logs during FTUE completion', async ({ page, context }) => {
    console.log('=== FTUE COMPLETION CONSOLE LOGS ===');

    const consoleLogs: string[] = [];
    page.on('console', msg => {
      consoleLogs.push(`[${msg.type()}] ${msg.text()}`);
      if (msg.text().includes('FTUE:DEMO') || msg.text().includes('[FTUE]')) {
        console.log(`CAPTURED: ${msg.text()}`);
      }
    });

    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);

    console.log(`\n=== Console logs captured (${consoleLogs.length} total) ===`);
    consoleLogs.filter(log => log.includes('FTUE') || log.includes('ftue') || log.includes('complete')).forEach(log => {
      console.log(log);
    });
  });
});

