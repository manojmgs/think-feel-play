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
import type { FTUEStep } from '@/components/ftue/ftueFlow.types';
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
  const [effectiveStep, setEffectiveStep] = useState<FTUEStep | null>(null);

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
            console.warn('[useFtueCompletion] FTUE status failed; using authenticated runtime fallback', {
              status: response.status,
              error: response.error,
              fallbackCompleted: fallback.completed,
              fallbackProfileCount: fallback.profileCount,
              fallbackRole: fallback.role,
            });
            setIsCompleted(fallback.completed);
            setRole(fallback.role);
            setEffectiveStep(null);
            return;
          }

          const dbCompleted = response.data?.completed === true;
          console.info('[useFtueCompletion] FTUE status resolved', {
            completed: dbCompleted,
            effectiveStep: response.data?.effectiveStep ?? null,
            role: response.data?.role ?? null,
            profileCount: response.data?.profileCount ?? null,
            firstChildDeferred: response.data?.firstChildDeferred ?? null,
            userExists: response.data?.userExists ?? null,
          });
          setIsCompleted(dbCompleted);
          setRole(isFtueRole(response.data?.role) ? response.data.role : null);
          setEffectiveStep(response.data?.effectiveStep ?? null);
        } catch (error) {
          if (!cancelled) {
            const fallback = await readAuthenticatedRuntimeFallback();
            if (cancelled) return;
            console.warn('[useFtueCompletion] FTUE status threw; using authenticated runtime fallback', {
              error,
              fallbackCompleted: fallback.completed,
              fallbackProfileCount: fallback.profileCount,
              fallbackRole: fallback.role,
            });
            setIsCompleted(fallback.completed);
            setRole(fallback.role);
            setEffectiveStep(null);
          }
        } finally {
          if (!cancelled) setHydrated(true);
        }
        return;
      }

      const localCompleted = readFtueCompletedFlag();
      console.info('[useFtueCompletion] Local unauthenticated FTUE completion resolved', {
        completed: localCompleted,
      });
      setIsCompleted(localCompleted);
      if (!localCompleted) {
        setRole(null);
        setEffectiveStep(null);
        setHydrated(true);
        return;
      }

      try {
        const marker = await ftueCompletionStore.load();
        if (cancelled) return;
        setRole(isFtueRole(marker?.role) ? marker.role : null);
        setEffectiveStep('complete');
      } catch {
        if (!cancelled) {
          setRole(null);
          setEffectiveStep(null);
        }
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return { hydrated, isCompleted, role, effectiveStep } as const;
}

