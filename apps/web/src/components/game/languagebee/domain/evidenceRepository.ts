// @languagebee-mode
/**
 * LanguageBee — per-skill evidence repository (D13 offline-first).
 *
 * Write order: IndexedDB (durable local source) → SyncQueue → Cloud (canonical
 * after sync). Records are append-only and carry client-generated UUIDs, so
 * replays and cloud merges are idempotent. No free child text is stored.
 */
import { v4 as uuidv4 } from 'uuid';
import type { EvidenceRecord } from '../types/skillEvidence';

const KEY_PREFIX = 'languagebee_evidence_v1';

/** Durable async KV (satisfied by `offlineKv`). */
export interface EvidenceStoragePort {
  getItem<T>(key: string): Promise<T | null>;
  setItem(key: string, value: unknown): Promise<void>;
}

/** Queues records for cloud sync (satisfied by the SyncQueue adapter). */
export interface EvidenceSyncPort {
  enqueue(records: readonly EvidenceRecord[]): Promise<void>;
}

export interface EvidenceRepoDeps {
  now(): Date;
  newId(): string;
}

const defaultDeps: EvidenceRepoDeps = {
  now: () => new Date(),
  newId: () => uuidv4(),
};

/** What a game supplies; the repository assigns id, timestamp and local day. */
export type NewEvidenceInput = Omit<EvidenceRecord, 'id' | 'occurredAtIso' | 'localDay'>;

function keyFor(profileId: string, targetLanguage: string): string {
  return `${KEY_PREFIX}:${profileId}:${targetLanguage}`;
}

/** Learner-local calendar day (YYYY-MM-DD) — the unit of the "different days" rule. */
export function toLocalDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export async function loadEvidence(
  storage: EvidenceStoragePort,
  profileId: string,
  targetLanguage: string,
): Promise<EvidenceRecord[]> {
  return (await storage.getItem<EvidenceRecord[]>(keyFor(profileId, targetLanguage))) ?? [];
}

/** Union by id, oldest first. Local and remote copies of one record are identical. */
export function mergeEvidence(
  local: readonly EvidenceRecord[],
  remote: readonly EvidenceRecord[],
): EvidenceRecord[] {
  const byId = new Map<string, EvidenceRecord>();
  for (const record of [...local, ...remote]) byId.set(record.id, record);
  return [...byId.values()].sort((a, b) => a.occurredAtIso.localeCompare(b.occurredAtIso));
}

/** Persist locally first (durable), then queue for cloud sync. */
export async function recordEvidence(
  storage: EvidenceStoragePort,
  sync: EvidenceSyncPort,
  input: NewEvidenceInput,
  deps: EvidenceRepoDeps = defaultDeps,
): Promise<EvidenceRecord> {
  const at = deps.now();
  const record: EvidenceRecord = {
    ...input,
    id: deps.newId(),
    occurredAtIso: at.toISOString(),
    localDay: toLocalDay(at),
  };
  const existing = await loadEvidence(storage, input.profileId, input.targetLanguage);
  await storage.setItem(keyFor(input.profileId, input.targetLanguage), [...existing, record]);
  await sync.enqueue([record]);
  return record;
}

/**
 * Merge cloud records into the local store (multi-device). When the cloud is
 * unreachable (`fetchRemote` resolves null), the local store is returned unchanged.
 */
export async function refreshEvidenceFromCloud(
  storage: EvidenceStoragePort,
  fetchRemote: (profileId: string, targetLanguage: string) => Promise<EvidenceRecord[] | null>,
  profileId: string,
  targetLanguage: string,
): Promise<EvidenceRecord[]> {
  const local = await loadEvidence(storage, profileId, targetLanguage);
  const remote = await fetchRemote(profileId, targetLanguage);
  if (remote === null) return local;
  const merged = mergeEvidence(local, remote);
  await storage.setItem(keyFor(profileId, targetLanguage), merged);
  return merged;
}
