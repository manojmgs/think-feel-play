/**
 * useProfileCRUD — Create, update, delete, and select profiles.
 *
 * Extracts all mutation logic from the old monolithic hook.
 * Handles permission checks, local-first writes, and background server sync.
 *
 * @module profile/useProfileCRUD
 */

import { useCallback } from 'react';
import { ApiClient } from '@/services/api/ApiClient';
import { playerRepository } from '@/services/storage/playerRepository';
import { isParentPinSet } from '@/services/parent/parentPinService';
import { getParentPinStatusFromServer } from '@/services/parent/parentPinApi';
import { toast } from '@/hooks/use-toast';
import { AuthRole, AuthSubscriptionStatus } from '@/contexts/AuthCore';
import { FTUE_STORAGE_KEYS, FtueRole } from '@/components/ftue/ftue.constants';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { useAuth } from '@/contexts/useAuth';
import type { PlayerProfile } from './types';
import { toPlayerProfile, getDeviceId } from './utils';
import type { ProfileIdentityActions } from './useProfileIdentity';
import { getMaxChildrenForSubscription } from '@/services/billing/childLimitService';
import { migrateDeferredAnswers } from '@/services/sessionAnswerService';

/** Max profiles per device/parent (hard limit) */
const MAX_PROFILES = 10;
type ChildCreateSource = 'ftue' | 'parent-dashboard';

export interface UseProfileCRUDOptions {
  identity: ProfileIdentityActions;
  profiles: PlayerProfile[];
  setProfiles: (p: PlayerProfile[]) => void;
  setCurrentProfile: React.Dispatch<React.SetStateAction<PlayerProfile | null>>;
}

/**
 * [NEW] Multi-layer permission check for child profile creation.
 * Handles race conditions where parent role may not be fully synced yet.
 * Returns true if user can create children, with comprehensive fallback chain.
 *
 * Fallback layers (in order):
 * 1. Direct role check (fast path)
 * 2. Parent PIN set locally (FTUE flow)
 * 3. Has existing profiles (implies parent role)
 * 4. Demo parent session
 *
 * @param user User profile object
 * @returns true if user can create child profiles
 */
type ProfileCreationUser = {
  id?: string;
  role?: string;
  subscriptionStatus?: string;
};

interface ProfileCreateInput {
  name: string;
  avatar: string;
  age: number;
  dob?: string;
  source: ChildCreateSource;
}

async function hasCloudParentPin(): Promise<boolean> {
  try {
    const response = await getParentPinStatusFromServer();
    return response.data?.isPinSet === true;
  } catch {
    return false;
  }
}

async function canCreateChildProfileSafe(user: ProfileCreationUser | null): Promise<boolean> {
  if (!user) return false;

  if (user.role === AuthRole.Teacher || user.role === AuthRole.TeacherAdmin) {
    return true;
  }

  if (user.role === AuthRole.Parent || user.role === AuthRole.ParentAdmin) {
    return user.id ? hasCloudParentPin() : isFtueParentWithLocalPin();
  }

  return isDemoParentSession();
}

function isFtueParentWithLocalPin(): boolean {
  if (isParentPinSet()) {
    return readStoredRole(FTUE_STORAGE_KEYS.state) === FtueRole.Parent;
  }
  return false;
}

function isDemoParentSession(): boolean {
  try {
    const raw = browserStorage.getItem(FTUE_STORAGE_KEYS.demoMetadata);
    if (!raw) return false;
    const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string };
    return meta.isDemo === true && meta.role === FtueRole.Parent;
  } catch {
    return false;
  }
}

function readStoredRole(key: string): string | null {
  try {
    const state = browserStorage.getItem(key);
    if (!state) return null;
    const parsed = JSON.parse(state) as { role?: string };
    return parsed.role ?? null;
  } catch {
    return null;
  }
}

function getServerProfileId(data: unknown): string | undefined {
  const row = data && typeof data === 'object' ? data as Record<string, unknown> : {};
  const id = row.serverId ?? row.id;
  return id == null ? undefined : String(id);
}

function toSyncedServerProfile(data: unknown): PlayerProfile {
  const serverId = getServerProfileId(data);
  return toPlayerProfile({ ...(data as Record<string, unknown>), id: serverId, serverId, synced: true });
}

async function createProfileOnServer(input: ProfileCreateInput): Promise<PlayerProfile> {
  const response = await ApiClient.profiles.create({
    name: input.name,
    avatar: input.avatar,
    age: input.age,
    dob: input.dob,
    date_of_birth: input.dob,
    source: input.source,
  });

  console.info('[useProfileCRUD] Server profile create response', {
    status: response.status,
    hasError: Boolean(response.error),
    source: input.source,
  });

  if (response.error || !response.data) {
    throw new Error(response.error || 'Child profile could not be saved to the cloud.');
  }

  return toSyncedServerProfile(response.data);
}

export function useProfileCRUD({ identity, profiles, setProfiles, setCurrentProfile }: UseProfileCRUDOptions) {
  const { user } = useAuth();
  const hasSupabaseIdentity = Boolean(user?.id);

  // ─── Select ──────────────────────────────────────────────────────────────────
  const selectProfile = useCallback((p: PlayerProfile) => {
    setCurrentProfile(p);
    try { browserStorage.setItem('pequemente_current_profile_id', String(p.id)); } catch { /* ignore */ }
  }, [setCurrentProfile]);

  // ─── Create ──────────────────────────────────────────────────────────────────
  const createProfile = useCallback(async (
    name: string,
    avatar: string,
    age = 6,
    dob?: string,
    source: ChildCreateSource = 'parent-dashboard',
  ) => {
    // [FIX 1] Use multi-layer async permission check
    const userWithType = user as ProfileCreationUser | null;
    const canCreateAsync = await canCreateChildProfileSafe(user);

    if (!canCreateAsync) {
      const hasSupabaseAuth = !!userWithType?.id;
      const isAnonymous = !user;

      if (isAnonymous || !hasSupabaseAuth) {
        toast({
          title: 'Sign in required',
          description: 'Please sign in as a parent to create child profiles.',
          variant: 'destructive',
        });
        throw new Error('Please sign in as a parent to create child profiles');
      } else if (!isParentPinSet()) {
        toast({
          title: 'Parent PIN required',
          description: 'Set up your Parent PIN in the parent portal first.',
          variant: 'destructive',
        });
        throw new Error('Set up your Parent PIN first');
      } else {
        toast({
          title: 'Permission denied',
          description: 'Only parents or teachers can create profiles',
          variant: 'destructive',
        });
        throw new Error('Only parents or teachers can create profiles');
      }
    }

    // [FIX 2] Check subscription-based child limit
    const maxChildren = getMaxChildrenForSubscription(userWithType?.subscriptionStatus);
    const currentChildren = playerRepository.getProfiles().length;

    if (currentChildren >= maxChildren) {
      const isSubscribed = userWithType?.subscriptionStatus === AuthSubscriptionStatus.Active;
      const message = isSubscribed
        ? `You've reached the maximum number of child profiles`
        : `Free account limited to ${maxChildren} children. Upgrade to add more.`;

      toast({
        title: 'Child limit reached',
        description: message,
        variant: 'destructive',
      });
      throw new Error(`Maximum ${maxChildren} profiles allowed`);
    }

    // Hard limit (server-side safety check)
    if (currentChildren >= MAX_PROFILES) {
      toast({
        title: 'Profile limit',
        description: `Maximum ${MAX_PROFILES} profiles allowed per parent/device`,
        variant: 'destructive',
      });
      throw new Error(`Maximum ${MAX_PROFILES} profiles allowed per device`);
    }

    if (hasSupabaseIdentity) {
      try {
        const serverProfile = await createProfileOnServer({ name, avatar, age, dob, source });
        const updatedProfiles = [...profiles, serverProfile];
        identity.commitProfiles(updatedProfiles, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);
        setCurrentProfile(serverProfile);
        return serverProfile;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Child profile could not be saved.';
        toast({ title: 'Could not create child profile', description: message, variant: 'destructive' });
        console.warn('[useProfileCRUD] Authenticated server-first create blocked local profile', { source, error: message });
        throw error;
      }
    }

    // Demo/offline local profile. Authenticated parents use the server-first path above.
    const localId = `local_${Date.now()}`;
    const newProfile: PlayerProfile = {
      id: localId,
      name,
      avatar,
      createdAt: new Date().toISOString(),
      deviceId: getDeviceId(),
      synced: false,
      dob,
      age: typeof age === 'number' ? age : 6,
    };

    const updatedProfiles = [...profiles, newProfile];
    identity.commitProfiles(updatedProfiles, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);
    setCurrentProfile(newProfile);

    // Background server sync
    void syncNewProfileToServer(localId, name, avatar, age, dob, source);
    return newProfile;
  }, [identity, profiles, setProfiles, setCurrentProfile, user]);

  // ─── Background sync for new profiles ────────────────────────────────────────
  const syncNewProfileToServer = useCallback(async (localId: string, name: string, avatar: string, age: number, dob: string | undefined, source: ChildCreateSource) => {
    const payload = { name, avatar, age, dob, source };

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      if (!hasSupabaseIdentity) {
        console.info('[useProfileCRUD] No Supabase identity - queueing for offline sync', { name, age });
        playerRepository.addPendingSync({ type: 'create', localId, payload });
        return;
      }

      console.log('[useProfileCRUD] Syncing new profile to Supabase:', { localId, name, age });
      const resp = await ApiClient.profiles.create({ ...payload, date_of_birth: dob });

      console.log('[useProfileCRUD] Supabase response:', { status: resp.status, hasError: !!resp.error });

      if (resp.status === 401) {
        console.warn('[useProfileCRUD] 401 - Not authenticated. Queueing for sync.');
        playerRepository.addPendingSync({ type: 'create', localId, payload });
        return;
      }
      if (resp.status === 403) {
        console.warn('[useProfileCRUD] 403 - Permission denied. Likely email verification needed.');
        toast({ title: 'Verify your email to sync', description: 'Your child profile is saved on this device. Please verify your email to sync it to the cloud.', duration: 8000 });
        playerRepository.addPendingSync({ type: 'create', localId, payload });
        return;
      }
      if (resp.status === 400) {
        console.error('[useProfileCRUD] 400 - Bad request:', resp.error);
        toast({ title: 'Profile creation issue', description: resp.error || 'Profile could not be synced. It is saved locally.', duration: 6000 });
        playerRepository.addPendingSync({ type: 'create', localId, payload });
        return;
      }
      if ((resp.status === 200 || resp.status === 201) && resp.data) {
        const createdId = (resp.data as Record<string, unknown>)?.id;
        const realServerId = createdId != null ? String(createdId) : undefined;

        playerRepository.removePendingSyncByLocalId(localId);

        // Replace local ID with real server UUID in the profiles list
        const merged = playerRepository.getProfiles().map(p => {
          const pp = toPlayerProfile(p);
          if (String(pp.id) !== String(localId)) return pp;
          return { ...pp, synced: true, serverId: realServerId ?? pp.serverId,
            id: realServerId ?? pp.id };
        });
        identity.commitProfiles(merged.map(toPlayerProfile), setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);

        // Migrate any session answers that were deferred because the local ID
        // hadn't been synced yet — now that we have the real UUID, re-enqueue them.
        if (realServerId) {
          void migrateDeferredAnswers(localId, realServerId);
        }
      } else {
        // Unexpected/transient server status (e.g. 5xx) — keep the local copy and
        // retry on the next sync cycle so the profile reaches the cloud + other devices.
        console.warn('[useProfileCRUD] Unexpected create status, queueing for sync:', resp.status);
        playerRepository.addPendingSync({ type: 'create', localId, payload });
      }
    } catch (e) {
      // Network throw — never drop the profile; queue it for offline retry.
      console.warn('[useProfileCRUD] syncNewProfileToServer failed — queueing retry:', e);
      playerRepository.addPendingSync({ type: 'create', localId, payload });
    }
  }, [hasSupabaseIdentity, identity, setProfiles, setCurrentProfile]);

  // ─── Update ──────────────────────────────────────────────────────────────────
  const updateProfile = useCallback(async (arg1: PlayerProfile | string, arg2?: { name?: string; avatar?: string; age?: number; dob?: string }) => {
    let id: string;
    let name: string | undefined;
    let avatar: string | undefined;
    let age: number | undefined;
    let dob: string | undefined;

    if (typeof arg1 === 'string') {
      id = arg1;
      if (!arg2) throw new Error('Updates required when calling updateProfile(id, updates)');
      ({ name, avatar, age, dob } = arg2);
    } else {
      id = arg1.id; name = arg1.name; avatar = arg1.avatar; age = arg1.age; dob = arg1.dob;
    }

    if (typeof name !== 'string' || name.trim().length === 0) throw new Error('Invalid profile name');
    if (typeof avatar !== 'string' || avatar.trim().length === 0) throw new Error('Invalid profile avatar');

    const updated = profiles.map(p => p.id === id ? { ...p, name: name as string, avatar: avatar as string, dob: dob ?? p.dob, age: typeof age === 'number' ? age : p.age } : p);
    identity.commitProfiles(updated, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);

    const local = profiles.find(p => p.id === id);
    // serverId is a UUID string — never coerce to Number.
    const serverId = local?.serverId && local.serverId.trim().length > 0
      ? local.serverId
      : (String(id).startsWith('local_') ? undefined : String(id));

    // Local-only profile (not yet created on the server) — queue the edit so it
    // syncs once the create completes.
    if (!serverId) {
      playerRepository.addPendingSync({ type: 'update', localId: id, payload: { name, avatar, age, dob } });
      return;
    }

    try {
      const resp = await ApiClient.profiles.update(serverId, { name, avatar, age, dob, date_of_birth: dob });
      if (resp.status !== 200) {
        // Auth/permission/transient failure — keep the edit locally and retry on
        // the next sync cycle so other devices + the DB converge.
        if (resp.status === 403) {
          toast({ title: 'Verify your email to sync', description: 'Your changes are saved on this device and will sync once your email is verified.', duration: 8000 });
        }
        playerRepository.addPendingSync({ type: 'update', localId: id, payload: { name, avatar, age, dob }, serverId });
      }
    } catch (e) {
      // Network throw — never drop the edit; queue it for offline retry.
      console.warn('[useProfileCRUD] Failed to update profile on server — queueing retry:', e);
      playerRepository.addPendingSync({ type: 'update', localId: id, payload: { name, avatar, age, dob }, serverId });
    }
  }, [identity, profiles, setProfiles, setCurrentProfile]);

  // ─── Delete ──────────────────────────────────────────────────────────────────
  const deleteProfile = useCallback(async (profileOrId: PlayerProfile | string) => {
    const requestedId = typeof profileOrId === 'string' ? profileOrId : profileOrId.id;
    const existing = profiles.find((profile) => (
      String(profile.id) === String(requestedId) ||
      String(profile.serverId) === String(requestedId)
    ));
    if (!existing) {
      console.warn('[useProfileCRUD] Delete profile not found', {
        requestedId: String(requestedId),
        available: profiles.map((profile) => ({ id: profile.id, serverId: profile.serverId ?? null })),
      });
      return;
    }
    const confirmed = window.confirm(`Delete profile "${existing.name}"? This action cannot be undone.`);
    if (!confirmed) return;

    const resolvedProfileId = String(existing.id);
    const serverId = existing.serverId && existing.serverId.trim().length > 0
      ? existing.serverId
      : (resolvedProfileId.startsWith('local_') ? undefined : resolvedProfileId);

    // 1) Optimistic local removal (instant UX).
    const updated = profiles.filter((profile) => String(profile.id) !== resolvedProfileId);
    identity.commitProfiles(updated, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void, { keepCurrent: true });

    // 2) Drop any queued create/update for this profile so the sync queue can't resurrect it.
    playerRepository.removePendingSyncByLocalId(resolvedProfileId);

    // Local-only profile (never reached the server): nothing to delete in the cloud.
    if (!serverId) return;

    // 3) Tombstone the server id BEFORE the network call so a concurrent hydration
    //    cannot resurrect the profile while the delete is in flight or retrying.
    playerRepository.addDeletedTombstone(serverId);

    try {
      const resp = await ApiClient.profiles.delete(serverId);
      if (resp.status === 200 || resp.status === 404) {
        // Confirmed gone on the server — clear tombstone.
        playerRepository.removeDeletedTombstone(serverId);
        return;
      }
      // Auth or transient failure: keep tombstone and queue a retry.
      console.warn('[useProfileCRUD] Server delete unsuccessful, queued for retry', { serverId, status: resp.status });
      playerRepository.addPendingSync({ type: 'delete', serverId });
      toast({
        title: 'Delete will finish syncing',
        description: `${existing.name} was removed here and will be removed from the cloud once you reconnect.`,
        duration: 6000,
      });
    } catch (e) {
      // Network error: keep tombstone and queue a retry.
      console.warn('[useProfileCRUD] Server delete failed, queued for retry:', e);
      playerRepository.addPendingSync({ type: 'delete', serverId });
      toast({
        title: 'Delete will finish syncing',
        description: `${existing.name} was removed here and will be removed from the cloud once you reconnect.`,
        duration: 6000,
      });
    }
  }, [identity, profiles, setProfiles, setCurrentProfile]);

  return { selectProfile, createProfile, updateProfile, deleteProfile };
}
