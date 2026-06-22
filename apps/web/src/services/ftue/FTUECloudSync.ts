/**
 * FTUECloudSync — Cloud-first FTUE state management (Phase 3 refactored)
 *
 * Architecture:
 *  1. In-memory React state while unauthenticated
 *  2. Cloud via /api/ftue-<role> once authenticated
 *
 * Local draft persistence is intentionally disabled for authenticated FTUE.
 * The storage adapter remains only to clear legacy cached keys from older builds.
 */

import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { SupportedLanguage } from '@/contexts/i18n';

// ─── Domain Types ────────────────────────────────────────────────────────────

/** Canonical FTUE role values — kept in sync with FtueRole enum in ftue.constants.ts */
export type FTUERole = 'parent' | 'kid' | 'teacher';

/** FTUE state shape persisted in storage and synced to cloud. */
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
  /** Avatar configuration — persisted as opaque JSON blob */
  avatar_config?: Record<string, unknown>;

  // Teacher
  teacher_name?: string;
  teacher_email?: string;
  teacher_institution?: string;
  teacher_path?: 'school' | 'independent';
  school_code?: string;
}

/** Result of a sync operation. */
export interface SyncResult {
  success: boolean;
  source: 'database' | 'offline';
  queued?: boolean;
  error?: string;
}

// ─── Storage Key Constants (Enum — no magic strings) ────────────────────────

/** Legacy storage keys retained only for cleanup of old cached FTUE drafts. */
export enum FTUESyncStorageKey {
  QueueV1 = 'ftue_sync_queue_v1',
}

/** Legacy cache key for pre-cloud drafts. */
const cacheKey = (role: FTUERole): string => `ftue_state_${role}_v1`;

// ─── FTUECloudSync (SOLID-D: storage injected via IStoragePort) ──────────────

/**
 * Cloud-first FTUE state manager.
 *
 * Replace storage in tests:
 * ```ts
 * FTUECloudSync.setStorage(new InMemoryStorageAdapter());
 * ```
 */
export class FTUECloudSync {
  /** Injected storage port — default is BrowserLocalStorageAdapter singleton. */
  private static _storage: IStoragePort = browserStorage;

  /**
   * Swap the storage adapter (DI injection point — useful for tests / SSR).
   */
  static setStorage(storage: IStoragePort): void {
    FTUECloudSync._storage = storage;
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  /**
   * Save FTUE state to the cloud once the user is authenticated.
   * Unauthenticated sessions keep FTUE only in memory.
   */
  static async saveFTUEState(
    state: FTUEState,
    role: FTUERole,
    isAuthenticated: boolean,
    accessToken?: string,
  ): Promise<SyncResult> {
    if (!isAuthenticated || !accessToken) {
      FTUECloudSync._clearLegacyDraft(role);
      return { success: false, source: 'offline', error: 'Authentication required to persist FTUE.' };
    }

    return FTUECloudSync._syncToCloud(state, role, accessToken);
  }

  /**
   * Load FTUE state from the cloud only.
   * Unauthenticated sessions never hydrate from local draft storage.
   */
  static async loadFTUEState(
    role: FTUERole,
    isAuthenticated: boolean,
    accessToken?: string,
  ): Promise<FTUEState | null> {
    FTUECloudSync._clearLegacyDraft(role);

    if (!isAuthenticated || !accessToken) {
      return null;
    }

    return FTUECloudSync._loadFromCloud(role, accessToken);
  }

  /**
   * Retry queue disabled: FTUE drafts are cloud-only and are not queued locally.
   * Kept as a no-op so existing callers do not need a broader refactor.
   */
  static async retrySyncQueue(isAuthenticated: boolean, accessToken?: string): Promise<void> {
    void isAuthenticated;
    void accessToken;
    FTUECloudSync.clearQueue();
  }

  /**
   * Queueing disabled for cloud-only FTUE drafts.
   */
  static queueFTUESync(
    operation: 'create' | 'update' | 'delete',
    role: FTUERole,
    payload: FTUEState,
  ): void {
    void operation;
    void role;
    void payload;
    FTUECloudSync.clearQueue();
  }

  /** Clear legacy sync queue from older builds. */
  static clearQueue(): void {
    FTUECloudSync._storage.removeItem(FTUESyncStorageKey.QueueV1);
  }

  /** Queue status is always empty because local FTUE queuing is disabled. */
  static getQueueStatus(): { count: number; items: [] } {
    return { count: 0, items: [] };
  }

  // ─── Private Helpers (each ≤ 15 lines, CC ≤ 3) ────────────────────────────

  private static _clearLegacyDraft(role: FTUERole): void {
    try {
      FTUECloudSync._storage.removeItem(cacheKey(role));
    } catch (e) {
      console.warn('[FTUECloudSync] Failed to clear legacy draft:', e);
    }
  }

  private static async _syncToCloud(
    state: FTUEState,
    role: FTUERole,
    accessToken: string,
  ): Promise<SyncResult> {
    try {
      const response = await fetch(`/api/ftue-${role}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(state),
      });

      if (response.ok) {
        FTUECloudSync._clearLegacyDraft(role);
        FTUECloudSync.clearQueue();
        return { success: true, source: 'database' };
      }

      return {
        success: false,
        source: 'database',
        error: `FTUE ${role} save failed with status ${response.status}`,
      };
    } catch (error) {
      return { success: false, source: 'database', error: String(error) };
    }
  }

  private static async _loadFromCloud(
    role: FTUERole,
    accessToken: string,
  ): Promise<FTUEState | null> {
    try {
      const response = await fetch(`/api/ftue-${role}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (response.ok) {
        // API returns { state: FTUEState | null, source: string } — unwrap the envelope.
        const body = await response.json() as { state?: FTUEState | null; [k: string]: unknown };
        // Handle both wrapped format ({ state: {...} }) and legacy flat format.
        const ftueState = (typeof body === 'object' && 'state' in body) ? body.state ?? null : (body as unknown as FTUEState | null);
        return ftueState;
      }
      if (response.status === 404) return null;
    } catch (error) {
      console.warn('[FTUECloudSync] Network error fetching from cloud:', error);
    }
    return null;
  }
}

