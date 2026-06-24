/**
 * Erasure retention policy (GDPR Art. 17).
 *
 * A soft-deleted account is retained for a fixed grace period so the parent can
 * cancel an accidental deletion, then it becomes eligible for automated hard
 * purge. These pure helpers are shared by the scheduled purge job's tests and
 * by the UI that explains the grace window to parents.
 *
 * @module erasure/retention
 */

/** Grace period before a soft-deleted account is permanently purged. */
export const ERASURE_GRACE_PERIOD_HOURS = 72;

const MS_PER_HOUR = 60 * 60 * 1000;

/**
 * The cutoff instant: records soft-deleted at or before this are purge-eligible.
 * Equals `now - ERASURE_GRACE_PERIOD_HOURS`.
 */
export function computePurgeCutoff(now: Date): Date {
  return new Date(now.getTime() - ERASURE_GRACE_PERIOD_HOURS * MS_PER_HOUR);
}

/**
 * The instant a record soft-deleted at `deletedAt` becomes purge-eligible.
 * Equals `deletedAt + ERASURE_GRACE_PERIOD_HOURS`.
 */
export function computeScheduledPurgeAt(deletedAt: Date): Date {
  return new Date(deletedAt.getTime() + ERASURE_GRACE_PERIOD_HOURS * MS_PER_HOUR);
}

/**
 * True when a record soft-deleted at `deletedAt` may be permanently purged as
 * of `now` (i.e. the grace period has fully elapsed).
 */
export function isPurgeEligible(deletedAt: string | Date, now: Date): boolean {
  const deletedDate = typeof deletedAt === 'string' ? new Date(deletedAt) : deletedAt;
  if (Number.isNaN(deletedDate.getTime())) return false;
  return deletedDate.getTime() <= computePurgeCutoff(now).getTime();
}
