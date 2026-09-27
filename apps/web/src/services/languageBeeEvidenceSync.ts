/**
 * Adapters wiring the LanguageBee evidence repository to platform infrastructure:
 * the offline SyncQueue (writes) and the evidence API (reads).
 */
import { v4 as uuidv4 } from 'uuid';
import ApiClient from '@/services/api/ApiClient';
import { syncQueue, type SyncOperation } from '@/services/syncQueue';
import type { EvidenceRecord } from '@/components/game/languagebee/types/skillEvidence';
import type { EvidenceSyncPort } from '@/components/game/languagebee/domain/evidenceRepository';

export function createSyncQueueEvidencePort(
  enqueue: (operation: SyncOperation) => Promise<void> = syncQueue.enqueue,
): EvidenceSyncPort {
  return {
    enqueue: (records) => enqueue({
      id: `lbe_${uuidv4()}`,
      type: 'LANGUAGEBEE_EVIDENCE',
      payload: { records: [...records] },
      priority: 'normal',
      retryCount: 0,
      maxRetries: 5,
      createdAt: new Date().toISOString(),
    }),
  };
}

/** Cloud read for `refreshEvidenceFromCloud`; null when offline or the request fails. */
export async function fetchCloudEvidence(profileId: string, targetLanguage: string): Promise<EvidenceRecord[] | null> {
  const response = await ApiClient.languagebee.listSkillEvidence(profileId, targetLanguage);
  if (response.error || !response.data) return null;
  return response.data.records;
}
