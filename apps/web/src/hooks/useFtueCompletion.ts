import { useEffect, useState } from 'react';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import {
  FTUE_STORAGE_KEYS,
  isFtueRole,
  type FtueRoleValue,
} from '@/components/ftue/ftue.constants';

const COMPLETED_KEY = FTUE_STORAGE_KEYS.completed;

function readFtueCompletedFlag(): boolean {
  try {
    return browserStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function useFtueCompletion() {
  const completed = readFtueCompletedFlag();
  const [hydrated, setHydrated] = useState<boolean>(!completed);
  const [isCompleted] = useState<boolean>(completed);
  const [role, setRole] = useState<FtueRoleValue | null>(null);

  useEffect(() => {
    if (!isCompleted) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const marker = await ftueCompletionStore.load();
        if (cancelled) return;
        setRole(isFtueRole(marker?.role) ? marker.role : null);
      } catch {
        if (!cancelled) setRole(null);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isCompleted]);

  return { hydrated, isCompleted, role } as const;
}

