import { useState, useEffect } from 'react';
import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { FTUE_STORAGE_KEYS } from '../ftue.constants';
import { type FTUEState } from '../ftueFlow.types';

const STORAGE_KEY = FTUE_STORAGE_KEYS.state;

/**
 * Custom hook for managing FTUE draft state persistence.
 * Handles hydration from IndexedDB (preferred) with localStorage fallback.
 * Persists state changes automatically.
 */
export function useFtueDraft(initialState: FTUEState) {
  const [draftHydrated, setDraftHydrated] = useState(false);
  const [state, setState] = useState<FTUEState>(initialState);

  // Load draft once on mount (IndexedDB first, localStorage fallback)
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const idbDraft = await ftueDraftStore.load<FTUEState>();
        if (cancelled) return;

        if (idbDraft && typeof idbDraft === 'object') {
          const step = (idbDraft as FTUEState).currentStep;
          // Reset to initial for early steps (splash, role, language)
          if (step === 'splash' || step === 'role' || step === 'language') {
            setState(initialState);
          } else {
            setState(idbDraft);
          }
          setDraftHydrated(true);
          return;
        }
      } catch {
        // ignore and fallback to localStorage
      }

      // Fallback: try localStorage draft for older browsers/previous versions
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (cancelled) return;

        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.currentStep === 'splash' || parsed?.currentStep === 'role' || parsed?.currentStep === 'language') {
            setState(initialState);
          } else {
            setState(parsed);
          }
        } else {
          setState(initialState);
        }
      } catch {
        setState(initialState);
      } finally {
        if (!cancelled) setDraftHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialState]);

  // Persist state changes (IndexedDB + localStorage fallback)
  useEffect(() => {
    if (!draftHydrated) return;

    // IndexedDB is async and best-effort
    void ftueDraftStore.save(state);

    // Fallback for environments where IndexedDB is blocked/unavailable
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, draftHydrated]);

  return {
    state,
    setState,
    draftHydrated,
  };
}

