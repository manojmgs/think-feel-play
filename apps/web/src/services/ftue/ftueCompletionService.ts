import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import {
  FTUE_STORAGE_KEYS,
  isFtueRole,
  type FtueRoleValue,
} from '@/components/ftue/ftue.constants';
import {
  ftueCompletionStore,
  type FtueCompletionMarker,
} from '@/services/storage/ftueCompletionStore';

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Input for persisting canonical FTUE completion. */
export interface MarkFtueCompletedInput {
  /** Persona that completed FTUE. Invalid values are normalized to null. */
  readonly role?: string | null;
  /** Timestamp to persist. Defaults to now. */
  readonly completedAtIso?: string;
  /** Clear resumable FTUE draft keys after completion. Defaults to true. */
  readonly clearDraft?: boolean;
  /** Injectable storage port for tests. */
  readonly storage?: StorageLike;
}

/**
 * Persist the canonical FTUE completion flag for kid, parent, or teacher.
 *
 * This is the single source of truth for local FTUE completion writes:
 * - localStorage flag for fast boot and route guards
 * - IndexedDB metadata for returning-role replay after completion
 * - FTUE draft cleanup to prevent stale re-entry
 */
export async function markFtueCompleted(
  input: MarkFtueCompletedInput,
): Promise<FtueCompletionMarker> {
  const storage = input.storage ?? browserStorage;
  const completedAtIso = input.completedAtIso ?? new Date().toISOString();
  const marker: FtueCompletionMarker = {
    completedAtIso,
    role: normalizeFtueRole(input.role),
  };

  writeCompletionMarker(storage, marker, input.clearDraft !== false);
  await ftueCompletionStore.set(marker);
  return marker;
}

function writeCompletionMarker(
  storage: StorageLike,
  marker: FtueCompletionMarker,
  clearDraft: boolean,
): void {
  try {
    storage.setItem(FTUE_STORAGE_KEYS.completed, 'true');
    if (clearDraft) {
      storage.removeItem(FTUE_STORAGE_KEYS.state);
      storage.removeItem(FTUE_STORAGE_KEYS.ftueProfileCreated);
    }
  } catch {
    // Storage can be blocked by browser privacy settings. IndexedDB write still runs.
  }

  void marker;
}

function normalizeFtueRole(role: string | null | undefined): FtueRoleValue | null {
  return isFtueRole(role) ? role : null;
}

