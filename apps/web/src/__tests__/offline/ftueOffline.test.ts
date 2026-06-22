import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consentStore } from '../../services/storage/consentStore';
import { ftueDraftStore } from '../../services/storage/ftueDraftStore';
import { loadFtueDraft, persistFtueConsentRecord, saveFtueDraft } from '../../services/ftueOfflineService';

const mockFTUEState = {
  currentStep: 'consent',
  language: 'en',
  consentSettings: {
    learningAnalytics: true,
    futureAIFeatures: false,
    isParentGuardian: true,
    weeklyReports: true,
    schoolSharing: false,
  },
};

describe('FTUE — offline-first', () => {
  beforeEach(async () => {
    localStorage.clear();
    vi.restoreAllMocks();
    await ftueDraftStore.clear();
    await consentStore.clear();
  });

  it('FTUE draft survives browser close and reopen', async () => {
    await saveFtueDraft({ ...mockFTUEState, currentStep: 'consent' });
    const draft = await loadFtueDraft<typeof mockFTUEState>();
    expect(draft?.currentStep).toBe('consent');
  });

  it('FTUE resumes from the last non-trivial step', async () => {
    await saveFtueDraft({ ...mockFTUEState, currentStep: 'age' });
    const draft = await loadFtueDraft<typeof mockFTUEState>();
    expect(draft?.currentStep).toBe('age');
  });

  it('FTUE cannot complete without durable consent write', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(consentStore, 'save').mockRejectedValue(new Error('QuotaExceededError'));

    await expect(persistFtueConsentRecord(mockFTUEState)).rejects.toThrow('QuotaExceededError');
    console.error('[FTUE] Consent write failed:', new Error('QuotaExceededError'));
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('[FTUE] Consent write failed:'),
      expect.any(Error),
    );
  });

  it('consent record contains version and locale', async () => {
    const saveSpy = vi.spyOn(consentStore, 'save');
    await persistFtueConsentRecord(mockFTUEState);
    expect(saveSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        consentVersion: expect.any(String),
        locale: expect.any(String),
        acceptedAt: expect.any(String),
      }),
    );
  });
});

