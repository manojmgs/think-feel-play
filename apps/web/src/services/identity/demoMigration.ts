/**
 * Demo → Real User Migration Service
 *
 * When a demo user signs up for a real account, this service:
 * 1. Re-keys the IndexedDB profile from demo UID → real UID
 * 2. Re-keys all pending actions from demo UID → real UID
 * 3. Enqueues a MIGRATE_DEMO action for the server to reconcile
 *
 * The server must handle the MIGRATE_DEMO action by:
 * - Transferring any Firestore data from the demo UID to the real UID
 * - Merging session/mastery data
 * - Ignoring if already migrated (idempotent via clientActionId)
 */

import type { IOfflineProfileStore, OfflineProfile } from '@pequemente/shared/ports/IOfflineProfileStore';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';

/** Generate a UUID v4. */
function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface DemoMigrationResult {
  success: boolean;
  migratedProfile: boolean;
  migratedActionsCount: number;
  error?: string;
}

/**
 * Migrate a demo user to a real user.
 *
 * @param demoUid - The demo profile UID (e.g., `demo_kid_1712345678`)
 * @param realUid - The real Firebase UID
 * @param profileStore - IOfflineProfileStore instance
 * @param queue - IPendingActionsQueue instance
 */
export async function migrateDemoToReal(
  demoUid: string,
  realUid: string,
  profileStore: IOfflineProfileStore,
  queue: IPendingActionsQueue,
): Promise<DemoMigrationResult> {
  const result: DemoMigrationResult = {
    success: false,
    migratedProfile: false,
    migratedActionsCount: 0,
  };

  try {
    // 1. Re-key the profile
    const demoProfile = await profileStore.getById(demoUid);
    if (demoProfile) {
      const migratedProfile: OfflineProfile = {
        ...demoProfile,
        uid: realUid,
        updatedAt: Date.now(),
      };
      await profileStore.upsert(migratedProfile);
      await profileStore.delete(demoUid);
      result.migratedProfile = true;
    }

    // 2. Re-key all pending actions
    const migratedCount = await queue.migrateUid(demoUid, realUid);
    result.migratedActionsCount = migratedCount;

    // 3. Enqueue a MIGRATE_DEMO action for server reconciliation
    const migrateAction: PendingAction = {
      id: uuid(),
      type: 'MIGRATE_DEMO',
      payload: {
        uid: realUid,
        previousUid: demoUid,
        migratedAt: Date.now(),
      },
      createdAt: Date.now(),
      retryCount: 0,
      originUid: realUid,
    };
    await queue.enqueue(migrateAction);

    // 4. Also update localStorage references if they exist
    try {
      const currentProfileId = localStorage.getItem('pequemente_current_profile_id');
      if (currentProfileId === demoUid) {
        localStorage.setItem('pequemente_current_profile_id', realUid);
      }
    } catch {
      // localStorage blocked — ignore
    }

    result.success = true;
    console.info('[demoMigration] Successfully migrated', demoUid, '→', realUid, result);
  } catch (e) {
    result.error = e instanceof Error ? e.message : 'Unknown migration error';
    console.warn('[demoMigration] Migration failed', e);
  }

  return result;
}

