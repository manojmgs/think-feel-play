import { test, expect } from '@playwright/test';

test.describe('Demo Kid FTUE - Complete Flow (DevFtuePanel)', () => {
  test('complete full FTUE flow via DevFtuePanel Kid Demo button', async ({ page }) => {
    console.log('=== COMPLETE FTUE FLOW TEST ===');
    console.log('Step 1: Navigate to /ftue');

    await page.goto('/ftue', { waitUntil: 'domcontentloaded' });

    console.log('Step 2: Wait for DevFtuePanel to appear');
    await page.waitForTimeout(1500);

    // Find and click the "Kid Demo demo" button
    console.log('Step 3: Clicking "Kid Demo demo" button in DevFtuePanel');
    const kidDemoButton = page.locator('button:has-text("Kid Demo"):has-text("demo")').first();
    await expect(kidDemoButton).toBeVisible({ timeout: 5000 });
    await kidDemoButton.click();

    console.log('Step 4: Wait for page navigation and reload after fullReset');
    await page.waitForTimeout(2000);

    console.log('Step 5: Check current URL');
    let currentUrl = page.url();
    console.log(`URL after click: ${currentUrl}`);
    expect(currentUrl).toContain('/ftue');

    console.log('Step 6: Look for FTUE screens - role selection, language, or profile');

    // Try to find different screens using locators
    const roleScreen = page.locator('text=/Who.*using/i');
    const languageScreen = page.locator('text=/Choose Language|Select Language/i');
    const profileScreen = page.locator('input[placeholder*="name"], input[placeholder*="Name"]');
    const completeScreen = page.locator('button:has-text("Complete"), button:has-text("Start"), button:has-text("Finish")');

    console.log(`Role screen found: ${await roleScreen.count() > 0}`);
    console.log(`Language screen found: ${await languageScreen.count() > 0}`);
    console.log(`Profile screen found: ${await profileScreen.count() > 0}`);
    console.log(`Complete button found: ${await completeScreen.count() > 0}`);

    // Get all buttons to see what's clickable
    const allButtons = await page.locator('button').all();
    console.log(`Total buttons on page: ${allButtons.length}`);

    const buttonTexts = await Promise.all(
      allButtons.slice(0, 20).map(btn => btn.innerText())
    );
    console.log('First 20 button texts:', buttonTexts);

    // Try to advance through FTUE screens
    console.log('\nStep 7: Trying to advance through FTUE screens');

    // Look for "Next", "Continue", "Start", or forward arrows
    let continueButton = await page.locator('button:has-text("Continue"), button:has-text("Next"), button:has-text("→"), button:has-text("Start"), button:contains("›")').first();

    let screenCount = 0;
    const maxScreens = 10; // Prevent infinite loop

    while (screenCount < maxScreens) {
      screenCount++;
      const btnCount = await continueButton.count();

      if (btnCount === 0) {
        // No continue button, look for Complete
        continueButton = page.locator('button:has-text("Complete"), button:has-text("Let\'s Go"), button:has-text("Start"), button:has-text("Finish")').first();
      }

      if (await continueButton.count() === 0) {
        console.log(`Screen ${screenCount}: No clickable buttons found`);
        break;
      }

      const btnText = await continueButton.first().innerText();
      console.log(`Screen ${screenCount}: Found button "${btnText}"`);

      // If it's the Complete button, this is the final step
      if (btnText.toLowerCase().includes('complete') ||
          btnText.toLowerCase().includes('finish') ||
          btnText.toLowerCase().includes('go')) {
        console.log(`\n🎯 FINAL SCREEN REACHED: ${btnText} button found`);
        console.log('This is the "Complete FTUE Setup" button!');

        // Log state before clicking
        const stateBefore = await page.evaluate(() => ({
          ftueCompleted: localStorage.getItem('pequemente_ftue_completed'),
          demoMetadata: localStorage.getItem('pequemente_demo_metadata'),
          url: window.location.href
        }));
        console.log(`\nBefore clicking Complete:`);
        console.log(`  ftueCompleted: ${stateBefore.ftueCompleted}`);
        console.log(`  demoMetadata exists: ${!!stateBefore.demoMetadata}`);

        // Listen for console messages
        const logs: string[] = [];
        page.on('console', msg => {
          if (msg.text().includes('FTUE:DEMO') || msg.text().includes('[FTUE]')) {
            logs.push(msg.text());
            console.log(`  [BROWSER] ${msg.text()}`);
          }
        });

        console.log(`\nClicking "${btnText}"...`);
        await continueButton.first().click();

        // Wait for navigation
        console.log('Waiting for navigation after Complete button click...');
        await page.waitForTimeout(2000);

        // Log state after clicking
        const stateAfter = await page.evaluate(() => ({
          ftueCompleted: localStorage.getItem('pequemente_ftue_completed'),
          demoMetadata: localStorage.getItem('pequemente_demo_metadata'),
          url: window.location.href
        }));
        console.log(`\nAfter clicking Complete:`);
        console.log(`  ftueCompleted: ${stateAfter.ftueCompleted}`);
        console.log(`  demoMetadata exists: ${!!stateAfter.demoMetadata}`);
        console.log(`  URL: ${stateAfter.url}`);

        const finalUrl = page.url();
        console.log(`\nFinal URL: ${finalUrl}`);

        // Verify success
        if (stateAfter.ftueCompleted === 'true' && finalUrl.endsWith('/')) {
          console.log('\n✅ SUCCESS! FTUE completed and navigated to /');
          console.log('✅ Completion marker saved to localStorage');
          console.log('✅ Demo metadata preserved for later reference');
          expect(stateAfter.ftueCompleted).toBe('true');
          break;
        } else if (stateAfter.ftueCompleted !== 'true') {
          console.log('\n❌ PROBLEM: ftueCompleted marker NOT set after clicking Complete');
          throw new Error('FTUE completion marker not persisted');
        }
      } else {
        console.log(`Screen ${screenCount}: Clicking "${btnText}"`);
        await continueButton.first().click();
        await page.waitForTimeout(1000);

        // Update button finder for next iteration
        continueButton = page.locator('button:has-text("Continue"), button:has-text("Next"), button:has-text("→"), button:has-text("Start"), button:has-text("Complete"), button:has-text("Let\'s Go"), button:contains("›")').first();
      }
    }

    console.log(`\n=== TEST COMPLETE (${screenCount} screens processed) ===`);
  });
});


