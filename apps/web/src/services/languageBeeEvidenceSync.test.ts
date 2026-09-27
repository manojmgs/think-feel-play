import { describe, it, expect, vi } from 'vitest';
import type { EvidenceRecord } from '@/components/game/languagebee/types/skillEvidence';

const mocks = vi.hoisted(() => ({ listSkillEvidence: vi.fn() }));

vi.mock('@/services/api/ApiClient', () => ({
  default: { languagebee: { listSkillEvidence: mocks.listSkillEvidence } },
}));
vi.mock('@/services/syncQueue', () => ({ syncQueue: { enqueue: vi.fn() } }));

import { createSyncQueueEvidencePort, fetchCloudEvidence } from './languageBeeEvidenceSync';

describe('createSyncQueueEvidencePort', () => {
  it('enqueues a LANGUAGEBEE_EVIDENCE operation carrying the records', async () => {
    const enqueue = vi.fn(async () => {});
    const records = [{ id: 'r1' } as EvidenceRecord];
    await createSyncQueueEvidencePort(enqueue).enqueue(records);
    expect(enqueue).toHaveBeenCalledWith(expect.objectContaining({
      type: 'LANGUAGEBEE_EVIDENCE',
      payload: { records },
      priority: 'normal',
      retryCount: 0,
    }));
  });
});

describe('fetchCloudEvidence', () => {
  it('returns records on success', async () => {
    mocks.listSkillEvidence.mockResolvedValue({ data: { records: [{ id: 'r1' }] }, error: null, status: 200 });
    expect(await fetchCloudEvidence('child', 'es')).toEqual([{ id: 'r1' }]);
  });

  it('returns null when offline or failing so local evidence stays untouched', async () => {
    mocks.listSkillEvidence.mockResolvedValue({ data: null, error: 'Network error', status: 0 });
    expect(await fetchCloudEvidence('child', 'es')).toBeNull();
  });
});
