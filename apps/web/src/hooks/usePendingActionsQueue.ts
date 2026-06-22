/**
 * Hook: usePendingActionsQueue — manage the offline action queue.
 *
 * Exposes reactive pending count, enqueue/flush/clear operations,
 * and the raw queue for inspection.
 */

import { useState, useEffect, useCallback } from 'react';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { IPendingActionsQueue, PendingAction, PendingActionType } from '@pequemente/shared/ports/IPendingActionsQueue';
import type { ISyncEngine } from '@pequemente/shared/ports/ISyncEngine';

/** Generate a UUID v4. */
function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface UsePendingActionsQueueResult {
  /** Number of pending actions. */
  pendingCount: number;
  /** All queued actions (FIFO order). */
  actions: PendingAction[];
  /** Add a new action to the queue. */
  enqueue: (type: PendingActionType, payload: Record<string, unknown>) => Promise<void>;
  /** Trigger immediate sync of all pending actions. */
  flush: () => Promise<void>;
  /** Clear all pending actions. */
  clear: () => Promise<void>;
  /** Migrate all actions from old UID to new UID (demo→real). */
  migrateUid: (oldUid: string, newUid: string) => Promise<number>;
}

export function usePendingActionsQueue(): UsePendingActionsQueueResult {
  const queue = useService<IPendingActionsQueue>(TOKENS.PendingActionsQueue);
  const syncEngine = useService<ISyncEngine>(TOKENS.SyncEngine);

  const [pendingCount, setPendingCount] = useState(0);
  const [actions, setActions] = useState<PendingAction[]>([]);

  const refreshState = useCallback(async () => {
    try {
      const [count, all] = await Promise.all([queue.count(), queue.getAll()]);
      setPendingCount(count);
      setActions(all);
    } catch {
      // Silently fail
    }
  }, [queue]);

  // Hydrate on mount
  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  // Refresh when sync engine state changes
  useEffect(() => {
    const unsub = syncEngine.onStateChange(() => {
      void refreshState();
    });
    return unsub;
  }, [syncEngine, refreshState]);

  const enqueue = useCallback(
    async (type: PendingActionType, payload: Record<string, unknown>) => {
      const action: PendingAction = {
        id: uuid(),
        type,
        payload,
        createdAt: Date.now(),
        retryCount: 0,
      };
      await queue.enqueue(action);
      await refreshState();
    },
    [queue, refreshState],
  );

  const flush = useCallback(async () => {
    await syncEngine.syncNow();
    await refreshState();
  }, [syncEngine, refreshState]);

  const clear = useCallback(async () => {
    await queue.clear();
    await refreshState();
  }, [queue, refreshState]);

  const migrateUid = useCallback(
    async (oldUid: string, newUid: string) => {
      const count = await queue.migrateUid(oldUid, newUid);
      await refreshState();
      return count;
    },
    [queue, refreshState],
  );

  return {
    pendingCount,
    actions,
    enqueue,
    flush,
    clear,
    migrateUid,
  };
}

