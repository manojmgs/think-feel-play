import { test, expect, type Page } from '@playwright/test';

const PROFILE_ID = 'languagebee-host-e2e';

async function seedLanguageBeeProfile(page: Page): Promise<void> {
  await page.addInitScript((profileId: string) => {
    const now = new Date().toISOString();
    localStorage.setItem('thinkfeel_profiles', JSON.stringify([{
      id: profileId,
      name: 'Pilot Learner',
      avatar: 'bee',
      age: 8,
      createdAt: now,
      deviceId: 'languagebee-host-e2e-device',
      synced: true,
    }]));
    localStorage.setItem('pequemente_current_profile_id', profileId);
    localStorage.setItem(`languagebee_lang_progress_v1:${profileId}`, JSON.stringify({
      version: 1,
      profileId,
      activeLanguage: 'es',
      supportLanguage: 'en',
      startedLanguages: ['es'],
      languageProgress: {
        es: {
          language: 'es',
          currentLevel: 'A1',
          unlockedLevels: ['A1'],
          wordsAtLevel: 0,
          masteryScore: 0,
          recentAccuracies: [],
          lastPlayedIso: null,
        },
      },
      updatedAtIso: now,
    }));
    localStorage.setItem('pequemente_unified_sessions_v1', JSON.stringify([
      {
        id: 'previous-cafe',
        profileId,
        gameId: 'languagebee-bee-cafe',
        completedAt: '2026-01-02T00:00:00.000Z',
      },
      {
        id: 'interleaved-word-session',
        profileId,
        gameId: 'languagebee-flashcard',
        completedAt: '2026-01-01T00:00:00.000Z',
      },
    ]));
  }, PROFILE_ID);
}

test('LanguageBee pilot is reachable from the /play-v2 host route', async ({ page }) => {
  await seedLanguageBeeProfile(page);
  await page.goto('/play-v2');
  const languageBee = page.getByText('LanguageBee', { exact: true });
  await expect(languageBee).toBeVisible();
  await languageBee.click();

  await expect(page.getByText('Word Garden', { exact: true })).toBeVisible();
  const beeCafe = page.getByTestId('lb-bee-cafe-featured').getByRole('button', { name: 'Bee Café' });
  await expect(beeCafe).toBeVisible();
  await beeCafe.click();
  await expect(page.getByTestId('lb-prompt')).toContainText('Bee steps up to the cozy café counter.');
});
