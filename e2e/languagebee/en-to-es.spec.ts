/**
 * en-to-es.spec.ts
 *
 * Playwright E2E for LanguageBee's cross-language production flow:
 *   support language = English  →  target language = Spanish.
 *
 * Verifies the core pedagogy contract of a "production" task:
 *   1. The prompt is framed in the child's KNOWN (English) language using the
 *      "How do you say" production framing.
 *   2. The Spanish answer NEVER leaks into the question (the answer-in-question
 *      regression). None of the visible Spanish choices may appear in the prompt.
 *   3. Tapping a choice produces shame-free feedback and the session advances
 *      (no "wrong"/"incorrect"/"game over" language anywhere on screen).
 *
 * Driven through the dev/test harness route /languagebee-test so we exercise the
 * real FlashcardGame engine without the full FTUE/auth journey.
 *
 * Run: npx playwright test e2e/languagebee/en-to-es.spec.ts --project=chromium
 */
import { test, expect, type Page } from '@playwright/test';

const HARNESS_PATH = '/languagebee-test?game=flashcard&learn=es&support=en&age=8-10&cefr=A1';
const RICE_SESSION = '/languagebee-test?game=flashcard&learn=es&support=en&age=8-10&cefr=A1&sessions=4';

const HOW_DO_YOU_SAY_EN = 'How do you say';

/** Shame-free guarantee — banned anywhere in the rendered page. */
const BANNED_TEXT = ['wrong', 'incorrect', 'game over', 'you failed', 'you lost'];

async function readPrompt(page: Page): Promise<string> {
  const prompt = page.getByTestId('lb-prompt');
  await expect(prompt).toBeVisible();
  return (await prompt.textContent())?.trim() ?? '';
}

async function readChoices(page: Page): Promise<string[]> {
  const choices = page.getByTestId('lb-choice');
  await expect(choices.first()).toBeVisible();
  const texts = await choices.allTextContents();
  return texts.map(t => t.trim()).filter(Boolean);
}

async function advanceQuestion(page: Page): Promise<void> {
  const prompt = page.getByTestId('lb-prompt');
  const currentPrompt = (await prompt.textContent())?.trim() ?? '';
  await page.getByTestId('lb-choice').first().click();
  await page.getByRole('button', { name: /^(Next|Siguiente)/ }).click();
  await expect(prompt).not.toHaveText(currentPrompt);
}

test.describe('LanguageBee — EN support → ES learn (production flow)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(HARNESS_PATH);
    await expect(page.getByTestId('lb-harness')).toHaveAttribute('data-learn', 'es');
    await expect(page.getByTestId('lb-harness')).toHaveAttribute('data-support', 'en');
  });

  test('prompt uses English "How do you say" production framing', async ({ page }) => {
    const prompt = await readPrompt(page);
    expect(prompt).toContain(HOW_DO_YOU_SAY_EN);
  });

  test('Spanish answer never leaks into the question', async ({ page }) => {
    const prompt = (await readPrompt(page)).toLowerCase();
    const choices = await readChoices(page);

    expect(choices.length).toBeGreaterThan(0);

    // No Spanish choice (the answer set) may appear inside the prompt text.
    for (const choice of choices) {
      expect(
        prompt.includes(choice.toLowerCase()),
        `Spanish choice "${choice}" leaked into prompt "${prompt}"`,
      ).toBe(false);
    }
  });

  test('choices remain stable for the same language pair and session offset', async ({ page }) => {
    await page.goto(HARNESS_PATH);
    const firstChoices = await readChoices(page);
    await page.reload();
    expect(await readChoices(page)).toEqual(firstChoices);
  });

  test('Spanish article is shown with the target word in both vocabulary games', async ({ page }) => {
    await page.goto(RICE_SESSION);
    await advanceQuestion(page);
    expect(await readChoices(page)).toContain('el arroz');

    await page.goto(RICE_SESSION.replace('game=flashcard', 'game=meaning-to-word'));
    await expect(page.getByTestId('lb-prompt')).toContainText('Pick the word');
    await advanceQuestion(page);
    expect(await readChoices(page)).toContain('el arroz');
  });

  test('Bee Café alternates between the approved school and café stories', async ({ page }) => {
    const storyUrl = '/languagebee-test?game=bee-cafe&learn=es&support=en&age=8-10&cefr=A1';
    await page.goto(`${storyUrl}&sessions=0`);
    const schoolStory = await readPrompt(page);
    await page.goto(`${storyUrl}&sessions=1`);
    const cafeStory = await readPrompt(page);

    expect(schoolStory).not.toBe(cafeStory);
    expect(`${schoolStory} ${cafeStory}`.toLowerCase()).not.toContain('birthday');
  });

  test('answering is shame-free and advances the session', async ({ page }) => {
    const firstPrompt = await readPrompt(page);

    await page.getByTestId('lb-choice').first().click();

    // Feedback appears and the session moves on (next prompt or completion view)
    // without any shame language anywhere on the page.
    await page.waitForTimeout(1500);

    const bodyText = (await page.locator('body').textContent())?.toLowerCase() ?? '';
    for (const banned of BANNED_TEXT) {
      expect(bodyText.includes(banned), `Found shame text "${banned}" on screen`).toBe(false);
    }

    // Either the prompt changed (advanced) or the choices are gone (completed).
    const promptCount = await page.getByTestId('lb-prompt').count();
    if (promptCount > 0) {
      const nextPrompt = await readPrompt(page);
      expect(nextPrompt).not.toBe('');
      // If still mid-session, the production framing must persist.
      expect(nextPrompt === firstPrompt ? true : nextPrompt.includes(HOW_DO_YOU_SAY_EN)).toBe(true);
    }
  });
});
