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
import { toast } from '@/hooks/use-toast';
import { AuthRole, AuthSubscriptionStatus, AuthUserType } from '@/contexts/AuthCore';
import { FTUE_STORAGE_KEYS, FtueRole } from '@/components/ftue/ftue.constants';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { useAuth } from '@/contexts/useAuth';
import type { PlayerProfile } from './types';
import { toPlayerProfile, getDeviceId } from './utils';
import type { ProfileIdentityActions } from './useProfileIdentity';
import { canManageChildProfiles } from './parentProfileAccess';
import { getMaxChildrenForSubscription } from '@/services/billing/childLimitService';
import { migrateDeferredAnswers } from '@/services/sessionAnswerService';

/** Max profiles per device/parent (hard limit) */
const MAX_PROFILES = 10;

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
async function canCreateChildProfileSafe(user: any): Promise<boolean> {
  if (!user) return false;

  // Layer 1: Direct role check (fast path)
  if (
    user.role === AuthRole.Parent ||
    user.role === AuthRole.ParentAdmin ||
    user.role === AuthRole.Teacher ||
    user.role === AuthRole.TeacherAdmin
  ) {
    console.log('[useProfileCRUD] Direct role check passed:', user.role);
    return true;
  }

  // Layer 2: Check if parent PIN is set locally (FTUE flow)
  if (isParentPinSet()) {
    const isFtueParent = (() => {
      try {
        const state = browserStorage.getItem(FTUE_STORAGE_KEYS.state);
        if (!state) return false;
        const parsed = JSON.parse(state) as { role?: string };
        const result = parsed.role === FtueRole.Parent;
        if (result) {
          console.log('[useProfileCRUD] FTUE parent with PIN check passed');
        }
        return result;
      } catch {
        return false;
      }
    })();
    if (isFtueParent) return true;
  }

  // Layer 3: Check if parent has existing profiles (implies parent role)
  const existingProfiles = playerRepository.getProfiles();
  if (existingProfiles.length > 0) {
    console.log('[useProfileCRUD] Has existing profiles check passed:', existingProfiles.length);
    return true;
  }

  // Layer 4: Check demo parent session
  const isDemoParent = (() => {
    try {
      const raw = browserStorage.getItem(FTUE_STORAGE_KEYS.demoMetadata);
      if (!raw) return false;
      const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string };
      return !!meta?.isDemo && meta.role === FtueRole.Parent;
    } catch {
      return false;
    }
  })();
  if (isDemoParent) {
    console.log('[useProfileCRUD] Demo parent check passed');
    return true;
  }

  console.warn('[useProfileCRUD] All permission checks failed for user:', user.id);
  return false;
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
  const createProfile = useCallback(async (name: string, avatar: string, age = 6, dob?: string) => {
    // [FIX 1] Use multi-layer async permission check
    const userWithType = user as { role?: string; userType?: string; id?: string; subscriptionStatus?: string } | null;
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

    // Create locally (instant UX)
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
    void syncNewProfileToServer(localId, name, avatar, age, dob);
    return newProfile;
  }, [identity, profiles, setProfiles, setCurrentProfile, user]);

  // ─── Background sync for new profiles ────────────────────────────────────────
  const syncNewProfileToServer = useCallback(async (localId: string, name: string, avatar: string, age: number, dob?: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      if (!hasSupabaseIdentity) {
        console.info('[useProfileCRUD] No Supabase identity - queueing for offline sync', { name, age });
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age, dob } });
        return;
      }

      console.log('[useProfileCRUD] Syncing new profile to Supabase:', { localId, name, age });
      const resp = await ApiClient.profiles.create({ name, avatar, age, dob, date_of_birth: dob });

      console.log('[useProfileCRUD] Supabase response:', { status: resp.status, hasError: !!resp.error });

      if (resp.status === 401) {
        console.warn('[useProfileCRUD] 401 - Not authenticated. Queueing for sync.');
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age, dob } });
        return;
      }
      if (resp.status === 403) {
        console.warn('[useProfileCRUD] 403 - Permission denied. Likely email verification needed.');
        toast({ title: 'Verify your email to sync', description: 'Your child profile is saved on this device. Please verify your email to sync it to the cloud.', duration: 8000 });
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age, dob } });
        return;
      }
      if (resp.status === 400) {
        console.error('[useProfileCRUD] 400 - Bad request:', resp.error);
        toast({ title: 'Profile creation issue', description: resp.error || 'Profile could not be synced. It is saved locally.', duration: 6000 });
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age, dob } });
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
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age, dob } });
      }
    } catch (e) {
      // Network throw — never drop the profile; queue it for offline retry.
      console.warn('[useProfileCRUD] syncNewProfileToServer failed — queueing retry:', e);
      playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age, dob } });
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
