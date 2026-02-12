import { useEffect, useState } from 'react';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

const COMPLETED_KEY = 'pequemente_ftue_completed';

export function useFtueCompletion() {
  const [hydrated, setHydrated] = useState(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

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
        setHydrated(true);
        return;
      }

      // IndexedDB fallback (best-effort)
      try {
        const marker = await ftueCompletionStore.load();
        if (cancelled) return;
        setIsCompleted(!!marker?.completed);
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

  return { hydrated, isCompleted } as const;
}

