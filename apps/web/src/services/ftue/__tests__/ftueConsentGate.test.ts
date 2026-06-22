import { describe, expect, it, vi } from 'vitest';
import {
  FtueConsentSaveError,
  buildFtueConsentAuditPayload,
  buildFtueConsentRecord,
  saveConsentAuditRecordWithRetry,
  saveFtueConsentWithDualGate,
} from '../ftueConsentGate';
import { getCurrentConsentVersion } from '@/constants/consent';

describe('ftueConsentGate', () => {
  const acceptedAt = '2026-05-10T12:00:00.000Z';

  it('stamps the current consent version on the record and audit payload (re-consent guard)', () => {
    // GDPR re-consent policy: every stored/issued consent must carry the CURRENT
    // version so a future policy bump is detectable via consentStore.needsReConsent().
    const version = getCurrentConsentVersion();
    const record = buildFtueConsentRecord({
      analyticsEnabled: false,
      aiInsightsEnabled: false,
      isParentGuardian: true,
      acceptedAt,
      locale: 'en',
    });
    const payload = buildFtueConsentAuditPayload({ acceptedAt, locale: 'en' });

    expect(record.consentVersion).toBe(version);
    expect(payload.consent_version).toBe(version);
  });

  it('saves to cloud and IndexedDB when both layers succeed', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 200 } as unknown as Response));
    const saveRecord = vi.fn(async () => undefined);
    const record = buildFtueConsentRecord({
      analyticsEnabled: false,
      aiInsightsEnabled: false,
      isParentGuardian: true,
      acceptedAt,
      locale: 'en',
    });

    await saveFtueConsentWithDualGate(
      record,
      buildFtueConsentAuditPayload({ acceptedAt, locale: 'en' }),
      { fetchImpl, saveRecord },
    );

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(saveRecord).toHaveBeenCalledWith(record);
  });

  it('attaches the Supabase JWT as an Authorization header on the cloud write', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 200 } as unknown as Response));
    const getAccessToken = vi.fn(async () => 'jwt-token-123');

    await saveConsentAuditRecordWithRetry(
      buildFtueConsentAuditPayload({ acceptedAt, locale: 'en' }),
      { fetchImpl, getAccessToken },
    );

    expect(getAccessToken).toHaveBeenCalledTimes(1);
    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer jwt-token-123');
    expect(headers['Content-Type']).toBe('application/json');
  });

  it('omits the Authorization header when no token is available', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 200 } as unknown as Response));
    const getAccessToken = vi.fn(async () => null);

    await saveConsentAuditRecordWithRetry(
      buildFtueConsentAuditPayload({ acceptedAt, locale: 'en' }),
      { fetchImpl, getAccessToken },
    );

    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it('retries the cloud write three times before failing', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: false, status: 503 } as unknown as Response));

    await expect(
      saveConsentAuditRecordWithRetry(
        buildFtueConsentAuditPayload({ acceptedAt, locale: 'en' }),
        { fetchImpl, maxCloudAttempts: 3 },
      ),
    ).rejects.toMatchObject({ kind: 'cloud' });

    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('blocks progression when IndexedDB save fails', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 200 } as unknown as Response));
    const saveRecord = vi.fn(async () => {
      throw new Error('QuotaExceededError');
    });
    const record = buildFtueConsentRecord({
      analyticsEnabled: false,
      aiInsightsEnabled: false,
      isParentGuardian: true,
      acceptedAt,
      locale: 'en',
    });

    await expect(
      saveFtueConsentWithDualGate(
        record,
        buildFtueConsentAuditPayload({ acceptedAt, locale: 'en' }),
        { fetchImpl, saveRecord },
      ),
    ).rejects.toMatchObject({ kind: 'storage' });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(saveRecord).toHaveBeenCalledTimes(1);
  });

  it('does not gate cloud saving on analytics consent', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 200 } as unknown as Response));
    const saveRecord = vi.fn(async () => undefined);
    const record = buildFtueConsentRecord({
      analyticsEnabled: false,
      aiInsightsEnabled: false,
      isParentGuardian: true,
      acceptedAt,
      locale: 'en',
    });

    await saveFtueConsentWithDualGate(
      record,
      buildFtueConsentAuditPayload({ acceptedAt, locale: 'en' }),
      { fetchImpl, saveRecord },
    );

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(saveRecord).toHaveBeenCalledTimes(1);
  });
});