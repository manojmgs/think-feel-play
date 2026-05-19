/**
 * useFTUECloudSync - Cloud-first FTUE state management
 *
 * Unified hook for all personas (parent, kid, teacher)
 * Replaces: useFtueDraft (old localStorage-only approach)
 *
 * Features:
 * - Automatic save to DB on state change (debounced)
 * - Automatic retry queue on auth
 * - Online-first (DB), offline-safe (localStorage fallback)
 * - Works for all personas: parent, kid, teacher
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { FTUECloudSync, FTUEState, FTUERole } from '@/services/ftue/FTUECloudSync';

interface UseFTUECloudSyncReturn {
  state: FTUEState | null;
  setState: (state: FTUEState | ((prev: FTUEState | null) => FTUEState)) => void;
  updateField: (key: keyof FTUEState, value: any) => void;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

const DEBOUNCE_DELAY_MS = 1000; // Wait 1s after last change before saving

export function useFTUECloudSync(role: FTUERole): UseFTUECloudSyncReturn {
  const { isAuthenticated, user } = useAuth();

  const [state, setStateInternal] = useState<FTUEState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hasLoadedRef = useRef(false);

  // Load FTUE state on mount (once per role)
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;

    const loadState = async () => {
      try {
        setIsLoading(true);
        console.log(`[useFTUECloudSync] Loading ${role} FTUE state. Auth:`, isAuthenticated);

        const loaded = await FTUECloudSync.loadFTUEState(role, isAuthenticated);
        setStateInternal(loaded);
        setError(null);

        console.log(`[useFTUECloudSync] Loaded ${role} FTUE state:`, loaded ? 'exists' : 'none');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error loading FTUE state';
        console.warn(`[useFTUECloudSync] Error loading state:`, message);
        setError(message);
        setStateInternal(null); // Start fresh, no partial data
      } finally {
        setIsLoading(false);
      }
    };

    loadState();
  }, [role, isAuthenticated]);

  // Auto-save FTUE state when it changes (debounced)
  useEffect(() => {
    if (!state) return;

    // Clear previous timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        setIsSaving(true);
        console.log(`[useFTUECloudSync] Auto-saving ${role} FTUE state. Auth:`, isAuthenticated);

        const result = await FTUECloudSync.saveFTUEState(state, role, isAuthenticated);

        if (result.success) {
          console.log(`[useFTUECloudSync] Saved ${role} FTUE state (source: ${result.source})`);
          setError(null);
        } else if (result.queued) {
          console.log(`[useFTUECloudSync] ${role} FTUE save queued (will retry on auth)`);
          setError(null); // Queued is normal for offline
        } else {
          console.warn(`[useFTUECloudSync] ${role} FTUE save failed, retrying later`);
          setError('Save pending - will retry when online');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error saving FTUE state';
        console.error(`[useFTUECloudSync] Error saving state:`, message);
        setError(message);
      } finally {
        setIsSaving(false);
      }
    }, DEBOUNCE_DELAY_MS);

    // Cleanup on unmount
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [state, role, isAuthenticated]);

  // Retry sync queue when user authenticates
  useEffect(() => {
    if (!isAuthenticated) return;

    const retrySyncQueue = async () => {
      try {
        console.log(`[useFTUECloudSync] User authenticated, retrying ${role} sync queue`);
        await FTUECloudSync.retrySyncQueue(true);
        console.log(`[useFTUECloudSync] Sync queue retry completed for ${role}`);
      } catch (err) {
        console.warn(`[useFTUECloudSync] Error retrying sync queue:`, err);
      }
    };

    retrySyncQueue();
  }, [isAuthenticated, role]);

  // Public state setter
  const setState = useCallback((newState: FTUEState | ((prev: FTUEState | null) => FTUEState)) => {
    setStateInternal(oldState => {
      const nextState = typeof newState === 'function' ? newState(oldState) : newState;
      console.log(`[useFTUECloudSync] State updated for ${role}:`, {
        hasData: !!nextState,
        keysChanged: nextState && oldState ? Object.keys(nextState).length : 0
      });
      return nextState;
    });
  }, [role]);

  // Update single field
  const updateField = useCallback((key: keyof FTUEState, value: any) => {
    setStateInternal(prevState => {
      if (!prevState) return prevState;
      console.log(`[useFTUECloudSync] Field updated for ${role}:`, key, '=', value);
      return { ...prevState, [key]: value };
    });
  }, [role]);

  return {
    state,
    setState,
    updateField,
    isLoading,
    isSaving,
    error
  };
}

