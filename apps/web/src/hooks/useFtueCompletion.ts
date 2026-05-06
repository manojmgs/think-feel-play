import { useEffect, useState } from 'react';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

const COMPLETED_KEY = 'pequemente_ftue_completed';

function isFtueRole(value: unknown): value is 'kid' | 'parent' | 'teacher' {
  return value === 'kid' || value === 'parent' || value === 'teacher';
}

export function useFtueCompletion() {
  const [hydrated, setHydrated] = useState(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [role, setRole] = useState<'kid' | 'parent' | 'teacher' | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fromLocalStorage = (): boolean => {
      try {
        return localStorage.getItem(COMPLETED_KEY) === 'true';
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

