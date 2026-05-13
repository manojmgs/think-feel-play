import { AuthRole, AuthUserType, type UserProfile } from '../AuthCore';

export interface DemoMetadataSnapshot {
  isDemo?: boolean;
  localOnly?: boolean;
  demoEmail?: string;
}

export interface DemoCleanupDecisionInput {
  metadata: DemoMetadataSnapshot | null;
  currentEmail: string | null;
}

export interface LocalDemoPreservationInput extends DemoCleanupDecisionInput {
  sessionActive: boolean;
  ftueCompleted: boolean;
}

/** Create the anonymous profile used when auth is unavailable. */
export function createAnonymousProfile(id: string): UserProfile {
  return {
    id,
    role: AuthRole.Anonymous,
    userType: AuthUserType.Player,
  };
}

/**
 * Decide whether demo metadata should be removed for the current Firebase user.
 * Local-only demos without an email are preserved so offline FTUE can survive refresh.
 */
export function shouldClearDemoMetadataForCurrentUser(
  input: DemoCleanupDecisionInput,
): boolean {
  const { metadata, currentEmail } = input;

  if (!metadata?.isDemo) return true;
  if (metadata.localOnly === true && !currentEmail) return false;
  if (!metadata.demoEmail || !currentEmail) return true;
  return metadata.demoEmail !== currentEmail;
}

/**
 * Decide whether a local-only demo should survive sign-out and auth listener resets.
 */
export function shouldPreserveLocalDemoSession(
  input: LocalDemoPreservationInput,
): boolean {
  const { metadata, currentEmail, sessionActive, ftueCompleted } = input;

  if (!metadata?.isDemo || metadata.localOnly !== true) return false;
  if (currentEmail) return false;
  return sessionActive || ftueCompleted;
}

