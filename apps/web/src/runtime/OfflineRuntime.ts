/**
 * OfflineRuntime — Standardized offline-first behavior.
 *
 * Every module inherits offline capabilities automatically.
 * The runtime handles:
 *   - Network state monitoring
 *   - Optimistic writes (localStorage → IndexedDB → SyncQueue)
 *   - Session queue management (play offline, sync later)
 *   - Content pre-caching for offline play
 *   - Retry logic with exponential backoff
 *   - Resumable sessions (crash recovery)
 *
 * Write order (NEVER SKIP):
 *   1. localStorage (immediate, sync) — UI unblocked
 *   2. IndexedDB (async, durable) — survives refresh
 *   3. SyncQueue → Supabase (when online)
 *
 * @module @pequemente/runtime/OfflineRuntime
 */

import type { NetworkState, PendingAction } from './types';

// ─── OFFLINE CONTRACTS ────────────────────────────────────────────────────────

/** Configuration for offline behavior per module. */
export interface OfflineConfig {
  /** Can this module function fully offline? */
  readonly fullOffline: boolean;
  /** Which content must be pre-cached for offline play. */
  readonly requiredCache: readonly string[];
  /** Maximum number of offline sessions to queue before blocking. */
  readonly maxQueuedSessions: number;
  /** Whether to show a warning when going offline. */
  readonly showOfflineWarning: boolean;
}

/** Default offline config — used if module doesn't specify. */
export const DEFAULT_OFFLINE_CONFIG: OfflineConfig = {
  fullOffline: true,
  requiredCache: [],
  maxQueuedSessions: 10,
  showOfflineWarning: true,
};

// ─── WRITE ORDER ENFORCEMENT ──────────────────────────────────────────────────

/**
 * Optimistic write pipeline.
 *
 * This enforces the canonical write order:
 *   localStorage (sync) → IndexedDB (async) → SyncQueue (network)
 *
 * The UI is NEVER blocked on network writes.
 */
export interface WriteOperation<T = unknown> {
  readonly key: string;
  readonly data: T;
  readonly timestamp: number;
  readonly syncRequired: boolean;
}

/**
 * Create a write operation — the first step in the offline pipeline.
 * Pure factory function.
 */
export function createWriteOperation<T>(
  key: string,
  data: T,
  syncRequired: boolean = true,
): WriteOperation<T> {
  return {
    key,
    data,
    timestamp: Date.now(),
    syncRequired,
  };
}

// ─── RETRY LOGIC ──────────────────────────────────────────────────────────────

/** Exponential backoff configuration. */
export interface RetryConfig {
  readonly baseDelayMs: number;
  readonly maxDelayMs: number;
  readonly maxRetries: number;
  readonly backoffMultiplier: number;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  baseDelayMs: 1000,
  maxDelayMs: 60000,
  maxRetries: 5,
  backoffMultiplier: 2,
};

/**
 * Calculate the next retry delay using exponential backoff.
 * Pure function — no side effects.
 */
export function calculateRetryDelay(
  retryCount: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
): number {
  const delay = config.baseDelayMs * Math.pow(config.backoffMultiplier, retryCount);
  // Add jitter (±20%) to prevent thundering herd
  const jitter = delay * (0.8 + Math.random() * 0.4);
  return Math.min(jitter, config.maxDelayMs);
}

/**
 * Determine if a pending action should be retried.
 */
export function shouldRetry(action: PendingAction): boolean {
  return action.retryCount < action.maxRetries;
}

// ─── SESSION RESUMABILITY ─────────────────────────────────────────────────────

/** A snapshot of an in-progress session for crash recovery. */
export interface SessionSnapshot {
  readonly sessionId: string;
  readonly moduleId: string;
  readonly profileId: string;
  readonly phase: string;
  readonly questionIndex: number;
  readonly answers: readonly unknown[];
  readonly startedAt: number;
  readonly lastActiveAt: number;
}

/** Storage key pattern for session snapshots. */
export function sessionSnapshotKey(profileId: string, moduleId: string): string {
  return `pm_session_snapshot_${profileId}_${moduleId}`;
}

/**
 * Determine if a session snapshot is resumable.
 * Sessions older than 30 minutes are considered expired.
 */
export function isSessionResumable(snapshot: SessionSnapshot | null): boolean {
  if (!snapshot) return false;
  const MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes
  return Date.now() - snapshot.lastActiveAt < MAX_AGE_MS;
}

// ─── CONTENT PRE-CACHING ─────────────────────────────────────────────────────

/** Content cache entry. */
export interface CacheEntry {
  readonly key: string;
  readonly data: unknown;
  readonly cachedAt: number;
  readonly expiresAt: number;
}

/** Default cache TTL: 24 hours. */
export const DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Check if a cache entry is still valid.
 */
export function isCacheValid(entry: CacheEntry | null): boolean {
  if (!entry) return false;
  return Date.now() < entry.expiresAt;
}

// ─── SYNC QUEUE STATUS ────────────────────────────────────────────────────────

/** Summary of the current sync queue state. */
export interface SyncQueueStatus {
  readonly pendingCount: number;
  readonly failedCount: number;
  readonly lastSyncAt: number | null;
  readonly isProcessing: boolean;
  readonly networkState: NetworkState;
}

/**
 * Determine the user-facing sync status.
 */
export type SyncDisplayStatus = 'synced' | 'syncing' | 'pending' | 'failed' | 'offline';

export function getSyncDisplayStatus(status: SyncQueueStatus): SyncDisplayStatus {
  if (status.networkState === 'offline') return 'offline';
  if (status.isProcessing) return 'syncing';
  if (status.failedCount > 0) return 'failed';
  if (status.pendingCount > 0) return 'pending';
  return 'synced';
}
