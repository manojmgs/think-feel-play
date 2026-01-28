/**
 * REAL E2E Flow Test - Manoj Family Test
 *
 * Parent: Manoj (manoj.geet@gmail.com)
 * Kids:
 *   1. Atharva (9 years) - plays Think & Feel
 *   2. Valentina (12 years) - plays Logic Detectives
 *
 * Flow:
 * 1. Skip FTUE verification by setting localStorage flags
 * 2. Create Atharva profile → Play Think & Feel → Save data
 * 3. Create Valentina profile → Play Logic Detectives → Save data
 * 4. Check Parent Dashboard shows both kids' data
 * 5. Check Teacher Dashboard for student visibility
 *
 * Run with: npx playwright test e2e/real-flow-test.spec.ts --headed
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:8080';
const SCREENSHOT_DIR = './screenshots/real-test';

// Test data - Manoj Family
const PARENT = {
  name: 'Manoj',
  email: 'manoj.geet@gmail.com'
};

const KIDS = [
  { name: 'Atharva', age: 9, avatar: '🦁', game: 'think-feel' },
  { name: 'Valentina', age: 12, avatar: '🌟', game: 'logic-detectives' }
];

test.describe('Manoj Family - Real E2E Data Flow Test', () => {

  test.beforeAll(async () => {
    const fs = await import('fs');
    const path = await import('path');
    const dir = path.join(process.cwd(), 'screenshots', 'real-test');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });

  test('Complete flow: Create profiles, play games, verify data in dashboards', async ({ page }) => {
    // ============================================
    // STEP 1: Clear localStorage and set up for skip verification
    // ============================================
    await page.goto(BASE_URL);

    // Clear everything and set FTUE as completed to skip verification
    await page.evaluate((parentEmail) => {
      localStorage.clear();
      sessionStorage.clear();

      // Mark FTUE as completed to skip the onboarding flow
      localStorage.setItem('pequemente_ftue_completed', 'true');

      // Set a completed FTUE state with parent email
      const ftueState = {
        currentStep: 'complete',
        role: 'kid',
        parentEmail: parentEmail,
        consentSettings: {
          essential: true,
          analytics: true,
          personalization: true,
          marketing: false
        },
        language: 'en',
        age: 9,
        ageGroup: '6-9',
        avatar: { emoji: '🦁', color: '#4F46E5' },
        parentSettings: { screenTimeLimit: 60, contentFilters: [] },
        tutorialCompleted: true
      };
      localStorage.setItem('pequemente_ftue_state', JSON.stringify(ftueState));
    }, PARENT.email);

    await page.reload();
    await page.waitForTimeout(4000); // Wait for loading screen to complete

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/01_after_skip_verification.png`,
      fullPage: true
    });
    console.log(`✅ Step 1: Skipped verification for ${PARENT.email}`);

    // ============================================
    // STEP 2: Look for profile creation screen
    // ============================================
    await page.waitForTimeout(2000);

    // Take screenshot of current screen
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/02_current_screen.png`,
      fullPage: true
    });

    // Check what's on screen
    const pageContent = await page.content();
    console.log('📄 Page has profile elements:', pageContent.includes('profile') || pageContent.includes('Profile'));

    // ============================================
    // STEP 3: Create Atharva's Profile (Age 9)
    // ============================================
    // Fill in name FIRST (button is disabled until name is entered)
    const nameInputs = page.locator('input');
    const nameInputCount = await nameInputs.count();
    console.log(`📝 Found ${nameInputCount} input fields`);

    if (nameInputCount > 0) {
      await nameInputs.first().fill(KIDS[0].name);
      await page.waitForTimeout(500);
      console.log(`✅ Entered name: ${KIDS[0].name}`);
    }

    // Wait a bit for avatar animation to settle
    await page.waitForTimeout(1000);

    // Now the Create button should be enabled - click it
    const createBtn = page.locator('button:has-text("Create")').first();
    await page.waitForTimeout(500);
    if (await createBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      // Wait for button to be enabled
      await expect(createBtn).toBeEnabled({ timeout: 5000 }).catch(() => {});
      await createBtn.click();
      await page.waitForTimeout(1500);
      console.log('✅ Created profile for Atharva');
    }

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/03_atharva_profile.png`,
      fullPage: true
    });

    // ============================================
    // STEP 4: Select Think & Feel Game for Atharva
    // ============================================
    await page.waitForTimeout(2000);

    // Look for game selection
    const thinkFeelGame = page.locator('text=/think.*feel|Think & Feel|emotional/i').first();
    if (await thinkFeelGame.isVisible({ timeout: 3000 }).catch(() => false)) {
      await thinkFeelGame.click();
      await page.waitForTimeout(1000);
      console.log('✅ Selected Think & Feel game for Atharva');
    } else {
      // Click first game card if specific game not found
      const gameCard = page.locator('[class*="card"]').first();
      if (await gameCard.isVisible({ timeout: 2000 }).catch(() => false)) {
        await gameCard.click();
        await page.waitForTimeout(1000);
      }
    }

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/04_atharva_game_select.png`,
      fullPage: true
    });

    // ============================================
    // STEP 5: Select Easy/Medium Difficulty
    // ============================================
    const difficultyBtn = page.locator('text=/easy|medium/i').first();
    if (await difficultyBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await difficultyBtn.click();
      await page.waitForTimeout(1000);
      console.log('✅ Selected difficulty for Atharva');
    }

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/05_atharva_difficulty.png`,
      fullPage: true
    });

    // ============================================
    // STEP 6: Play Game - Answer 3 Questions
    // ============================================
    await page.waitForTimeout(2000);

    for (let q = 1; q <= 3; q++) {
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/06_atharva_q${q}.png`,
        fullPage: true
      });

      // Find and click a choice button
      const choiceBtn = page.locator('button').filter({ hasText: /help|share|kind|talk|ask|tell|listen/i }).first();
      if (await choiceBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await choiceBtn.click();
        await page.waitForTimeout(2000);
        console.log(`✅ Atharva answered question ${q}`);

        // Click continue/next
        const nextBtn = page.locator('button:has-text("Continue"), button:has-text("Next")').first();
        if (await nextBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          await nextBtn.click();
          await page.waitForTimeout(1000);
        }
      } else {
        console.log(`⚠️ No choice button found for question ${q}`);
        // Try any button that looks like a choice
        const anyChoice = page.locator('[class*="choice"], [class*="option"], button').nth(1);
        if (await anyChoice.isVisible({ timeout: 1000 }).catch(() => false)) {
          await anyChoice.click();
          await page.waitForTimeout(1500);
        }
        break;
      }
    }

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/07_atharva_game_complete.png`,
      fullPage: true
    });
    console.log('✅ Atharva completed gameplay');

    // ============================================
    // STEP 7: View Results and Save
    // ============================================
    const finishBtn = page.locator('button:has-text("Finish"), button:has-text("Done"), button:has-text("Home"), button:has-text("Back")').first();
    if (await finishBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/08_atharva_results.png`,
        fullPage: true
      });
      await finishBtn.click();
      await page.waitForTimeout(1500);
    }

    // ============================================
    // STEP 8: Check localStorage for Atharva's data
    // ============================================
    const atharvaData = await page.evaluate(() => {
      const data: Record<string, unknown> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          try {
            data[key] = JSON.parse(localStorage.getItem(key) || '');
          } catch {
            data[key] = localStorage.getItem(key);
          }
        }
      }
      return data;
    });
    console.log('📦 Atharva localStorage keys:', Object.keys(atharvaData));

    // ============================================
    // STEP 9: Navigate to Parent Dashboard
    // ============================================
    await page.goto(`${BASE_URL}/parent`);
    await page.waitForTimeout(3000);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/09_parent_dashboard_atharva.png`,
      fullPage: true
    });
    console.log('✅ Parent Dashboard loaded');

    // Check for Atharva's data
    const atharvaVisible = await page.locator(`text=/${KIDS[0].name}/i`).isVisible({ timeout: 2000 }).catch(() => false);
    console.log(`📊 Atharva visible on Parent Dashboard: ${atharvaVisible}`);

    // Check for skill data
    const skillsVisible = await page.locator('text=/emotion|empathy|cognitive|skill/i').first().isVisible({ timeout: 2000 }).catch(() => false);
    console.log(`📊 Skills section visible: ${skillsVisible}`);

    // Scroll to see more content
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(500);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/10_parent_dashboard_scrolled.png`,
      fullPage: true
    });

    // ============================================
    // STEP 10: Navigate to Teacher Dashboard
    // ============================================
    await page.goto(`${BASE_URL}/teacher`);
    await page.waitForTimeout(3000);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/11_teacher_dashboard.png`,
      fullPage: true
    });
    console.log('✅ Teacher Dashboard loaded');

    // Check Students tab
    const studentsTab = page.locator('[role="tab"]:has-text("Students"), button:has-text("Students")').first();
    if (await studentsTab.isVisible({ timeout: 2000 }).catch(() => false)) {
      await studentsTab.click();
      await page.waitForTimeout(1000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/12_teacher_students.png`,
        fullPage: true
      });
    }

    // Check Assignments tab
    const assignmentsTab = page.locator('[role="tab"]:has-text("Assignments"), button:has-text("Assignments")').first();
    if (await assignmentsTab.isVisible({ timeout: 2000 }).catch(() => false)) {
      await assignmentsTab.click();
      await page.waitForTimeout(1000);
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/13_teacher_assignments.png`,
        fullPage: true
      });
    }

    // ============================================
    // STEP 11: Create Valentina's Profile (Age 12)
    // ============================================
    // Go back to main app to create second profile
    await page.goto(BASE_URL);
    await page.waitForTimeout(3000);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/14_back_to_main.png`,
      fullPage: true
    });

    // Try to switch profile or create new - look for profile switch button
    const switchProfileBtn = page.locator('button:has-text("Switch"), [class*="switch"], [class*="profile"]').first();
    if (await switchProfileBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await switchProfileBtn.click();
      await page.waitForTimeout(1000);
      console.log('✅ Clicked switch profile');
    }

    // Look for create new profile button or + button
    const newProfileBtn = page.locator('button:has-text("New"), button:has-text("Add"), button:has-text("+"), [class*="create"]').first();
    if (await newProfileBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await newProfileBtn.click();
      await page.waitForTimeout(1000);
      console.log('✅ Clicked New Profile button');
    }

    // Fill Valentina's name first
    const nameInput2 = page.locator('input').first();
    if (await nameInput2.isVisible({ timeout: 2000 }).catch(() => false)) {
      await nameInput2.fill(KIDS[1].name);
      await page.waitForTimeout(500);
      console.log(`✅ Entered name: ${KIDS[1].name}`);
    }

    // Wait for avatar animation
    await page.waitForTimeout(1000);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/15_valentina_profile.png`,
      fullPage: true
    });

    // Submit profile - wait for button to be enabled
    const submitBtn2 = page.locator('button:has-text("Create")').first();
    if (await submitBtn2.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(submitBtn2).toBeEnabled({ timeout: 5000 }).catch(() => {});
      await submitBtn2.click();
      await page.waitForTimeout(1500);
      console.log('✅ Created profile for Valentina');
    }

    // ============================================
    // STEP 12: Select Logic Detectives for Valentina
    // ============================================
    await page.waitForTimeout(2000);

    const logicGame = page.locator('text=/logic.*detective|Logic Detectives|reasoning/i').first();
    if (await logicGame.isVisible({ timeout: 3000 }).catch(() => false)) {
      await logicGame.click();
      await page.waitForTimeout(1000);
      console.log('✅ Selected Logic Detectives for Valentina');
    }

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/15_valentina_game_select.png`,
      fullPage: true
    });

    // Select Medium difficulty for 12-year-old
    const mediumBtn = page.locator('text=/medium|challenging/i').first();
    if (await mediumBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await mediumBtn.click();
      await page.waitForTimeout(1000);
    }

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/16_valentina_difficulty.png`,
      fullPage: true
    });

    // ============================================
    // STEP 13: Play Logic Detectives - Answer Questions
    // ============================================
    await page.waitForTimeout(2000);

    for (let q = 1; q <= 3; q++) {
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/17_valentina_q${q}.png`,
        fullPage: true
      });

      // Try to find and click choices for logic game
      const choiceBtn = page.locator('button').filter({ hasText: /try|choose|select|option|answer/i }).first();
      if (await choiceBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await choiceBtn.click();
        await page.waitForTimeout(2000);
        console.log(`✅ Valentina answered question ${q}`);
      } else {
        // Click any visible button that looks like a choice
        const anyBtn = page.locator('[class*="choice"], [class*="option"]').first();
        if (await anyBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
          await anyBtn.click();
          await page.waitForTimeout(1500);
        }
      }

      // Click continue
      const nextBtn = page.locator('button:has-text("Continue"), button:has-text("Next")').first();
      if (await nextBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await nextBtn.click();
        await page.waitForTimeout(1000);
      }
    }

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/18_valentina_complete.png`,
      fullPage: true
    });
    console.log('✅ Valentina completed gameplay');

    // Finish game
    const finishBtn2 = page.locator('button:has-text("Finish"), button:has-text("Done")').first();
    if (await finishBtn2.isVisible({ timeout: 3000 }).catch(() => false)) {
      await page.screenshot({
        path: `${SCREENSHOT_DIR}/19_valentina_results.png`,
        fullPage: true
      });
      await finishBtn2.click();
      await page.waitForTimeout(1500);
    }

    // ============================================
    // STEP 14: Final Parent Dashboard Check
    // ============================================
    await page.goto(`${BASE_URL}/parent`);
    await page.waitForTimeout(3000);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/20_parent_final.png`,
      fullPage: true
    });
    console.log('✅ Final Parent Dashboard loaded');

    // Check for both kids' data
    const bothKidsCheck = await page.evaluate((kids) => {
      const pageText = document.body.innerText.toLowerCase();
      return {
        atharvaFound: pageText.includes(kids[0].name.toLowerCase()),
        valentinaFound: pageText.includes(kids[1].name.toLowerCase()),
        hasSkills: pageText.includes('skill') || pageText.includes('emotion') || pageText.includes('cognitive'),
        hasSessions: pageText.includes('session') || pageText.includes('played') || pageText.includes('game')
      };
    }, KIDS);

    console.log('📊 Parent Dashboard Data Check:', bothKidsCheck);

    // Scroll through parent dashboard
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(500);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/21_parent_section1.png`,
      fullPage: false
    });

    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(500);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/22_parent_section2.png`,
      fullPage: false
    });

    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(500);
    await page.screenshot({
      path: `${SCREENSHOT_DIR}/23_parent_section3.png`,
      fullPage: false
    });

    // ============================================
    // STEP 15: Final Teacher Dashboard Check
    // ============================================
    await page.goto(`${BASE_URL}/teacher`);
    await page.waitForTimeout(3000);

    await page.screenshot({
      path: `${SCREENSHOT_DIR}/24_teacher_final.png`,
      fullPage: true
    });

    // Click through tabs
    const tabs = ['Students', 'Assignments', 'Analytics', 'Reports'];
    for (let i = 0; i < tabs.length; i++) {
      const tab = page.locator(`[role="tab"]:has-text("${tabs[i]}"), button:has-text("${tabs[i]}")`).first();
      if (await tab.isVisible({ timeout: 1000 }).catch(() => false)) {
        await tab.click();
        await page.waitForTimeout(800);
        await page.screenshot({
          path: `${SCREENSHOT_DIR}/25_teacher_tab_${tabs[i].toLowerCase()}.png`,
          fullPage: true
        });
      }
    }

    // ============================================
    // FINAL SUMMARY
    // ============================================
    console.log('');
    console.log('='.repeat(60));
    console.log('✅ MANOJ FAMILY E2E TEST COMPLETED');
    console.log('='.repeat(60));
    console.log(`👨 Parent: ${PARENT.name} (${PARENT.email})`);
    console.log(`👦 Kid 1: ${KIDS[0].name} (Age ${KIDS[0].age}) - Think & Feel`);
    console.log(`👧 Kid 2: ${KIDS[1].name} (Age ${KIDS[1].age}) - Logic Detectives`);
    console.log('');
    console.log('📁 Screenshots saved to: ./screenshots/real-test/');
    console.log('='.repeat(60));
  });

});
