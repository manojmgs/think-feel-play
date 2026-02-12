/**
 * Cloud Sync Service - Lightweight Firestore sync for aggregated progress
 *
 * Strategy: Keep Firebase Light
 * - Single document per user (no subcollections)
 * - Only sync aggregated data, not full history
 * - Max-wins for scores, Union for unlocks
 */

import { doc, getDoc, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';

// --- Types ---

export interface CloudProgress {
  scores: Record<string, Record<string, number>>; // { gameId: { difficulty: score } }
  unlockedLevels: string[];
  totalPlayTimeMinutes: number;
  gamesCompleted: number;
  achievements: string[];
  lastSyncedAt: Timestamp | null;
  syncVersion: number;
}

export interface CloudPlayerProfile {
  name: string;
  avatar: string;
}

export interface CloudUserData {
  progress?: CloudProgress;
  playerProfile?: CloudPlayerProfile;
}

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

// --- Cloud Sync Service ---

export const cloudSyncService = {
  /**
   * Push aggregated progress to Firestore (merge with existing)
   */
  async pushProgress(uid: string, progress: CloudProgress): Promise<void> {
    if (!uid) {
      console.warn('[cloudSyncService] pushProgress: No uid provided');
      return;
    }

    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, {
        progress: {
          ...progress,
          lastSyncedAt: serverTimestamp(),
        },
      }, { merge: true });

      console.log('[cloudSyncService] Progress pushed successfully');
    } catch (error) {
      console.error('[cloudSyncService] pushProgress failed:', error);
      throw error;
    }
  },

  /**
   * Pull progress from Firestore
   */
  async pullProgress(uid: string): Promise<CloudProgress | null> {
    if (!uid) {
      console.warn('[cloudSyncService] pullProgress: No uid provided');
      return null;
    }

    try {
      const userRef = doc(db, 'users', uid);
      const snapshot = await getDoc(userRef);

      if (!snapshot.exists()) {
        console.log('[cloudSyncService] No user document found');
        return null;
      }

      const data = snapshot.data() as CloudUserData;
      return data.progress || null;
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
    if (!uid) {
      console.warn('[cloudSyncService] pushPlayerProfile: No uid provided');
      return;
    }

    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, {
        playerProfile: profile,
      }, { merge: true });

      console.log('[cloudSyncService] Player profile pushed successfully');
    } catch (error) {
      console.error('[cloudSyncService] pushPlayerProfile failed:', error);
      throw error;
    }
  },

  /**
   * Pull player profile from Firestore
   */
  async pullPlayerProfile(uid: string): Promise<CloudPlayerProfile | null> {
    if (!uid) {
      console.warn('[cloudSyncService] pullPlayerProfile: No uid provided');
      return null;
    }

    try {
      const userRef = doc(db, 'users', uid);
      const snapshot = await getDoc(userRef);

      if (!snapshot.exists()) {
        return null;
      }

      const data = snapshot.data() as CloudUserData;
      return data.playerProfile || null;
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
    if (!uid) {
      console.warn('[cloudSyncService] bulkSyncSessions: No uid provided');
      return;
    }
    try {
      await fetch(`/api/v1/sync/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid }),
      });
      console.log('[cloudSyncService] bulkSyncSessions successful');
    } catch (error) {
      console.error('[cloudSyncService] bulkSyncSessions failed:', error);
      throw error;
    }
  },

  /**
   * Bulk sync progress to backend
   */
  async bulkSyncProgress(uid: string): Promise<void> {
    if (!uid) {
      console.warn('[cloudSyncService] bulkSyncProgress: No uid provided');
      return;
    }
    try {
      await fetch(`/api/v1/sync/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid }),
      });
      console.log('[cloudSyncService] bulkSyncProgress successful');
    } catch (error) {
      console.error('[cloudSyncService] bulkSyncProgress failed:', error);
      throw error;
    }
  },

  /**
   * Get sync status from backend
   */
  async getSyncStatus(uid: string): Promise<{ lastSynced: string }> {
    if (!uid) {
      console.warn('[cloudSyncService] getSyncStatus: No uid provided');
      return { lastSynced: new Date().toISOString() };
    }
    try {
      const res = await fetch(`/api/v1/sync/status?uid=${encodeURIComponent(uid)}`);
      if (!res.ok) throw new Error('Failed to fetch sync status');
      const data = await res.json();
      return { lastSynced: data.lastSynced || new Date().toISOString() };
    } catch (error) {
      console.error('[cloudSyncService] getSyncStatus failed:', error);
      throw error;
    }
  },
};
