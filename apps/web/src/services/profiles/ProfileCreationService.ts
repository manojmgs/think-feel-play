/**
 * ProfileCreationService - Centralized profile creation with idempotency
 *
 * Single responsibility: Create child profiles with proper deduplication
 * and sync to backend + Firestore.
 */

import { ApiClient } from '@/services/api/ApiClient';
import { playerRepository } from '@/services/storage/playerRepository';
import { toast } from '@/hooks/use-toast';

export interface CreateProfileParams {
  name: string;
  avatar: string;
  age: number;
  dob?: string;
  role: 'parent-first-child' | 'kid' | 'parent-dashboard';
}

export interface ProfileCreationResult {
  success: boolean;
  profileId: string;
  isDuplicate?: boolean;
  error?: string;
}

/**
 * In-memory guard to prevent rapid double-calls
 */
let creationInProgress = false;
const createdInSession = new Set<string>();

/**
 * Storage key for tracking FTUE profile creation
 */
const FTUE_PROFILE_CREATED_KEY = 'pequemente_ftue_profile_created_v3';

export class ProfileCreationService {
  /**
   * Create a child profile with full idempotency guarantees
   */
  static async createProfile(params: CreateProfileParams): Promise<ProfileCreationResult> {
    const { name, avatar, age, dob, role } = params;

    const trimmedName = name.trim();
    if (!trimmedName) {
      return { success: false, profileId: '', error: 'Name is required' };
    }

    console.info('[ProfileCreationService] createProfile called', {
      name: trimmedName,
      avatar,
      age,
      role,
      creationInProgress
    });

    // Guard: In-memory lock
    if (creationInProgress) {
      console.warn('[ProfileCreationService] Creation already in progress, skipping');
      return { success: false, profileId: '', error: 'Creation in progress' };
    }

    // Guard: Check if already created in this session
    const sessionKey = `${trimmedName}-${age}`;
    if (createdInSession.has(sessionKey)) {
      console.warn('[ProfileCreationService] Profile already created in this session:', sessionKey);
      return { success: false, profileId: '', isDuplicate: true };
    }

    // Guard: FTUE-specific - check localStorage flag
    if (role === 'parent-first-child' || role === 'kid') {
      try {
        const ftueCreated = localStorage.getItem(FTUE_PROFILE_CREATED_KEY);
        if (ftueCreated === 'true') {
          console.warn('[ProfileCreationService] FTUE profile already created (localStorage flag set)');
          return { success: false, profileId: '', isDuplicate: true };
        }
      } catch (e) {
        console.warn('[ProfileCreationService] Failed to check localStorage', e);
      }
    }

    // Guard: Check local profiles for duplicate name
    const localProfiles = playerRepository.getProfiles();
    const duplicate = localProfiles.find(p => {
      const profile = p as Record<string, unknown>;
      const pName = (profile.name as string) || '';
      return pName.toLowerCase().trim() === trimmedName.toLowerCase();
    });

    if (duplicate) {
      console.warn('[ProfileCreationService] Duplicate profile name found locally:', trimmedName);
      toast({
        title: 'Profile already exists',
        description: `A profile named "${trimmedName}" already exists.`,
        variant: 'destructive'
      });
      return { success: false, profileId: '', isDuplicate: true };
    }

    // Set locks
    creationInProgress = true;
    createdInSession.add(sessionKey);

    try {
      // 1. Create local profile first (immediate UX)
      const localId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newProfile = {
        id: localId,
        name: trimmedName,
        avatar,
        age,
        dob,
        createdAt: new Date().toISOString(),
        synced: false,
        deviceId: this.getDeviceId(),
      };

      const updatedProfiles = [...localProfiles, newProfile];
      playerRepository.saveProfiles(updatedProfiles as unknown as ReturnType<typeof playerRepository.getProfiles>);

      console.info('[ProfileCreationService] Created local profile:', { localId, name: trimmedName });

      // Set FTUE flag IMMEDIATELY after local creation
      if (role === 'parent-first-child' || role === 'kid') {
        try {
          localStorage.setItem(FTUE_PROFILE_CREATED_KEY, 'true');
        } catch (e) {
          console.warn('[ProfileCreationService] Failed to set FTUE flag', e);
        }
      }

      // 2. Async sync to backend (non-blocking)
      this.syncToBackend(localId, { name: trimmedName, avatar, age, dob, source: role === 'parent-dashboard' ? 'parent-dashboard' : 'ftue', clientActionId: localId })
        .catch(err => {
          console.warn('[ProfileCreationService] Background sync failed (will retry later):', err);
        });

      return {
        success: true,
        profileId: localId,
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('[ProfileCreationService] Profile creation failed:', error);

      toast({
        title: 'Failed to create profile',
        description: errorMessage,
        variant: 'destructive'
      });

      return {
        success: false,
        profileId: '',
        error: errorMessage
      };
    } finally {
      // Release lock after short delay to prevent rapid re-entry
      setTimeout(() => {
        creationInProgress = false;
      }, 1000);
    }
  }

  /**
   * Background sync to backend + Firestore
   */
  private static async syncToBackend(
    localId: string,
    payload: { name: string; avatar: string; age: number; dob?: string; source: 'ftue' | 'parent-dashboard'; clientActionId: string }
  ): Promise<void> {
    console.info('[ProfileCreationService] Starting backend sync for localId:', localId);

    // Small delay to ensure Firebase auth is ready
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const resp = await ApiClient.profiles.create(payload);

      if (resp && (resp.status === 200 || resp.status === 201) && resp.data) {
        const serverProfile = resp.data as Record<string, unknown>;
        const serverId = serverProfile?.id as number | undefined;
        const isDuplicate = serverProfile?.isDuplicate === true;

        if (isDuplicate) {
          console.warn('[ProfileCreationService] Backend detected duplicate, updating local profile');
          // Update local profile to mark as synced with existing server ID
          this.updateLocalProfile(localId, { synced: true, serverId: String(serverId) });
          return;
        }

        if (serverId) {
          console.info('[ProfileCreationService] Backend sync successful, serverId:', serverId);
          this.updateLocalProfile(localId, { synced: true, serverId: String(serverId) });
        }
      } else if (resp?.status === 401 || resp?.status === 403) {
        console.warn('[ProfileCreationService] Backend sync failed (auth issue), enqueuing for retry');
        this.enqueuePendingSync(localId, payload);
      } else {
        console.warn('[ProfileCreationService] Backend sync returned unexpected status:', resp?.status);
        this.enqueuePendingSync(localId, payload);
      }
    } catch (error) {
      console.warn('[ProfileCreationService] Backend sync exception:', error);
      this.enqueuePendingSync(localId, payload);
    }
  }

  /**
   * Update local profile with server ID
   */
  private static updateLocalProfile(localId: string, updates: { synced?: boolean; serverId?: string }): void {
    try {
      const profiles = playerRepository.getProfiles();
      const updated = profiles.map(p => {
        const profile = p as Record<string, unknown>;
        if (String(profile.id) === String(localId)) {
          return { ...profile, ...updates };
        }
        return profile;
      });
      playerRepository.saveProfiles(updated as unknown as ReturnType<typeof playerRepository.getProfiles>);
      console.info('[ProfileCreationService] Updated local profile:', { localId, updates });
    } catch (error) {
      console.error('[ProfileCreationService] Failed to update local profile:', error);
    }
  }

  /**
   * Enqueue failed sync for background retry
   */
  private static enqueuePendingSync(
    localId: string,
    payload: { name: string; avatar: string; age: number; dob?: string; source: 'ftue' | 'parent-dashboard'; clientActionId: string }
  ): void {
    try {
      playerRepository.addPendingSync({
        type: 'create',
        localId,
        payload,
      });
      console.info('[ProfileCreationService] Enqueued pending sync for localId:', localId);
    } catch (error) {
      console.error('[ProfileCreationService] Failed to enqueue pending sync:', error);
    }
  }

  /**
   * Get or create device ID
   */
  private static getDeviceId(): string {
    try {
      let deviceId = localStorage.getItem('pequemente_device_id');
      if (!deviceId) {
        deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem('pequemente_device_id', deviceId);
      }
      return deviceId;
    } catch {
      return `device_${Date.now()}`;
    }
  }

  /**
   * Clear FTUE flag (for testing/debugging)
   */
  static clearFtueFlag(): void {
    try {
      localStorage.removeItem(FTUE_PROFILE_CREATED_KEY);
      console.info('[ProfileCreationService] Cleared FTUE flag');
    } catch (e) {
      console.warn('[ProfileCreationService] Failed to clear FTUE flag', e);
    }
  }
}

