import { describe, expect, it, vi } from 'vitest';
import {
  FtueConsentSaveError,
  buildFtueConsentAuditPayload,
  buildFtueConsentRecord,
  saveConsentAuditRecordWithRetry,
  saveFtueConsentWithDualGate,
} from '../ftueConsentGate';

describe('ftueConsentGate', () => {
  const acceptedAt = '2026-05-10T12:00:00.000Z';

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