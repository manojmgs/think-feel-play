import { useEffect, useState } from 'react';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import {
  FTUE_STORAGE_KEYS,
  isFtueRole,
  type FtueRoleValue,
} from '@/components/ftue/ftue.constants';

const COMPLETED_KEY = FTUE_STORAGE_KEYS.completed;

export function useFtueCompletion() {
  const [hydrated, setHydrated] = useState(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [role, setRole] = useState<FtueRoleValue | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fromLocalStorage = (): boolean => {
      try {
        return browserStorage.getItem(COMPLETED_KEY) === 'true';
      } catch {
        return false;
      }
    };

    (async () => {
      const local = fromLocalStorage();
      if (cancelled) return;
      if (local) {
        setIsCompleted(true);
        try {
          const marker = await ftueCompletionStore.load();
          if (cancelled) return;
          setRole(isFtueRole(marker?.role) ? marker.role : null);
        } catch {
          if (!cancelled) setRole(null);
        } finally {
          if (!cancelled) setHydrated(true);
        }
        return;
      }

      // IndexedDB fallback (best-effort)
      try {
        const marker = await ftueCompletionStore.load();
        if (cancelled) return;
        setIsCompleted(!!marker?.completed);
        setRole(isFtueRole(marker?.role) ? marker.role : null);
      } catch {
        if (!cancelled) setIsCompleted(false);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { hydrated, isCompleted, role } as const;
}

