import { createIndexedDbKeyValueStore } from '@/services/storage/indexedDbKeyValueStore';

const OFFLINE_STORAGE_DB_NAME = 'pequemente_offline';
const OFFLINE_STORAGE_STORE_NAME = 'kv';
const OFFLINE_STORAGE_DB_VERSION = 2;
const STORE_KEY = 'pending_session_answers:v1';

const kv = createIndexedDbKeyValueStore({
  dbName: OFFLINE_STORAGE_DB_NAME,
  storeName: OFFLINE_STORAGE_STORE_NAME,
  version: OFFLINE_STORAGE_DB_VERSION,
});

export interface PendingSessionAnswer {
  id: string;
  sessionId: string;
  childProfileId: string;
  questionId: string;
  choiceId: string;
  helpfulnessScore: number;
  bloomLevel: string;
  emotionalProximity: string;
  context: 'free_play' | 'class' | 'assigned_homework';
  source: 'platform' | 'teacher_assigned' | 'teacher_custom';
  classId: string | null;
  ageBandAtTime: string;
  answeredAt: string;
  synced: boolean;
  payload: Record<string, unknown>;
}

async function loadAll(): Promise<PendingSessionAnswer[]> {
  return await kv.getItem<PendingSessionAnswer[]>(STORE_KEY) ?? [];
}

async function saveAll(items: PendingSessionAnswer[]): Promise<void> {
  await kv.setItem(STORE_KEY, items);
}

/** Save or replace a pending session answer in IndexedDB. */
async function save(answer: PendingSessionAnswer): Promise<void> {
  const answers = await loadAll();
  const next = answers.filter((item) => item.id !== answer.id);
  next.push(answer);
  await saveAll(next);
}

/** Load answers that still need cloud sync. */
async function loadPending(): Promise<PendingSessionAnswer[]> {
  const answers = await loadAll();
  return answers.filter((answer) => !answer.synced);
}

/** Mark a pending session answer as synced after a confirmed cloud write. */
async function markSynced(id: string): Promise<void> {
  const answers = await loadAll();
  await saveAll(
    answers.map((answer) => (answer.id === id ? { ...answer, synced: true } : answer)),
  );
}

/** Remove all synced answers to keep the offline store compact. */
async function clearSynced(): Promise<void> {
  const answers = await loadAll();
  await saveAll(answers.filter((answer) => !answer.synced));
}

export const sessionAnswerStore = {
  save,
  loadPending,
  markSynced,
  clearSynced,
} as const;

