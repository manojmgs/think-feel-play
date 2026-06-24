/**
 * Data-subject rights and erasure request types (GDPR Chapter 3).
 *
 * Pure types only.
 *
 * @module erasure/types
 */

/** GDPR data-subject rights the platform supports. */
export enum DataSubjectRight {
  Access = 'access', // Art. 15
  Rectification = 'rectification', // Art. 16
  Erasure = 'erasure', // Art. 17 ("right to be forgotten")
  Portability = 'portability', // Art. 20
  Restriction = 'restriction', // Art. 18
  Objection = 'objection', // Art. 21
  WithdrawConsent = 'withdraw_consent', // Art. 7(3)
}

/** Lifecycle status of an erasure (deletion) request. */
export type DeletionRequestStatus = 'pending' | 'purged' | 'cancelled';

/** A parent's request to erase their account and all child data. */
export interface DeletionRequest {
  id: string;
  authUserId: string;
  /** Owning user_profiles row id, when known. */
  profileId?: string;
  requestedAt: string;
  /** When the hard purge becomes eligible (requestedAt + grace period). */
  scheduledPurgeAt: string;
  status: DeletionRequestStatus;
  completedAt?: string;
  reason?: string;
}
