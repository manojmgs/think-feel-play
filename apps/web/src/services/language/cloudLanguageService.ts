/**
 * cloudLanguageService - Online-first language persistence
 *
 * Strategy:
 * 1. Try to fetch from DB via API
 * 2. Fall back to localStorage if DB unavailable
 * 3. When setting language, try DB first, then localStorage as backup
 * 4. Track pending syncs for offline scenarios
 */

import { SupportedLanguage } from '@/contexts/i18n';

const LANGUAGE_SYNC_QUEUE_KEY = 'pequemente_language_sync_queue_v1';
const LANGUAGE_CACHE_KEY = 'pequemente_language_cache_v1';

interface LanguageSyncQueueItem {
  language: SupportedLanguage;
  timestamp: number;
}

function authHeaders(accessToken?: string): HeadersInit {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

export class CloudLanguageService {
  /**
   * Fetch language preference from DB, with localStorage fallback
   * Online-first: try API → fallback to localStorage cache
   */
  static async getLanguagePreference(isAuthenticated: boolean, accessToken?: string): Promise<SupportedLanguage> {
    console.log('[CloudLanguageService] Fetching language preference. Authenticated:', isAuthenticated);

    // Only try DB if user is authenticated
    if (isAuthenticated && accessToken) {
      try {
        const response = await fetch('/api/user-preferences?route=language', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json', ...authHeaders(accessToken) },
        });

        if (response.ok) {
          const data = (await response.json()) as { language: SupportedLanguage; source: string };
          console.log(`[CloudLanguageService] Fetched from DB: ${data.language}`);
          // Cache the DB result locally
          localStorage.setItem(LANGUAGE_CACHE_KEY, JSON.stringify({
            language: data.language,
            source: 'database',
            timestamp: Date.now()
          }));
          return data.language;
        } else {
          console.warn('[CloudLanguageService] DB fetch failed:', response.status);
        }
      } catch (error) {
        console.warn('[CloudLanguageService] Network error fetching language:', error);
        // Fall through to localStorage fallback
      }
    }

    // Fallback: read from localStorage
    try {
      const cached = localStorage.getItem(LANGUAGE_CACHE_KEY);
      if (cached) {
        const { language } = JSON.parse(cached) as { language: SupportedLanguage };
        console.log(`[CloudLanguageService] Using cached language: ${language}`);
        return language;
      }
    } catch (e) {
      console.warn('[CloudLanguageService] Failed to read cache:', e);
    }

    console.log('[CloudLanguageService] No preference found, defaulting to en');
    return 'en';
  }

  /**
   * Save language preference: try DB first, then localStorage
   * Returns true if DB save successful, false if fallback to localStorage
   */
  static async setLanguagePreference(
    language: SupportedLanguage,
    isAuthenticated: boolean,
    accessToken?: string,
  ): Promise<boolean> {
    console.log(`[CloudLanguageService] Saving language: ${language}, authenticated: ${isAuthenticated}`);

    // Always save to localStorage as fallback
    try {
      localStorage.setItem(LANGUAGE_CACHE_KEY, JSON.stringify({
        language,
        source: isAuthenticated ? 'pending' : 'local',
        timestamp: Date.now()
      }));
      console.log(`[CloudLanguageService] Saved to localStorage: ${language}`);
    } catch (e) {
      console.warn('[CloudLanguageService] Failed to save to localStorage:', e);
    }

    // If authenticated, try to sync to DB
    if (isAuthenticated && !accessToken) {
      this.queueLanguageSync(language);
      return false;
    }

    if (isAuthenticated && accessToken) {
      try {
        const response = await fetch('/api/user-preferences?route=language', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders(accessToken) },
          body: JSON.stringify({ language }),
        });

        if (response.ok) {
          const data = (await response.json()) as { language: SupportedLanguage; saved: boolean };
          console.log(`[CloudLanguageService] Synced to DB: ${data.language}`);
          // Update cache to mark as synced
          localStorage.setItem(LANGUAGE_CACHE_KEY, JSON.stringify({
            language: data.language,
            source: 'database',
            timestamp: Date.now()
          }));
          return true;
        } else {
          console.warn('[CloudLanguageService] DB save failed:', response.status);
          // Queue for later sync
          this.queueLanguageSync(language);
          return false;
        }
      } catch (error) {
        console.warn('[CloudLanguageService] Network error saving to DB:', error);
        // Queue for later sync
        this.queueLanguageSync(language);
        return false;
      }
    }

    return false;
  }

  /**
   * Queue a language sync for when user comes back online
   */
  static queueLanguageSync(language: SupportedLanguage): void {
    try {
      const queue: LanguageSyncQueueItem[] = JSON.parse(
        localStorage.getItem(LANGUAGE_SYNC_QUEUE_KEY) || '[]'
      );
      queue.push({ language, timestamp: Date.now() });
      localStorage.setItem(LANGUAGE_SYNC_QUEUE_KEY, JSON.stringify(queue));
      console.log('[CloudLanguageService] Queued language sync:', language);
    } catch (e) {
      console.warn('[CloudLanguageService] Failed to queue sync:', e);
    }
  }

  /**
   * Retry pending language syncs (call on auth or periodic intervals)
   */
  static async retrySyncQueue(isAuthenticated: boolean, accessToken?: string): Promise<void> {
    if (!isAuthenticated || !accessToken) return;

    try {
      const queue: LanguageSyncQueueItem[] = JSON.parse(
        localStorage.getItem(LANGUAGE_SYNC_QUEUE_KEY) || '[]'
      );

      if (queue.length === 0) return;

      console.log('[CloudLanguageService] Retrying sync queue:', queue.length, 'items');

      for (const item of queue) {
        try {
          const response = await fetch('/api/user-preferences?route=language', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders(accessToken) },
            body: JSON.stringify({ language: item.language }),
          });

          if (response.ok) {
            console.log('[CloudLanguageService] Synced queued item:', item.language);
            // Remove from queue
            const updated = queue.filter(q => q.timestamp !== item.timestamp);
            localStorage.setItem(LANGUAGE_SYNC_QUEUE_KEY, JSON.stringify(updated));
          }
        } catch (error) {
          console.warn('[CloudLanguageService] Failed to sync queued item:', error);
          // Stop on first error, will retry later
          break;
        }
      }
    } catch (e) {
      console.warn('[CloudLanguageService] Error processing sync queue:', e);
    }
  }

  /**
   * Clear sync queue (for testing or manual reset)
   */
  static clearSyncQueue(): void {
    localStorage.removeItem(LANGUAGE_SYNC_QUEUE_KEY);
    console.log('[CloudLanguageService] Cleared sync queue');
  }
}

