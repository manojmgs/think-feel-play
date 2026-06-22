/**
 * Hook: useOfflineProfileStore — CRUD for offline profiles in IndexedDB.
 *
 * Provides reactive state: profiles list, current profile, and mutation
 * functions that write to IndexedDB immediately (never blocks on network).
 *
 * Also enqueues corresponding PendingActions for background sync.
 */

import { useState, useEffect, useCallback } from 'react';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';

/** Generate a UUID v4 for clientActionId / pending action IDs. */
function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface UseOfflineProfileStoreResult {
  /** All offline profiles. */
  profiles: OfflineProfile[];
  /** Whether the initial hydration from IndexedDB is complete. */
  hydrated: boolean;
  /** Create or update a profile and enqueue a sync action. */
  saveProfile: (profile: OfflineProfile) => Promise<void>;
  /** Update only specific fields of an existing profile. */
  updateProfile: (uid: string, updates: Partial<OfflineProfile>) => Promise<void>;
  /** Set parent email for a profile. */
  setParentEmail: (uid: string, email: string) => Promise<void>;
  /** Mark FTUE as completed for a profile. */
  completeFtue: (uid: string) => Promise<void>;
  /** Delete a profile. */
  deleteProfile: (uid: string) => Promise<void>;
  /** Get a profile by uid. */
  getProfile: (uid: string) => Promise<OfflineProfile | null>;
  /** Enqueue a raw pending action. */
  enqueueAction: (type: PendingAction['type'], payload: Record<string, unknown>) => Promise<void>;
}

export function useOfflineProfileStore(): UseOfflineProfileStoreResult {
  const store = useService<IOfflineProfileStore>(TOKENS.OfflineProfileStore);
  const queue = useService<IPendingActionsQueue>(TOKENS.PendingActionsQueue);

  const [profiles, setProfiles] = useState<OfflineProfile[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const all = await store.getAll();
        if (!cancelled) {
          setProfiles(all);
          setHydrated(true);
        }
      } catch {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [store]);

  const refreshProfiles = useCallback(async () => {
    try {
      const all = await store.getAll();
      setProfiles(all);
    } catch {
      // Silently fail
    }
  }, [store]);

  const enqueueAction = useCallback(
    async (type: PendingAction['type'], payload: Record<string, unknown>) => {
      const action: PendingAction = {
        id: uuid(),
        type,
        payload,
        createdAt: Date.now(),
        retryCount: 0,
      };
      await queue.enqueue(action);
    },
    [queue],
  );

  const saveProfile = useCallback(
    async (profile: OfflineProfile) => {
      const now = Date.now();
      const toSave: OfflineProfile = {
        ...profile,
        updatedAt: now,
        createdAt: profile.createdAt || now,
      };
      await store.upsert(toSave);
      await refreshProfiles();
      // Enqueue CREATE_PROFILE action for sync
      await enqueueAction('CREATE_PROFILE', {
        uid: profile.uid,
        profile: profile.profile,
        parentEmail: profile.parentEmail,
        consent: profile.consent,
        ftueCompleted: profile.ftueCompleted,
        createdAt: toSave.createdAt,
      });
    },
    [store, refreshProfiles, enqueueAction],
  );

  const updateProfile = useCallback(
    async (uid: string, updates: Partial<OfflineProfile>) => {
      const existing = await store.getById(uid);
      if (!existing) return;
      const updated: OfflineProfile = {
        ...existing,
        ...updates,
        uid, // preserve uid
        updatedAt: Date.now(),
      };
      await store.upsert(updated);
      await refreshProfiles();
      await enqueueAction('UPDATE_PROFILE', { uid, updates });
    },
    [store, refreshProfiles, enqueueAction],
  );

  const setParentEmail = useCallback(
    async (uid: string, email: string) => {
      const existing = await store.getById(uid);
      if (!existing) return;
      const updated: OfflineProfile = {
        ...existing,
        parentEmail: email,
        updatedAt: Date.now(),
      };
      await store.upsert(updated);
      await refreshProfiles();
      await enqueueAction('SET_PARENT_EMAIL', { uid, parentEmail: email });
    },
    [store, refreshProfiles, enqueueAction],
  );

  const completeFtue = useCallback(
    async (uid: string) => {
      const existing = await store.getById(uid);
      if (!existing) return;
      const updated: OfflineProfile = {
        ...existing,
        ftueCompleted: true,
        updatedAt: Date.now(),
      };
      await store.upsert(updated);
      await refreshProfiles();
      await enqueueAction('FTUE_COMPLETE', { uid, completedAt: Date.now() });
    },
    [store, refreshProfiles, enqueueAction],
  );

  const deleteProfile = useCallback(
    async (uid: string) => {
      await store.delete(uid);
      await refreshProfiles();
    },
    [store, refreshProfiles],
  );

  const getProfile = useCallback(
    async (uid: string) => {
      return store.getById(uid);
    },
    [store],
  );

  return {
    profiles,
    hydrated,
    saveProfile,
    updateProfile,
    setParentEmail,
    completeFtue,
    deleteProfile,
    getProfile,
    enqueueAction,
  };
}

