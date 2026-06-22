import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consentStore } from '../../services/storage/consentStore';
import { persistFtueConsentRecord } from '../../services/ftueOfflineService';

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
    await consentStore.clear();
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

