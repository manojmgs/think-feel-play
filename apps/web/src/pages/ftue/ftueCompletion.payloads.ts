/**
 * Pure FTUE completion payload builders (no React/browser APIs).
 *
 * Shared by the local-sync queue and the backend completion call so the
 * parent-name and parent-settings shaping stays DRY and testable.
 */

import type { FTUEState } from '@/components/ftue';
import { FtueRole } from '@/components/ftue/ftue.constants';
import type { FtueSyncPayload } from '@/services/storage/ftueSyncStore';

export interface FtueChildProfilePayload {
  name: string;
  avatar: string;
  age: number;
  dob?: string;
  language: string;
}

export interface FtueParentSettingsPayload {
  screenTimeLimit: number;
  ageAppropriateOnly: boolean;
  allowCompetitive: boolean;
  allowSocial: boolean;
}

/** Build the child-profile payload for parent FTUE, or undefined when not applicable. */
export function buildChildProfilePayload(state: FTUEState): FtueChildProfilePayload | undefined {
  if (state.role !== FtueRole.Parent) {
    return undefined;
  }

  const explicitName = state.avatar?.name?.trim() ?? '';
  if (!explicitName) {
    return undefined;
  }

  return {
    name: explicitName,
    avatar: state.avatar?.emoji || '🧒',
    age: state.age || 6,
    dob: state.childDob || undefined,
    language: state.language || 'en',
  };
}

/** Resolve the parent display name with deterministic fallbacks. */
export function resolveParentName(state: FTUEState, displayName?: string): string {
  return state.parentName || state.avatar?.name || displayName || 'Parent';
}

/** Map FTUE parent settings to the transport shape, or undefined when absent. */
export function mapParentSettings(state: FTUEState): FtueParentSettingsPayload | undefined {
  if (!state.parentSettings) {
    return undefined;
  }
  return {
    screenTimeLimit: state.parentSettings.screenTimeLimit,
    ageAppropriateOnly: state.parentSettings.ageAppropriateOnly,
    allowCompetitive: state.parentSettings.allowCompetitive,
    allowSocial: state.parentSettings.allowSocial,
  };
}

/** Build the offline sync payload queued when completion happens locally. */
export function buildSyncPayload(state: FTUEState, displayName?: string): FtueSyncPayload {
  return {
    role: state.role || FtueRole.Parent,
    parentName: resolveParentName(state, displayName),
    parentEmail: state.parentEmail || undefined,
    teacherEmail: state.teacherEmail || undefined,
    language: state.language || 'en',
    consentSettings: state.consentSettings
      ? (state.consentSettings as unknown as Record<string, unknown>)
      : undefined,
    parentSettings: mapParentSettings(state),
    childProfile: buildChildProfilePayload(state),
    completedAtIso: new Date().toISOString(),
  };
}
