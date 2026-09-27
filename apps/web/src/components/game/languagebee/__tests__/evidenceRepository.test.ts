import { describe, it, expect, vi } from 'vitest';
import type { EvidenceRecord } from '../types/skillEvidence';
import {
  loadEvidence,
  mergeEvidence,
  recordEvidence,
  refreshEvidenceFromCloud,
  toLocalDay,
  type EvidenceStoragePort,
  type NewEvidenceInput,
} from '../domain/evidenceRepository';

function memoryStorage(): EvidenceStoragePort & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  return {
    data,
    getItem: async <T,>(key: string) => (data.has(key) ? (data.get(key) as T) : null),
    setItem: async (key: string, value: unknown) => { data.set(key, value); },
  };
}

const input: NewEvidenceInput = {
  profileId: 'child-1', targetLanguage: 'es', skill: 'listening', level: 'A1',
  taskId: 'task-1', contentId: 'song-1', sessionId: 's1', purpose: 'practice',
  qualityRank: 0, assisted: false, scorer: 'rules', ageBand: '6-7',
  bloomLevel: 'UNDERSTAND', taskLength: 'standard',
};

let n = 0;
const deps = (iso = '2026-10-01T09:30:00.000Z') => ({ now: () => new Date(iso), newId: () => `id-${++n}` });

describe('toLocalDay', () => {
  it('uses the learner-local calendar day', () => {
    const date = new Date(2026, 0, 5, 23, 59);
    expect(toLocalDay(date)).toBe('2026-01-05');
  });
});

describe('recordEvidence (offline-first write order)', () => {
  it('persists locally before queueing for cloud sync', async () => {
    const storage = memoryStorage();
    const order: string[] = [];
    const setItem = storage.setItem;
    storage.setItem = async (k, v) => { order.push('local'); await setItem(k, v); };
    const sync = { enqueue: vi.fn(async () => { order.push('queue'); }) };

    const saved = await recordEvidence(storage, sync, input, deps());

    expect(order).toEqual(['local', 'queue']);
    expect(sync.enqueue).toHaveBeenCalledWith([saved]);
    expect(saved).toMatchObject({ ...input, occurredAtIso: '2026-10-01T09:30:00.000Z' });
    expect(saved.localDay).toBe(toLocalDay(new Date('2026-10-01T09:30:00.000Z')));
  });

  it('appends records per child and language', async () => {
    const storage = memoryStorage();
    const sync = { enqueue: vi.fn(async () => {}) };
    await recordEvidence(storage, sync, input, deps());
    await recordEvidence(storage, sync, { ...input, taskId: 'task-2' }, deps());
    await recordEvidence(storage, sync, { ...input, targetLanguage: 'fr' }, deps());
    expect(await loadEvidence(storage, 'child-1', 'es')).toHaveLength(2);
    expect(await loadEvidence(storage, 'child-1', 'fr')).toHaveLength(1);
  });

  it('does not queue when the durable local write fails', async () => {
    const storage = memoryStorage();
    storage.setItem = async () => { throw new Error('quota'); };
    const sync = { enqueue: vi.fn(async () => {}) };
    await expect(recordEvidence(storage, sync, input, deps())).rejects.toThrow('quota');
    expect(sync.enqueue).not.toHaveBeenCalled();
  });
});

describe('mergeEvidence / refreshEvidenceFromCloud', () => {
  const at = (id: string, iso: string) => ({ id, occurredAtIso: iso } as EvidenceRecord);

  it('unions by id, oldest first, without duplicates', () => {
    const merged = mergeEvidence([at('a', '2026-10-02'), at('b', '2026-10-01')], [at('b', '2026-10-01'), at('c', '2026-10-03')]);
    expect(merged.map((r) => r.id)).toEqual(['b', 'a', 'c']);
  });

  it('keeps local evidence unchanged when the cloud is unreachable', async () => {
    const storage = memoryStorage();
    await recordEvidence(storage, { enqueue: async () => {} }, input, deps());
    const result = await refreshEvidenceFromCloud(storage, async () => null, 'child-1', 'es');
    expect(result).toHaveLength(1);
  });

  it('merges cloud records from other devices into the local store', async () => {
    const storage = memoryStorage();
    const local = await recordEvidence(storage, { enqueue: async () => {} }, input, deps());
    const remote = { ...local, id: 'from-tablet', occurredAtIso: '2026-10-02T08:00:00.000Z' };
    const result = await refreshEvidenceFromCloud(storage, async () => [local, remote], 'child-1', 'es');
    expect(result.map((r) => r.id)).toEqual([local.id, 'from-tablet']);
    expect(await loadEvidence(storage, 'child-1', 'es')).toHaveLength(2);
  });
});
