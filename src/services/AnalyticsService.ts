// filepath: c:\Users\Manoj.Singh\IdeaProjects\think-feel-play\src\services\AnalyticsService.ts
import { db } from '@/config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { featureFlags } from '@/config/featureFlags';

interface LogData {
  event: string;
  details?: any;
  userId?: string;
  emailOrPhone?: string;
  displayName?: string; // optional display name to show in dashboard
}

interface GameDetails {
  gameId?: string;
  startTimestamp?: number; // ms since epoch
  endTimestamp?: number;   // ms since epoch
  timeSpentSeconds?: number;
  [key: string]: any;
}

const ANALYTICS_ENDPOINT = 'http://localhost:4000/api/log';

// Essential events that are always logged when firebaseLogging is enabled
const ESSENTIAL_EVENTS = new Set([
  'GAME_START',
  'GAME_COMPLETE',
  'PROFILE_CREATED',
  'PROFILE_DELETED',
  'PROFILE_SYNCED',
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
  'LOGOUT',
  'PAYMENT_SUCCESS',
  'PAYMENT_FAILED',
  'ERROR',
  'AUTH_ERROR',
]);

/**
 * Check if an event should be logged to Firestore
 * - If firebaseLogging is disabled, nothing is logged
 * - Essential events are always logged when firebaseLogging is enabled
 * - Other events require analyticsVerbose to be true
 */
function shouldLogToFirestore(eventName: string): boolean {
  // Master switch - if disabled, no Firestore logging
  if (!featureFlags.firebaseLogging) {
    return false;
  }

  // Essential events are always logged when master switch is on
  if (ESSENTIAL_EVENTS.has(eventName)) {
    return true;
  }

  // Non-essential events require verbose mode
  return featureFlags.analyticsVerbose;
}

export const AnalyticsService = {

  async trackEvent(eventName: string, data: Partial<LogData> & { meta?: any } = {}) {
    // 1. Gather lightweight Metadata (no IP/geo lookup on client anymore)
    const meta: any = {
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      screen: typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : null,
      language: typeof navigator !== 'undefined' ? navigator.language : null,
      platform: typeof navigator !== 'undefined' ? navigator.platform : null,
      // IP and geo will be resolved on the server to avoid client-side rate-limits and privacy issues
      deviceType: typeof navigator !== 'undefined' ? (/Mobi|Android/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop') : 'Unknown'
    };

    // Merge any caller-provided meta (but keep client's as the base)
    const mergedMeta = { ...meta, ...(data.meta || {}) };

    // 2. Prepare Payload
    const payload = {
      event: eventName,
      userId: data.userId || 'anonymous',
      emailOrPhone: data.emailOrPhone,
      displayName: data.displayName,
      details: data.details || {},
      meta: mergedMeta,
      timestamp: Date.now()
    };

    // 3. Send (Fire and Forget) to local API
    try {
      // Keep console log for local debugging
      console.log(`[Analytics] Sending ${eventName} for ${data.displayName || data.emailOrPhone || 'anon'}`);

      // Also log to Firestore if db is available AND logging is enabled for this event
      try {
         // Only log to Firestore if the feature flag allows it
         if (db && shouldLogToFirestore(eventName)) {
             addDoc(collection(db, 'analytics'), {
                 ...payload,
                 serverTimestamp: serverTimestamp()
             }).catch(e => console.warn("Firestore analytics write failed", e));
         }
      } catch (err) {
         // ignore firestore init errors if any
      }

      // Check if we are in a browser environment to avoid "network error" spam in non-server contexts
      // Also handle the 404 from the local API endpoint gracefully
      if (typeof window !== 'undefined') {
          // Only attempt fetch if we actually have a backend listening, which we might not in this client-only demo
          // The error "POST http://localhost:4000/api/log 404" suggests the endpoint doesn't exist.
          // We should rely on Firestore for analytics or suppress the fetch error if it's just a placeholder.

          /*
          await fetch(ANALYTICS_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          */
          // Commenting out the fetch call to localhost:4000 to prevent 404 errors as requested.
          // Real analytics are flowing to Firestore.
      }
    } catch (e) {
      console.error('[Analytics] Failed to send event:', e);
    }
  },

  /**
   * Start tracking a game session.
   * Returns the generated startTimestamp (ms) so callers can persist it if needed.
   * Also stores the start timestamp in sessionStorage under a key so trackGameComplete can find it.
   */
  async trackGameStart(params: { userId?: string; emailOrPhone?: string; displayName?: string; gameId?: string; meta?: any } = {}) {
    const startTimestamp = Date.now();
    const details: GameDetails = { gameId: params.gameId, startTimestamp };

    // Persist start timestamp in sessionStorage so a page refresh won't lose it.
    try {
      if (typeof sessionStorage !== 'undefined') {
        const key = `gameStart:${params.gameId || 'default'}`;
        sessionStorage.setItem(key, String(startTimestamp));
      }
    } catch (e) {
      // Ignore sessionStorage errors
    }

    await this.trackEvent('GAME_START', {
      userId: params.userId,
      emailOrPhone: params.emailOrPhone,
      displayName: params.displayName,
      details,
      meta: params.meta
    });

    return startTimestamp;
  },

  /**
   * Complete tracking a game session. Accepts an optional startTimestamp (ms). If not provided
   * it will try to read the start from sessionStorage (key: gameStart:<gameId>). The payload
   * will include startTimestamp, endTimestamp and timeSpentSeconds for precise aggregation on server.
   */
  async trackGameComplete(params: { userId?: string; emailOrPhone?: string; displayName?: string; gameId?: string; startTimestamp?: number; meta?: any; details?: any } = {}) {
    const endTimestamp = Date.now();
    let startTimestamp = params.startTimestamp || null;

    // Try to read persisted start if caller didn't provide one
    try {
      if (!startTimestamp && typeof sessionStorage !== 'undefined') {
        const key = `gameStart:${params.gameId || 'default'}`;
        const val = sessionStorage.getItem(key);
        if (val) startTimestamp = Number(val);
        // remove it after reading so future sessions aren't mixed
        sessionStorage.removeItem(key);
      }
    } catch (e) {
      // ignore sessionStorage errors
    }

    let timeSpentSeconds: number | undefined;
    if (startTimestamp && !isNaN(startTimestamp)) {
      timeSpentSeconds = Math.max(0, Math.round((endTimestamp - startTimestamp) / 1000));
    } else if (params.details && typeof params.details.timeSpentSeconds === 'number') {
      timeSpentSeconds = params.details.timeSpentSeconds;
    }

    const details: GameDetails = {
      gameId: params.gameId,
      startTimestamp: startTimestamp || undefined,
      endTimestamp,
      timeSpentSeconds,
      ...(params.details || {})
    };

    await this.trackEvent('GAME_COMPLETE', {
      userId: params.userId,
      emailOrPhone: params.emailOrPhone,
      displayName: params.displayName,
      details,
      meta: params.meta
    });

    return { startTimestamp, endTimestamp, timeSpentSeconds };
  }
};

export default AnalyticsService;

/*
Notes / Next steps:
- For accurate geo and IP data we resolve the client's IP on the server side (mock-server does this). This avoids client-side rate limits and keeps API keys/secrets safe.
- The server expects callers to include precise timestamps when they want duration measured; the helpers above include start/end and derived timeSpentSeconds.
- For Firebase integration later: replace the POST to ANALYTICS_ENDPOINT with a call to a Firebase Cloud Function, or write to Firestore directly. Keep the same payload shape (event, userId, details, meta) so the server-side aggregation logic remains unchanged.
- The sessionStorage-based start timestamp is a convenience to survive page reloads; in a multi-tab environment you may want to include per-tab session ids.
*/
