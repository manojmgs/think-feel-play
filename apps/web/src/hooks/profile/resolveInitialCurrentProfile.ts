/**
 * Resolve the best initial child profile selection for the current device.
 */
import type { PlayerProfile } from './types';

export interface InitialCurrentProfileSelectionInput {
  profiles: PlayerProfile[];
  deviceId: string;
  forcedId?: string | null;
}

export interface InitialCurrentProfileSelectionResult {
  selectedProfile: PlayerProfile | null;
  shouldClearForcedId: boolean;
}

/**
 * Prefer an explicit stored profile id, then the current device profile,
 * and finally the first available child profile.
 */
export function resolveInitialCurrentProfile(
  input: InitialCurrentProfileSelectionInput,
): InitialCurrentProfileSelectionResult {
  const { profiles, deviceId, forcedId } = input;

  if (profiles.length === 0) {
    return {
      selectedProfile: null,
      shouldClearForcedId: false,
    };
  }

  if (forcedId) {
    const forcedProfile = profiles.find(
      (profile) => String(profile.id) === String(forcedId) || String(profile.serverId) === String(forcedId),
    );

    if (forcedProfile) {
      return {
        selectedProfile: forcedProfile,
        shouldClearForcedId: false,
      };
    }
  }

  const deviceProfile = profiles.find((profile) => profile.deviceId === deviceId);
  if (deviceProfile) {
    return {
      selectedProfile: deviceProfile,
      shouldClearForcedId: Boolean(forcedId),
    };
  }

  return {
    selectedProfile: profiles[0] ?? null,
    shouldClearForcedId: Boolean(forcedId),
  };
}

