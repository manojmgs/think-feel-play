import { APP_CONFIG } from '@/config/appConfig';
import { canStartSession, recordSeconds, remainingSeconds } from './playtimeLimit';

/**
 * Attempt to start a game safely for demo/guest flows.
 * Returns { allowed: boolean, message?: string }
 */
export function startGameSafe(gameId: string): { allowed: boolean; message?: string } {
  try {
    console.log('[gameStarter] requested start for', gameId);
    const guestJson = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
    const profileId = guestJson ? JSON.parse(guestJson).id : 'guest-1';

    if (!canStartSession(profileId)) {
      const rem = remainingSeconds(profileId);
      return { allowed: false, message: `Demo daily limit reached. ${Math.ceil(rem / 60)} minutes remaining.` };
    }

    // Record a small default chunk (e.g., 60s) now to reserve time
    recordSeconds(profileId, 60);
    return { allowed: true };
  } catch (e) {
    console.warn('startGameSafe failed', e);
    // If check fails, allow by default to avoid blocking UX
    return { allowed: true };
  }
}
