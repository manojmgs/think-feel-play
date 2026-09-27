import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EvidenceRecord } from '@/components/game/languagebee/types/skillEvidence';

const mocks = vi.hoisted(() => ({ recordSkillEvidence: vi.fn() }));

vi.mock('@/services/api/ApiClient', () => ({
  default: { languagebee: { recordSkillEvidence: mocks.recordSkillEvidence } },
}));

import { syncQueue, peek } from '../../services/syncQueue';
import { createSyncQueueEvidencePort } from '../../services/languageBeeEvidenceSync';

const evidence = (profileId: string) => [{ id: 'r1', profileId } as EvidenceRecord];

describe('LanguageBee evidence — SyncQueue replay (D13)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('holds evidence in the queue while offline and replays it when back online', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await createSyncQueueEvidencePort().enqueue(evidence('11111111-1111-4111-8111-111111111111'));
    expect(peek()?.type).toBe('LANGUAGEBEE_EVIDENCE');
    expect(mocks.recordSkillEvidence).not.toHaveBeenCalled();

    online.mockReturnValue(true);
    mocks.recordSkillEvidence.mockResolvedValue({ data: { saved: 1 }, error: null, status: 200 });
    await syncQueue.flush();

    expect(mocks.recordSkillEvidence).toHaveBeenCalledWith(evidence('11111111-1111-4111-8111-111111111111'));
    expect(peek()).toBeNull();
  });

  it('keeps evidence queued while the child profile id is still local', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    await createSyncQueueEvidencePort().enqueue(evidence('local_abc'));
    await syncQueue.flush();
    expect(mocks.recordSkillEvidence).not.toHaveBeenCalled();
    expect(peek()?.type).toBe('LANGUAGEBEE_EVIDENCE');
  });
});
