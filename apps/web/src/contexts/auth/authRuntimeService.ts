/**
 * Shared runtime helpers for auth context orchestration.
 */

import { clearDemoSessionState } from '@/components/ftue/ftueState';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import type { IPendingActionsQueue, PendingAction } from '@pequemente/shared/ports/IPendingActionsQueue';
import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';
import { TOKENS } from '@/tokens';
import type { SubscriptionStatus, UserProfile } from '../AuthCore';
import { generateUserId } from './StorageService';
import type { DemoMetadataSnapshot } from './authSessionPolicy';

/** Storage key used for the cached auth profile. */
export const AUTH_STORAGE_KEY = 'userProfile';
/** Storage key used for subscription cache snapshots. */
export const SUBSCRIPTION_STATUS_KEY = 'subscriptionStatusCache_v1';
const DEMO_METADATA_KEY = 'pequemente_demo_metadata';
const FTUE_COMPLETED_KEY = 'pequemente_ftue_completed';
const DEMO_SESSION_ACTIVE_KEY = 'pequemente_demo_session_active';

/**
 * Generate a fallback identifier for local-only auth work.
 */
export function generateFallbackId(): string {
  return generateUserId();
}

/**
 * Resolve the app storage port, falling back to browser storage during bootstrap.
 */
export function getStoragePort(): IStoragePort {
  try {
    return ServiceContainer.resolve<IStoragePort>(TOKENS.Storage);
  } catch {
    return browserStorage;
  }
}

/**
 * Enqueue an auth-related offline action when immediate persistence is unavailable.
 */
export function enqueueOfflineAction(
  type: PendingAction['type'],
  payload: Record<string, unknown>,
  originUid?: string,
): void {
  try {
    const queue = ServiceContainer.resolve<IPendingActionsQueue>(TOKENS.PendingActionsQueue);
    if (!queue.isAvailable()) {
      return;
    }

    void queue.enqueue({
      id: generateFallbackId(),
      type,
      payload,
      createdAt: Date.now(),
      retryCount: 0,
      originUid,
    });
  } catch {
    // DI may not be ready during early boot; ignore and keep auth responsive.
  }
}

/**
 * Read and parse a JSON payload from the storage port.
 */
export function readJsonStorage<T>(key: string): T | null {
  try {
    const raw = getStoragePort().getItem(key);
    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Load the last stored authenticated profile snapshot.
 */
export function loadStoredUserProfile(): UserProfile | null {
  return readJsonStorage<UserProfile>(AUTH_STORAGE_KEY);
}

/**
 * Load the cached subscription status for the given user.
 */
export function loadCachedSubscriptionStatus(userId: string): SubscriptionStatus | null {
  const parsed = readJsonStorage<{ userId: string; status: SubscriptionStatus }>(SUBSCRIPTION_STATUS_KEY);
  if (!parsed || parsed.userId !== userId) {
    return null;
  }

  return parsed.status;
}

/**
 * Cache the latest subscription status for fast session restore.
 */
export function cacheSubscriptionStatus(userId: string, status: SubscriptionStatus): void {
  try {
    getStoragePort().setItem(
      SUBSCRIPTION_STATUS_KEY,
      JSON.stringify({ userId, status, ts: Date.now() }),
    );
  } catch {
    // ignore storage errors to keep auth non-blocking
  }
}

/**
 * Read demo session metadata used by FTUE/auth restoration logic.
 */
export function readDemoMetadata(): DemoMetadataSnapshot | null {
  return readJsonStorage<DemoMetadataSnapshot>(DEMO_METADATA_KEY);
}

/**
 * Clear demo session storage artifacts.
 */
export function clearDemoSessionStorageIfNeeded(): void {
  clearDemoSessionState();
}

/**
 * Whether FTUE was completed locally.
 */
export function isFtueCompleted(): boolean {
  return getStoragePort().getItem(FTUE_COMPLETED_KEY) === 'true';
}

/**
 * Whether a local demo session is currently flagged as active.
 */
export function isDemoSessionActive(): boolean {
  try {
    return sessionStorage.getItem(DEMO_SESSION_ACTIVE_KEY) === 'true';
  } catch {
    return false;
  }
}

