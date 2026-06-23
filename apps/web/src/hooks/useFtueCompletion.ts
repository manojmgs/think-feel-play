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

/**
 * Cloud reachability for the authenticated FTUE status check.
 * - 'ok'    : we have a definitive answer (cloud, or offline post-FTUE runtime).
 * - 'error' : FTUE is cloud-first and the cloud is unreachable (e.g. 503).
 *             The caller must say "try again later" — never guess completion.
 */
export type FtueCompletionStatus = 'ok' | 'error';

type CloudErrorSetters = {
  setIsCompleted: (value: boolean) => void;
  setRole: (value: FtueRoleValue | null) => void;
  setEffectiveStep: (value: FTUEStep | null) => void;
  setStatus: (value: FtueCompletionStatus) => void;
};

function readFtueCompletedFlag(): boolean {
  try {
    return browserStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Cloud-first error handling for authenticated FTUE status.
 *
 * The only local answer we trust is an offline post-FTUE runtime: browser is
 * offline AND a completed marker AND a trusted mirrored child profile exist.
 * In every other case the cloud is simply unreachable, so we surface
 * `status: 'error'` ("try again later") rather than guessing completion.
 */
async function applyAuthenticatedCloudError(
  cancelled: boolean,
  responseStatus: number,
  error: string,
  setters: CloudErrorSetters,
): Promise<void> {
  const fallback = await readAuthenticatedRuntimeFallback();
  if (cancelled) return;

  if (fallback.completed) {
    setters.setIsCompleted(true);
    setters.setRole(fallback.role);
    setters.setEffectiveStep('complete');
    setters.setStatus('ok');
    return;
  }

  console.warn('[useFtueCompletion] FTUE status unreachable; cloud-first try-again-later', {
    status: responseStatus,
    error,
  });
  setters.setIsCompleted(false);
  setters.setRole(null);
  setters.setEffectiveStep(null);
  setters.setStatus('error');
}

export function useFtueCompletion() {
  const { isAuthenticated } = useAuth();
  const completed = !isAuthenticated && readFtueCompletedFlag();
  const [hydrated, setHydrated] = useState<boolean>(!isAuthenticated && !completed);
  const [isCompleted, setIsCompleted] = useState<boolean>(completed);
  const [role, setRole] = useState<FtueRoleValue | null>(null);
  const [effectiveStep, setEffectiveStep] = useState<FTUEStep | null>(null);
  const [status, setStatus] = useState<FtueCompletionStatus>('ok');

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      if (isAuthenticated) {
        setHydrated(false);
        try {
          const response = await ApiClient.ftue.getStatus();
          if (cancelled) return;

          if (response.error) {
            await applyAuthenticatedCloudError(cancelled, response.status, response.error, {
              setIsCompleted, setRole, setEffectiveStep, setStatus,
            });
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
          setStatus('ok');
        } catch (error) {
          if (!cancelled) {
            await applyAuthenticatedCloudError(cancelled, 0, String(error), {
              setIsCompleted, setRole, setEffectiveStep, setStatus,
            });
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
      setStatus('ok');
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

  return { hydrated, isCompleted, role, effectiveStep, status } as const;
}

