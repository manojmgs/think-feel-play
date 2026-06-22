/**
 * Cloud Sync Service - Lightweight Firestore sync for aggregated progress
 *
 * Strategy: Keep Firebase Light
 * - Single document per user (no subcollections)
 * - Only sync aggregated data, not full history
 * - Max-wins for scores, Union for unlocks
 */

import { supabase } from '@/lib/supabase';

// --- Types ---

export interface CloudProgress {
  scores: Record<string, Record<string, number>>;
  unlockedLevels: string[];
  totalPlayTimeMinutes: number;
  gamesCompleted: number;
  achievements: string[];
  lastSyncedAt: string | null;
  syncVersion: number;
}

export interface CloudPlayerProfile {
  name: string;
  avatar: string;
}

interface CloudSyncRow {
  progress: CloudProgress | null;
  player_profile: CloudPlayerProfile | null;
  updated_at: string | null;
}

interface CloudSyncService {
  isEnabled(): boolean;
  pushProgress(uid: string, progress: CloudProgress): Promise<void>;
  pullProgress(uid: string): Promise<CloudProgress | null>;
  mergeProgress(local: CloudProgress, cloud: CloudProgress): CloudProgress;
  pushPlayerProfile(uid: string, profile: CloudPlayerProfile): Promise<void>;
  pullPlayerProfile(uid: string): Promise<CloudPlayerProfile | null>;
  getDefaultProgress(): CloudProgress;
  bulkSyncSessions(uid: string): Promise<void>;
  bulkSyncProgress(uid: string): Promise<void>;
  getSyncStatus(uid: string): Promise<{ lastSynced: string }>;
}

let cloudSyncDisabled = false;
let cloudSyncDisableReason: string | null = null;

// Default empty progress
const DEFAULT_PROGRESS: CloudProgress = {
  scores: {},
  unlockedLevels: ['easy'],
  totalPlayTimeMinutes: 0,
  gamesCompleted: 0,
  achievements: [],
  lastSyncedAt: null,
  syncVersion: 1,
};

async function loadCloudRow(uid: string, fields: string): Promise<CloudSyncRow | null> {
  if (cloudSyncDisabled) {
    return null;
  }

  const { data, error } = await supabase
    .from('user_profiles')
    .select(fields)
    .eq('auth_user_id', uid)
    .maybeSingle();

  if (error) {
    if (shouldDisableCloudSync(error)) {
      disableCloudSync(error.message);
      return null;
    }
    throw error;
  }

  return (data as unknown as CloudSyncRow | null) ?? null;
}

export const cloudSyncService: CloudSyncService = {
  /** Whether session-level cloud sync writes are currently enabled. */
  isEnabled(): boolean {
    return !cloudSyncDisabled;
  },

  /**
   * Push aggregated progress to Firestore (merge with existing)
   */
  async pushProgress(uid: string, progress: CloudProgress): Promise<void> {
    if (cloudSyncDisabled) {
      return;
    }

    if (!uid) {
      console.warn('[cloudSyncService] pushProgress: No uid provided');
      return;
    }

    const { error } = await supabase.from('user_profiles').upsert({
      auth_user_id: uid,
      progress: {
        ...progress,
        lastSyncedAt: new Date().toISOString(),
      },
      updated_at: new Date().toISOString(),
    }, { onConflict: 'auth_user_id', ignoreDuplicates: false });

    if (error) {
      // If the constraint is still missing, try without onConflict (insert only)
      if (error.message?.toLowerCase().includes('no unique or exclusion constraint')) {
        console.warn('[cloudSyncService] pushProgress: upsert constraint missing, retrying as insert-or-ignore');
        const { error: insertError } = await supabase.from('user_profiles').upsert({
          auth_user_id: uid,
          progress: { ...progress, lastSyncedAt: new Date().toISOString() },
          updated_at: new Date().toISOString(),
        }, { ignoreDuplicates: true });
        if (insertError) {
          console.error('[cloudSyncService] pushProgress insert fallback also failed:', insertError);
        }
        return;
      }
      if (shouldDisableCloudSync(error)) {
        disableCloudSync(error.message);
        return;
      }
      console.error('[cloudSyncService] pushProgress failed:', error);
      throw error;
    }
  },

  /**
   * Pull progress from Firestore
   */
  async pullProgress(uid: string): Promise<CloudProgress | null> {
    if (cloudSyncDisabled) {
      return null;
    }

    if (!uid) {
      console.warn('[cloudSyncService] pullProgress: No uid provided');
      return null;
    }

    try {
      const row = await loadCloudRow(uid, 'progress, updated_at');
      return row?.progress ?? null;
    } catch (error) {
      console.error('[cloudSyncService] pullProgress failed:', error);
      return null;
    }
  },

  /**
   * Merge local and cloud progress using conflict resolution rules:
   * - scores: Max wins (keep highest score)
   * - unlockedLevels: Union (keep all unlocked)
   * - totalPlayTimeMinutes: Max wins
   * - gamesCompleted: Max wins
   * - achievements: Union (keep all achievements)
   */
  mergeProgress(local: CloudProgress, cloud: CloudProgress): CloudProgress {
    // Merge scores - max wins
    const mergedScores: Record<string, Record<string, number>> = { ...cloud.scores };

    for (const [gameId, difficulties] of Object.entries(local.scores)) {
      if (!mergedScores[gameId]) {
        mergedScores[gameId] = {};
      }
      for (const [difficulty, score] of Object.entries(difficulties)) {
        const cloudScore = mergedScores[gameId][difficulty] || 0;
        mergedScores[gameId][difficulty] = Math.max(score, cloudScore);
      }
    }

    // Merge unlocked levels - union
    const mergedUnlocks = Array.from(new Set([
      ...local.unlockedLevels,
      ...cloud.unlockedLevels,
    ]));

    // Merge achievements - union
    const mergedAchievements = Array.from(new Set([
      ...local.achievements,
      ...cloud.achievements,
    ]));

    return {
      scores: mergedScores,
      unlockedLevels: mergedUnlocks,
      totalPlayTimeMinutes: Math.max(local.totalPlayTimeMinutes, cloud.totalPlayTimeMinutes),
      gamesCompleted: Math.max(local.gamesCompleted, cloud.gamesCompleted),
      achievements: mergedAchievements,
      lastSyncedAt: cloud.lastSyncedAt, // Keep cloud timestamp
      syncVersion: Math.max(local.syncVersion, cloud.syncVersion) + 1,
    };
  },

  /**
   * Push player profile to Firestore
   */
  async pushPlayerProfile(uid: string, profile: CloudPlayerProfile): Promise<void> {
    if (cloudSyncDisabled) {
      return;
    }

    if (!uid) {
      console.warn('[cloudSyncService] pushPlayerProfile: No uid provided');
      return;
    }

    const { error } = await supabase.from('user_profiles').upsert({
      auth_user_id: uid,
      player_profile: profile,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'auth_user_id', ignoreDuplicates: false });

    if (error) {
      if (error.message?.toLowerCase().includes('no unique or exclusion constraint')) {
        console.warn('[cloudSyncService] pushPlayerProfile: upsert constraint missing, retrying as insert-or-ignore');
        await supabase.from('user_profiles').upsert({
          auth_user_id: uid,
          player_profile: profile,
          updated_at: new Date().toISOString(),
        }, { ignoreDuplicates: true });
        return;
      }
      if (shouldDisableCloudSync(error)) {
        disableCloudSync(error.message);
        return;
      }
      console.error('[cloudSyncService] pushPlayerProfile failed:', error);
      throw error;
    }
  },

  /**
   * Pull player profile from Firestore
   */
  async pullPlayerProfile(uid: string): Promise<CloudPlayerProfile | null> {
    if (cloudSyncDisabled) {
      return null;
    }

    if (!uid) {
      console.warn('[cloudSyncService] pullPlayerProfile: No uid provided');
      return null;
    }

    try {
      const row = await loadCloudRow(uid, 'player_profile, updated_at');
      return row?.player_profile ?? null;
    } catch (error) {
      console.error('[cloudSyncService] pullPlayerProfile failed:', error);
      return null;
    }
  },

  /**
   * Get default empty progress
   */
  getDefaultProgress(): CloudProgress {
    return { ...DEFAULT_PROGRESS };
  },

  /**
   * Bulk sync sessions to backend
   */
  async bulkSyncSessions(uid: string): Promise<void> {
    if (cloudSyncDisabled) {
      return;
    }

    if (!uid) {
      console.warn('[cloudSyncService] bulkSyncSessions: No uid provided');
      return;
    }

    console.log('[cloudSyncService] bulkSyncSessions noop — session answers now replay via SyncQueue', uid);
  },

  /**
   * Bulk sync progress to backend
   */
  async bulkSyncProgress(uid: string): Promise<void> {
    if (cloudSyncDisabled) {
      return;
    }

    if (!uid) {
      console.warn('[cloudSyncService] bulkSyncProgress: No uid provided');
      return;
    }

    console.log('[cloudSyncService] bulkSyncProgress noop — progress writes go directly to Supabase', uid);
  },

  /**
   * Get sync status from backend
   */
  async getSyncStatus(uid: string): Promise<{ lastSynced: string }> {
    if (cloudSyncDisabled) {
      return { lastSynced: new Date().toISOString() };
    }

    if (!uid) {
      console.warn('[cloudSyncService] getSyncStatus: No uid provided');
      return { lastSynced: new Date().toISOString() };
    }

    const row = await loadCloudRow(uid, 'updated_at');
    return { lastSynced: row?.updated_at ?? new Date().toISOString() };
  },
};

function disableCloudSync(reason: string): void {
  if (cloudSyncDisabled && cloudSyncDisableReason === reason) {
    return;
  }

  cloudSyncDisabled = true;
  cloudSyncDisableReason = reason;
  console.warn('[cloudSyncService] Disabling cloud sync for this session:', reason);
}

function shouldDisableCloudSync(error: { message?: string | null; code?: string | null }): boolean {
  const message = error.message?.toLowerCase() ?? '';
  // Disable for true schema/policy errors only
  return message.includes('infinite recursion detected in policy for relation "user_profiles"')
    || error.code === '42703'; // column does not exist — schema mismatch
  // NOTE: ON CONFLICT constraint errors are now handled by retrying with ignoreDuplicates
  // NOTE: 'progress' / 'player_profile' errors removed — columns now exist after migration
}

