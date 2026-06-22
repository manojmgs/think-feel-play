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
import { FTUECloudSync, type FTUEState, type FTUERole } from '@/services/ftue/FTUECloudSync';

interface UseFTUECloudSyncReturn {
  state: FTUEState | null;
  setState: (state: FTUEState | ((prev: FTUEState | null) => FTUEState)) => void;
  updateField: (key: keyof FTUEState, value: FTUEState[keyof FTUEState]) => void;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

const DEBOUNCE_DELAY_MS = 1000; // Wait 1s after last change before saving

export function useFTUECloudSync(role: FTUERole): UseFTUECloudSyncReturn {
  const { isAuthenticated, session } = useAuth();

  const [state, setStateInternal] = useState<FTUEState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  /**
   * Tracks which auth context the state was last loaded under.
   * 'none' = not yet loaded, 'anonymous' = loaded without auth token,
   * 'authenticated' = loaded with a valid auth token.
   */
  const loadedContextRef = useRef<'none' | 'anonymous' | 'authenticated'>('none');
  const isLoadingRef = useRef(false);

  /**
   * Load (or reload) FTUE state.
   *
   * Reloads when the auth context upgrades from anonymous → authenticated
   * (e.g. session restore on page load) so we pick up any cloud-persisted
   * draft for the signed-in user.
   *
   * Does NOT reload if we already have in-memory state and the context
   * is already 'authenticated', to avoid clobbering an in-progress FTUE
   * for a brand-new account created mid-flow.
   */
  useEffect(() => {
    const targetContext: 'anonymous' | 'authenticated' = isAuthenticated ? 'authenticated' : 'anonymous';

    // Already loaded in this auth context — skip.
    if (loadedContextRef.current === targetContext) return;

    // Wait for the access token to be available before doing an authenticated load.
    // This prevents a race where isAuthenticated becomes true before the session is fully hydrated.
    if (isAuthenticated && !session?.access_token) return;

    // Prevent concurrent loads.
    if (isLoadingRef.current) return;

    isLoadingRef.current = true;

    const loadState = async () => {
      try {
        setIsLoading(true);
        const accessToken = session?.access_token;
        const loaded = await FTUECloudSync.loadFTUEState(role, isAuthenticated, accessToken);
        loadedContextRef.current = targetContext;
        // Only overwrite if what we got from cloud is richer than what we have (or we have nothing).
        // This guards against clobbering an in-progress new-user FTUE with a null cloud response.
        setStateInternal(prev => (loaded !== null || prev === null) ? loaded : prev);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error loading FTUE state';
        console.warn(`[useFTUECloudSync] Error loading state:`, message);
        setError(message);
        // Do NOT reset existing state on a reload failure.
        if (loadedContextRef.current === 'none') {
          setStateInternal(null);
        }
      } finally {
        setIsLoading(false);
        isLoadingRef.current = false;
      }
    };

    void loadState();
  }, [role, isAuthenticated, session?.access_token]);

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
        const accessToken = session?.access_token;
        const result = await FTUECloudSync.saveFTUEState(state, role, isAuthenticated, accessToken);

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
  }, [state, role, isAuthenticated, session?.access_token]);

  // Retry sync queue when user authenticates
  useEffect(() => {
    if (!isAuthenticated) return;

    const retrySyncQueue = async () => {
      try {
        const accessToken = session?.access_token;
        await FTUECloudSync.retrySyncQueue(true, accessToken);
      } catch (err) {
        console.warn(`[useFTUECloudSync] Error retrying sync queue:`, err);
      }
    };

    retrySyncQueue();
  }, [isAuthenticated, role, session?.access_token]);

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

  // Update single field — typed via keyof FTUEState so value must match the field type
  const updateField = useCallback((key: keyof FTUEState, value: FTUEState[keyof FTUEState]) => {
    setStateInternal(prevState => {
      if (!prevState) return prevState;
      return { ...prevState, [key]: value };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    state,
    setState,
    updateField,
    isLoading,
    isSaving,
    error
  };
}

