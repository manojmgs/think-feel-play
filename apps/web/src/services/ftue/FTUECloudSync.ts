/**
 * FTUECloudSync - Cloud-first FTUE state management
 *
 * Architecture:
 * - Database-first: saves to DB immediately when possible
 * - Offline-safe: falls back to localStorage + retry queue
 * - Eventual consistency: ensures data reaches DB eventually
 * - Works for all personas: parent, kid, teacher
 */

import { SupportedLanguage } from '@/contexts/i18n';

export interface FTUEState {
  // Common
  language: SupportedLanguage;
  age_group?: string;
  completed_at?: string;

  // Parent
  parent_email?: string;
  parent_name?: string;
  parent_pin_set?: boolean;
  parent_consent_version?: string;

  // Kid
  kid_name?: string;
  kid_age?: number;
  avatar_config?: any;

  // Teacher
  teacher_name?: string;
  teacher_email?: string;
  teacher_institution?: string;
  teacher_path?: 'school' | 'independent';
  school_code?: string;
}

export type FTUERole = 'parent' | 'kid' | 'teacher';

interface SyncResult {
  success: boolean;
  source: 'database' | 'localStorage' | 'offline';
  queued?: boolean;
  error?: string;
}

const CACHE_KEY = (role: FTUERole) => `ftue_state_${role}_v1`;
const QUEUE_KEY = 'ftue_sync_queue_v1';

export class FTUECloudSync {
  /**
   * Save FTUE state to database (or queue if offline)
   * Works for ALL personas: parent, kid, teacher
   */
  static async saveFTUEState(
    state: FTUEState,
    role: FTUERole,
    isAuthenticated: boolean
  ): Promise<SyncResult> {
    console.log(`[FTUECloudSync] Saving ${role} FTUE state. Auth:`, isAuthenticated);

    // 1. Always save to localStorage first (instant, offline-safe)
    try {
      localStorage.setItem(CACHE_KEY(role), JSON.stringify({
        ...state,
        cached_at: Date.now(),
        sync_status: isAuthenticated ? 'pending' : 'offline'
      }));
      console.log(`[FTUECloudSync] Cached to localStorage: ${role}`);
    } catch (e) {
      console.warn(`[FTUECloudSync] Failed to cache to localStorage:`, e);
    }

    // 2. If authenticated, try cloud sync
    if (isAuthenticated) {
      try {
        const response = await fetch(`/api/ftue-${role}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        });

        if (response.ok) {
          const data = await response.json() as { id?: string };
          console.log(`[FTUECloudSync] Synced to DB: ${role}`);
          // Update cache to mark as synced
          localStorage.setItem(CACHE_KEY(role), JSON.stringify({
            ...state,
            cached_at: Date.now(),
            sync_status: 'synced'
          }));
          return { success: true, source: 'database' };
        } else {
          console.warn(`[FTUECloudSync] DB sync failed: ${response.status}`);
          // Queue for retry
          await this.queueFTUESync('update', role, state);
          return { success: false, source: 'localStorage', queued: true };
        }
      } catch (error) {
        console.warn(`[FTUECloudSync] Network error saving to DB:`, error);
        // Queue for retry
        await this.queueFTUESync('update', role, state);
        return { success: false, source: 'localStorage', queued: true };
      }
    }

    return { success: false, source: 'localStorage' };
  }

  /**
   * Fetch FTUE state from database (with fallback to localStorage)
   * Online-first: prefers DB when authenticated
   */
  static async loadFTUEState(
    role: FTUERole,
    isAuthenticated: boolean
  ): Promise<FTUEState | null> {
    console.log(`[FTUECloudSync] Loading ${role} FTUE state. Auth:`, isAuthenticated);

    // Try database first (if authenticated)
    if (isAuthenticated) {
      try {
        const response = await fetch(`/api/ftue-${role}`, { method: 'GET' });
        if (response.ok) {
          const data = await response.json() as FTUEState;
          console.log(`[FTUECloudSync] Loaded from DB: ${role}`);

          // Cache the DB result locally
          localStorage.setItem(CACHE_KEY(role), JSON.stringify({
            ...data,
            cached_at: Date.now(),
            sync_status: 'synced'
          }));

          return data;
        } else if (response.status === 404) {
          console.log(`[FTUECloudSync] No existing ${role} FTUE state in DB`);
          return null;
        } else {
          console.warn(`[FTUECloudSync] DB fetch failed: ${response.status}`);
        }
      } catch (error) {
        console.warn(`[FTUECloudSync] Network error fetching from DB:`, error);
      }
    }

    // Fallback to localStorage cache
    try {
      const cached = localStorage.getItem(CACHE_KEY(role));
      if (cached) {
        const { cached_at, sync_status, ...state } = JSON.parse(cached) as any;
        console.log(`[FTUECloudSync] Using cached ${role} FTUE state (status: ${sync_status})`);
        return state as FTUEState;
      }
    } catch (e) {
      console.warn(`[FTUECloudSync] Failed to read cache:`, e);
    }

    console.log(`[FTUECloudSync] No FTUE state found for ${role}`);
    return null;
  }

  /**
   * Retry all pending FTUE syncs (call when user authenticates)
   */
  static async retrySyncQueue(isAuthenticated: boolean): Promise<void> {
    if (!isAuthenticated) return;

    try {
      const queue = this.getQueue();
      if (queue.length === 0) return;

      console.log(`[FTUECloudSync] Retrying sync queue: ${queue.length} items`);

      const completedIds: string[] = [];

      for (const item of queue) {
        try {
          const response = await fetch(`/api/ftue-${item.role}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item.payload)
          });

          if (response.ok) {
            console.log(`[FTUECloudSync] Synced queued ${item.role} FTUE state`);
            completedIds.push(item.id);
          } else {
            console.warn(`[FTUECloudSync] Sync retry failed for ${item.role}: ${response.status}`);
            // Update retry count and next retry time
            this.updateQueueItem(item.id, { retry_count: item.retry_count + 1 });
          }
        } catch (error) {
          console.warn(`[FTUECloudSync] Error retrying sync:`, error);
          // Update retry count
          this.updateQueueItem(item.id, { retry_count: item.retry_count + 1 });
        }
      }

      // Remove completed items
      this.removeFromQueue(completedIds);
    } catch (e) {
      console.warn(`[FTUECloudSync] Error processing sync queue:`, e);
    }
  }

  /**
   * Queue an FTUE sync for later (when offline or API fails)
   */
  static async queueFTUESync(
    operation: 'create' | 'update' | 'delete',
    role: FTUERole,
    payload: FTUEState
  ): Promise<void> {
    try {
      const queue = this.getQueue();

      // Check if already queued for this role
      const existingIndex = queue.findIndex(q => q.role === role);

      const item = {
        id: `${role}_${Date.now()}`,
        role,
        operation,
        payload,
        timestamp: Date.now(),
        retry_count: 0
      };

      if (existingIndex >= 0) {
        queue[existingIndex] = item; // Update existing
      } else {
        queue.push(item); // Add new
      }

      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      console.log(`[FTUECloudSync] Queued FTUE sync for ${role}`);
    } catch (e) {
      console.warn(`[FTUECloudSync] Failed to queue FTUE sync:`, e);
    }
  }

  /**
   * Get all pending syncs from queue
   */
  private static getQueue(): Array<{
    id: string;
    role: FTUERole;
    operation: string;
    payload: FTUEState;
    timestamp: number;
    retry_count: number;
  }> {
    try {
      const queue = localStorage.getItem(QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (e) {
      console.warn(`[FTUECloudSync] Failed to read sync queue:`, e);
      return [];
    }
  }

  /**
   * Update a queue item (e.g., increment retry count)
   */
  private static updateQueueItem(
    id: string,
    updates: Record<string, any>
  ): void {
    try {
      const queue = this.getQueue();
      const index = queue.findIndex(q => q.id === id);
      if (index >= 0) {
        queue[index] = { ...queue[index], ...updates };
        localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      }
    } catch (e) {
      console.warn(`[FTUECloudSync] Failed to update queue item:`, e);
    }
  }

  /**
   * Remove completed items from queue
   */
  private static removeFromQueue(ids: string[]): void {
    try {
      let queue = this.getQueue();
      queue = queue.filter(q => !ids.includes(q.id));
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      console.log(`[FTUECloudSync] Removed ${ids.length} items from queue`);
    } catch (e) {
      console.warn(`[FTUECloudSync] Failed to remove from queue:`, e);
    }
  }

  /**
   * Clear sync queue (for testing)
   */
  static clearQueue(): void {
    localStorage.removeItem(QUEUE_KEY);
    console.log(`[FTUECloudSync] Cleared sync queue`);
  }

  /**
   * Get queue status (debugging)
   */
  static getQueueStatus(): { count: number; items: any[] } {
    const queue = this.getQueue();
    return {
      count: queue.length,
      items: queue
    };
  }
}

