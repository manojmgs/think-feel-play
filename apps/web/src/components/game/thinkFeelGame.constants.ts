import { APP_CONFIG } from '@/config/appConfig';

/**
 * Storage and fallback constants used by the Think & Feel game shell.
 */
export const THINK_FEEL_GAME_CONSTANTS = {
  demoContinueToModesKey: 'pequemente_demo_continue_to_modes',
  demoMetadataKey: 'pequemente_demo_metadata',
  firstSessionDonePrefix: 'pequemente_first_session_done:',
  defaultGuestProfileId: 'guest-1',
  defaultSecondPlayerName: 'Player 2',
  defaultGuestPlayerName: 'Guest',
  defaultLocalProfileKey: APP_CONFIG.GUEST_PROFILE_KEY,
} as const;

/**
 * Builds the persistent first-session completion key for a profile.
 */
export function buildFirstSessionDoneKey(profileId?: string): string {
  return `${THINK_FEEL_GAME_CONSTANTS.firstSessionDonePrefix}${String(profileId ?? '')}`;
}

