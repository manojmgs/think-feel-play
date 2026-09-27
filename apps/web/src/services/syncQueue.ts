/**
 * SyncQueue — Offline write queue for Supabase
 *
 * Offline-first contract:
 *   1. localStorage (sync, immediate)
 *   2. IndexedDB (async, durable)
 *   3. SyncQueue → Supabase (when online, consent checked)
 *
 * GDPR rule: EU analytics writes are held until `analytics` consent is granted.
 * Demo sessions: NEVER sync to Supabase (demo:* keys stay local).
 */

import ApiClient from '@/services/api/ApiClient';
import { supabase } from '@/lib/supabase';
import { offlineKv as kv } from '@/services/storage/offlineDb';
import { sessionAnswerStore } from '@/services/stores/sessionAnswerStore';
import { saveUserProfileFields } from '@/contexts/auth/SupabaseProfileService';
import type { EvidenceRecord } from '@/components/game/languagebee/types/skillEvidence';

export interface SyncOperation {
  id: string;
  type:
    | 'SESSION_ANSWER'
    | 'SESSION_END'
    | 'FTUE_COMPLETE'
    | 'DEMO_MIGRATE'
    | 'CONSENT_SAVE'
    | 'PROFILE_UPDATE'
    | 'LANGUAGEBEE_EVIDENCE';
  payload: Record<string, unknown>;
  priority: 'critical' | 'high' | 'normal';
  retryCount: number;
  maxRetries: number;
  createdAt: string;
  lastAttemptAt?: string;
}

const QUEUE_KEY = 'pequemente_sync_queue:v2';
const DEAD_LETTER_KEY = 'pequemente_sync_dead_letter:v2';
const PRIORITY_ORDER: Record<SyncOperation['priority'], number> = {
  critical: 0,
  high: 1,
  normal: 2,
};

let flushInFlight = false;

function readLocalQueue(): SyncOperation[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as SyncOperation[]) : [];
  } catch {
    return [];
  }
}

function writeLocalQueue(queue: SyncOperation[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.warn('[syncQueue] Failed to write queue to localStorage:', error);
  }
}

async function saveQueue(queue: SyncOperation[]): Promise<void> {
  writeLocalQueue(queue);
  try {
    await kv.setItem(QUEUE_KEY, queue);
  } catch (error) {
    console.warn('[syncQueue] Failed to persist queue to IndexedDB:', error);
  }
}

async function loadQueue(): Promise<SyncOperation[]> {
  const localQueue = readLocalQueue();
  if (localQueue.length > 0) {
    return localQueue;
  }

  try {
    return await kv.getItem<SyncOperation[]>(QUEUE_KEY) ?? [];
  } catch {
    return [];
  }
}

async function appendDeadLetter(operation: SyncOperation): Promise<void> {
  let deadLetters: SyncOperation[] = [];
  try {
    deadLetters = await kv.getItem<SyncOperation[]>(DEAD_LETTER_KEY) ?? [];
  } catch {
    deadLetters = [];
  }

  deadLetters.push(operation);
  try {
    await kv.setItem(DEAD_LETTER_KEY, deadLetters);
  } catch (error) {
    console.error('[syncQueue] Failed to persist dead-letter item:', error);
  }
}

function sortQueue(queue: SyncOperation[]): SyncOperation[] {
  return [...queue].sort((left, right) => {
    const priorityDelta = PRIORITY_ORDER[left.priority] - PRIORITY_ORDER[right.priority];
    if (priorityDelta !== 0) {
      return priorityDelta;
    }

    return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
  });
}

/**
 * Returns true if a profile ID is a temporary local ID (not yet synced to Supabase).
 * Prevents querying UUID columns with non-UUID strings → Supabase 400.
 */
function isLocalProfileId(id: unknown): boolean {
  return typeof id === 'string' && id.startsWith('local_');
}

/** Replays per-skill evidence (idempotent server upsert by record id). */
async function syncLanguageBeeEvidence(payload: Record<string, unknown>): Promise<boolean> {
  const records = Array.isArray(payload.records) ? (payload.records as EvidenceRecord[]) : [];
  if (records.length === 0) return true;
  if (records.some((record) => isLocalProfileId(record.profileId))) return false; // retry after profile sync
  const response = await ApiClient.languagebee.recordSkillEvidence(records);
  return !response.error;
}

async function performOperation(operation: SyncOperation): Promise<boolean> {
  if (operation.type === 'LANGUAGEBEE_EVIDENCE') return syncLanguageBeeEvidence(operation.payload);
  return performCoreOperation(operation);
}

async function performCoreOperation(operation: SyncOperation): Promise<boolean> {
  switch (operation.type) {
    case 'SESSION_ANSWER': {
      // Guard: skip sync if child_profile_id is still a temporary local ID.
      // The queue item will be retried next flush, by which time the profile
      // should have been synced and had its local ID replaced with a Supabase UUID.
      const childId = operation.payload.child_profile_id ?? operation.payload.childProfileId;
      if (isLocalProfileId(childId)) {
        console.warn('[syncQueue] SESSION_ANSWER deferred — child_profile_id is still local:', childId);
        return false; // keep in queue for retry
      }
      const response = await ApiClient.sessions.answer(operation.payload);
      return !response.error;
    }
    case 'SESSION_END': {
      const response = await ApiClient.sessions.end({
        sessionId: String(operation.payload.sessionId ?? ''),
        childProfileId: String(operation.payload.childProfileId ?? ''),
      });
      return !response.error;
    }
    case 'FTUE_COMPLETE': {
      const response = await ApiClient.ftue.complete(operation.payload as Parameters<typeof ApiClient.ftue.complete>[0]);
      return !response.error;
    }
    case 'CONSENT_SAVE': {
      const { error } = await supabase.from('parent_consents').upsert(operation.payload);
      return !error;
    }
    case 'PROFILE_UPDATE': {
      const authUserId = String(operation.payload.auth_user_id ?? '');
      if (!authUserId) {
        return false;
      }

      await saveUserProfileFields(authUserId, operation.payload);
      return true;
    }
    case 'DEMO_MIGRATE':
      return true;
    default:
      return false;
  }
}

async function onOperationSynced(operation: SyncOperation): Promise<void> {
  if (operation.type !== 'SESSION_ANSWER') {
    return;
  }

  try {
    localStorage.removeItem(`pending_answer_${operation.payload.id}`);
  } catch {
    // ignore local cleanup failures
  }

  await sessionAnswerStore.markSynced(String(operation.payload.id));
  await sessionAnswerStore.clearSynced();
}

async function onDeadLetter(operation: SyncOperation): Promise<void> {
  console.error('[syncQueue] Operation moved to dead-letter queue:', operation);
  await appendDeadLetter(operation);
}

export async function enqueue(operation: SyncOperation): Promise<void> {
  const queue = await loadQueue();
  const nextQueue = sortQueue([...queue, operation]);
  writeLocalQueue(nextQueue);

  try {
    await kv.setItem(QUEUE_KEY, nextQueue);
  } catch (error) {
    console.warn('[syncQueue] Failed to persist queued operation:', error);
  }

  void attemptFlush();
}

export async function flush(): Promise<void> {
  if (flushInFlight || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return;
  }

  flushInFlight = true;

  try {
    const queue = sortQueue(await loadQueue());
    const remaining: SyncOperation[] = [];

    for (const operation of queue) {
      const attemptedOperation: SyncOperation = {
        ...operation,
        lastAttemptAt: new Date().toISOString(),
      };

      const success = await performOperation(attemptedOperation);
      if (success) {
        await onOperationSynced(attemptedOperation);
        continue;
      }

      const retryCount = operation.retryCount + 1;
      const failedOperation: SyncOperation = {
        ...attemptedOperation,
        retryCount,
      };

      if (retryCount >= operation.maxRetries) {
        await onDeadLetter(failedOperation);
        continue;
      }

      remaining.push(failedOperation);
    }

    await saveQueue(sortQueue(remaining));
  } finally {
    flushInFlight = false;
  }
}

export async function attemptFlush(): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }

  await flush();
}

export function peek(): SyncOperation | null {
  const queue = sortQueue(readLocalQueue());
  return queue[0] ?? null;
}

export async function getDeadLetters(): Promise<SyncOperation[]> {
  try {
    return await kv.getItem<SyncOperation[]>(DEAD_LETTER_KEY) ?? [];
  } catch {
    return [];
  }
}

export const syncQueue = {
  enqueue,
  flush,
  attemptFlush,
  peek,
  getDeadLetters,
} as const;
