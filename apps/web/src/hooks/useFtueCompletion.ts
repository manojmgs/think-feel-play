import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/useAuth';
import ApiClient from '@/services/api/ApiClient';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import {
  FTUE_STORAGE_KEYS,
  isFtueRole,
  type FtueRoleValue,
} from '@/components/ftue/ftue.constants';
import { readAuthenticatedRuntimeFallback } from '@/hooks/ftueRuntimeFallback';

const COMPLETED_KEY = FTUE_STORAGE_KEYS.completed;

function readFtueCompletedFlag(): boolean {
  try {
    return browserStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function useFtueCompletion() {
  const { isAuthenticated } = useAuth();
  const completed = !isAuthenticated && readFtueCompletedFlag();
  const [hydrated, setHydrated] = useState<boolean>(!isAuthenticated && !completed);
  const [isCompleted, setIsCompleted] = useState<boolean>(completed);
  const [role, setRole] = useState<FtueRoleValue | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      if (isAuthenticated) {
        setHydrated(false);
        try {
          const response = await ApiClient.ftue.getStatus();
          if (cancelled) return;

          if (response.error) {
            const fallback = await readAuthenticatedRuntimeFallback();
            if (cancelled) return;
            setIsCompleted(fallback.completed);
            setRole(fallback.role);
            return;
          }

          const dbCompleted = response.data?.completed === true;
          setIsCompleted(dbCompleted);
          setRole(isFtueRole(response.data?.role) ? response.data.role : null);
        } catch {
          if (!cancelled) {
            const fallback = await readAuthenticatedRuntimeFallback();
            if (cancelled) return;
            setIsCompleted(fallback.completed);
            setRole(fallback.role);
          }
        } finally {
          if (!cancelled) setHydrated(true);
        }
        return;
      }

      const localCompleted = readFtueCompletedFlag();
      setIsCompleted(localCompleted);
      if (!localCompleted) {
        setRole(null);
        setHydrated(true);
        return;
      }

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
  }, [isAuthenticated]);

  return { hydrated, isCompleted, role } as const;
}

