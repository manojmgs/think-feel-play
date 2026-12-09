import { test, expect, type Page } from '@playwright/test';

const HARNESS_PATH = '/languagebee-test?game=flashcard&learn=en&support=es&age=8-10&cefr=A1&sessions=4';

async function readPrompt(page: Page): Promise<string> {
  const prompt = page.getByTestId('lb-prompt');
  await expect(prompt).toBeVisible();
  return (await prompt.textContent())?.trim() ?? '';
}

async function readChoices(page: Page): Promise<string[]> {
  const choices = page.getByTestId('lb-choice');
  await expect(choices.first()).toBeVisible();
  return (await choices.allTextContents()).map(text => text.trim()).filter(Boolean);
}

test.describe('LanguageBee — ES support → EN learn', () => {
  test('Spanish prompt asks for the English word without revealing the answer', async ({ page }) => {
    await page.goto(HARNESS_PATH);
    await expect(page.getByTestId('lb-harness')).toHaveAttribute('data-learn', 'en');
    await expect(page.getByTestId('lb-harness')).toHaveAttribute('data-support', 'es');

    const prompt = await readPrompt(page);
    expect(prompt).toContain('¿Cómo se dice');
    expect(prompt).not.toContain('bread');
    expect(await readChoices(page)).toContain('bread');
  });

  test('Meaning-to-Word instructions are Spanish and choices are English', async ({ page }) => {
    await page.goto(HARNESS_PATH.replace('game=flashcard', 'game=meaning-to-word'));
    await expect(page.getByTestId('lb-prompt')).toContainText('Elige la palabra');
    expect(await readChoices(page)).toContain('bread');
  });
});
