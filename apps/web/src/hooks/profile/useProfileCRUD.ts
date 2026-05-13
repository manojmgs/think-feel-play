/**
 * useProfileCRUD — Create, update, delete, and select profiles.
 *
 * Extracts all mutation logic from the old monolithic hook.
 * Handles permission checks, local-first writes, and background server sync.
 *
 * @module profile/useProfileCRUD
 */

import { useCallback } from 'react';
import { auth } from '@/config/firebase';
import { ApiClient } from '@/services/api/ApiClient';
import { playerRepository } from '@/services/storage/playerRepository';
import { isParentPinSet } from '@/services/parent/parentPinService';
import { toast } from '@/hooks/use-toast';
import { AuthRole, AuthUserType } from '@/contexts/AuthCore';
import { FTUE_STORAGE_KEYS, FtueRole } from '@/components/ftue/ftue.constants';
import { useAuth } from '@/contexts/useAuth';
import type { PlayerProfile } from './types';
import { toPlayerProfile, getDeviceId } from './utils';
import type { ProfileIdentityActions } from './useProfileIdentity';

/** Max profiles per device/parent */
const MAX_PROFILES = 10;

export interface UseProfileCRUDOptions {
  identity: ProfileIdentityActions;
  profiles: PlayerProfile[];
  setProfiles: (p: PlayerProfile[]) => void;
  setCurrentProfile: React.Dispatch<React.SetStateAction<PlayerProfile | null>>;
}

export function useProfileCRUD({ identity, profiles, setProfiles, setCurrentProfile }: UseProfileCRUDOptions) {
  const { user } = useAuth();

  // ─── Select ──────────────────────────────────────────────────────────────────
  const selectProfile = useCallback((p: PlayerProfile) => {
    setCurrentProfile(p);
    try { localStorage.setItem('pequemente_current_profile_id', String(p.id)); } catch { /* ignore */ }
  }, [setCurrentProfile]);

  // ─── Create ──────────────────────────────────────────────────────────────────
  const createProfile = useCallback(async (name: string, avatar: string, age = 6) => {
    // Permission check
    const userWithType = user as { role?: string; userType?: string; firebaseUid?: string } | null;

    const isParent = !!user && (user.role === AuthRole.ParentAdmin || user.role === AuthRole.Parent || userWithType?.userType === AuthUserType.ParentAdmin);
    const isTeacher = !!user && (user.role === AuthRole.TeacherAdmin || user.role === AuthRole.Teacher || userWithType?.userType === AuthUserType.TeacherAdmin);
    const isAuthenticatedWithPin = !!user && !!userWithType?.firebaseUid && user.role !== AuthRole.Anonymous && isParentPinSet();
    const isFtueParentWithPin = (() => {
      if (!isParentPinSet()) return false;
      try {
        const ftueState = localStorage.getItem(FTUE_STORAGE_KEYS.state);
        if (!ftueState) return false;
        const parsed = JSON.parse(ftueState) as { role?: string; parentPinSet?: boolean; parentEmail?: string };
        return (parsed.role === FtueRole.Parent || parsed.parentPinSet === true || !!parsed.parentEmail);
      } catch { return false; }
    })();
    const isDemoParentOrTeacher = (() => {
      try {
        const raw = localStorage.getItem(FTUE_STORAGE_KEYS.demoMetadata);
        if (!raw) return false;
        const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string };
        return !!meta?.isDemo && (meta.role === FtueRole.Parent || meta.role === FtueRole.Teacher);
      } catch { return false; }
    })();
    const isAuthenticatedWithProfiles = !!user && !!userWithType?.firebaseUid && user.role !== AuthRole.Anonymous && playerRepository.getProfiles().length > 0;

    const canCreate = isParent || isTeacher || isAuthenticatedWithProfiles || isAuthenticatedWithPin || isFtueParentWithPin || isDemoParentOrTeacher;

    if (!canCreate) {
      const hasFirebaseAuth = !!userWithType?.firebaseUid;
      const isAnonymous = !user || user.role === AuthRole.Anonymous;
      if (isAnonymous || !hasFirebaseAuth) {
        toast({ title: 'Sign in required', description: 'Please sign in as a parent to create child profiles.', variant: 'destructive' });
        throw new Error('Please sign in as a parent to create child profiles');
      } else if (!isParentPinSet()) {
        toast({ title: 'Parent PIN required', description: 'Set up your Parent PIN in the parent portal first.', variant: 'destructive' });
        throw new Error('Set up your Parent PIN first');
      } else {
        toast({ title: 'Permission denied', description: 'Only parents or teachers can create profiles', variant: 'destructive' });
        throw new Error('Only parents or teachers can create profiles');
      }
    }

    if (playerRepository.getProfiles().length >= MAX_PROFILES) {
      toast({ title: 'Profile limit', description: `Maximum ${MAX_PROFILES} profiles allowed per parent/device`, variant: 'destructive' });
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
      age: typeof age === 'number' ? age : 6,
    };

    const updatedProfiles = [...profiles, newProfile];
    identity.commitProfiles(updatedProfiles, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);
    setCurrentProfile(newProfile);

    // Background server sync
    void syncNewProfileToServer(localId, name, avatar, age);
  }, [identity, profiles, setProfiles, setCurrentProfile, user]);

  // ─── Background sync for new profiles ────────────────────────────────────────
  const syncNewProfileToServer = useCallback(async (localId: string, name: string, avatar: string, age: number) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      if (!auth.currentUser) {
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age } });
        return;
      }

      let idToken: string | null = null;
      try { idToken = await auth.currentUser.getIdToken(true); } catch { /* fallback */ }
      if (!idToken) {
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age } });
        return;
      }

      const resp = await ApiClient.profiles.create({ name, avatar, age });

      if (resp.status === 401) {
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age } });
        return;
      }
      if (resp.status === 403) {
        toast({ title: 'Verify your email to sync', description: 'Your child profile is saved on this device. Please verify your email to sync it to the cloud.', duration: 8000 });
        playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age } });
        return;
      }
      if ((resp.status === 200 || resp.status === 201) && resp.data) {
        const createdId = (resp.data as Record<string, unknown>)?.id;
        const merged = playerRepository.getProfiles().map(p => {
          const pp = toPlayerProfile(p);
          if (String(pp.id) !== String(localId)) return pp;
          return { ...pp, synced: true, serverId: createdId != null ? String(createdId) : pp.serverId };
        });
        identity.commitProfiles(merged.map(toPlayerProfile), setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);
      }
    } catch (e) {
      console.warn('[useProfileCRUD] syncNewProfileToServer failed:', e);
    }
  }, [identity, setProfiles, setCurrentProfile]);

  // ─── Update ──────────────────────────────────────────────────────────────────
  const updateProfile = useCallback(async (arg1: PlayerProfile | string, arg2?: { name?: string; avatar?: string; age?: number }) => {
    let id: string;
    let name: string | undefined;
    let avatar: string | undefined;
    let age: number | undefined;

    if (typeof arg1 === 'string') {
      id = arg1;
      if (!arg2) throw new Error('Updates required when calling updateProfile(id, updates)');
      ({ name, avatar, age } = arg2);
    } else {
      id = arg1.id; name = arg1.name; avatar = arg1.avatar; age = arg1.age;
    }

    if (typeof name !== 'string' || name.trim().length === 0) throw new Error('Invalid profile name');
    if (typeof avatar !== 'string' || avatar.trim().length === 0) throw new Error('Invalid profile avatar');

    const updated = profiles.map(p => p.id === id ? { ...p, name: name as string, avatar: avatar as string, age: typeof age === 'number' ? age : p.age } : p);
    identity.commitProfiles(updated, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void);

    try {
      const local = profiles.find(p => p.id === id);
      const serverId = local?.serverId ? Number(local.serverId) : undefined;
      if (serverId) {
        await ApiClient.profiles.update(serverId, { name, avatar, age });
      } else {
        playerRepository.addPendingSync({ type: 'update', localId: id, payload: { name, avatar, age } });
      }
    } catch (e) {
      console.warn('[useProfileCRUD] Failed to update profile on server:', e);
    }
  }, [identity, profiles, setProfiles, setCurrentProfile]);

  // ─── Delete ──────────────────────────────────────────────────────────────────
  const deleteProfile = useCallback(async (profileOrId: PlayerProfile | string) => {
    const id = typeof profileOrId === 'string' ? profileOrId : profileOrId.id;
    const existing = profiles.find(p => p.id === id);
    if (!existing) return;
    const confirmed = window.confirm(`Delete profile "${existing.name}"? This action cannot be undone.`);
    if (!confirmed) return;

    const updated = profiles.filter(p => p.id !== id);
    identity.commitProfiles(updated, setProfiles, setCurrentProfile as unknown as (setter: (prev: PlayerProfile | null) => PlayerProfile | null) => void, { keepCurrent: true });

    try {
      const serverId = existing.serverId ? Number(existing.serverId) : undefined;
      if (serverId) await ApiClient.profiles.delete(serverId);
    } catch (e) {
      console.warn('[useProfileCRUD] Failed to delete profile on server:', e);
    }
  }, [identity, profiles, setProfiles, setCurrentProfile]);

  return { selectProfile, createProfile, updateProfile, deleteProfile };
}

