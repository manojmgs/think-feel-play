/**
 * ConsentCloudSync - Cloud-first consent management
 *
 * Unified consent tracking across all personas:
 * - Parent consent (privacy, marketing, data sharing, etc.)
 * - Kid consent (parental consent for child data)
 * - Teacher consent (institutional, student data, etc.)
 *
 * All stored in single source of truth with audit trail
 */

export interface ConsentRecord {
  id: string;
  consent_type: string;
  persona_role: 'parent' | 'kid' | 'teacher' | null;
  accepted: boolean;
  version?: string;
  given_in_ftue: boolean;
  accepted_at?: string;
  rejected_at?: string;
  user_agent?: string;
  ip_address?: string;
  consent_document_url?: string;
  consent_hash?: string; // SHA256 of document
}

interface ConsentSyncResult {
  success: boolean;
  source: 'database' | 'localStorage' | 'offline';
  queued?: boolean;
}

const CACHE_KEY = 'consent_cache_v1';
const QUEUE_KEY = 'consent_sync_queue_v1';

export class ConsentCloudSync {
  /**
   * Record consent (accept or reject)
   * Works for all personas
   */
  static async recordConsent(
    consentType: string,
    accepted: boolean,
    persona: 'parent' | 'kid' | 'teacher',
    isAuthenticated: boolean,
    documentUrl?: string
  ): Promise<ConsentSyncResult> {
    console.log(
      `[ConsentCloudSync] Recording consent: ${consentType} = ${accepted} (${persona})`
    );

    const consentRecord: ConsentRecord = {
      id: `${consentType}_${persona}_${Date.now()}`,
      consent_type: consentType,
      persona_role: persona,
      accepted,
      given_in_ftue: true,
      [accepted ? 'accepted_at' : 'rejected_at']: new Date().toISOString(),
      user_agent: navigator.userAgent,
      consent_document_url: documentUrl
    };

    // 1. Cache locally immediately
    this.cacheConsent(consentRecord);

    // 2. Try to sync to DB if authenticated
    if (isAuthenticated) {
      try {
        const response = await fetch('/api/consent-accept', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(consentRecord)
        });

        if (response.ok) {
          console.log(`[ConsentCloudSync] Synced consent to DB: ${consentType}`);
          return { success: true, source: 'database' };
        } else {
          console.warn(`[ConsentCloudSync] DB consent sync failed: ${response.status}`);
          await this.queueConsentSync(consentRecord);
          return { success: false, source: 'localStorage', queued: true };
        }
      } catch (error) {
        console.warn(`[ConsentCloudSync] Network error saving consent:`, error);
        await this.queueConsentSync(consentRecord);
        return { success: false, source: 'localStorage', queued: true };
      }
    }

    return { success: false, source: 'localStorage' };
  }

  /**
   * Get pending consent items (for FTUE to display)
   * Returns consents that still need user action
   */
  static async getPendingConsents(
    isAuthenticated: boolean
  ): Promise<ConsentRecord[]> {
    console.log('[ConsentCloudSync] Loading pending consents. Auth:', isAuthenticated);

    // Try to fetch from DB first
    if (isAuthenticated) {
      try {
        const response = await fetch('/api/consent-pending');
        if (response.ok) {
          const consents = await response.json() as ConsentRecord[];
          console.log(`[ConsentCloudSync] Loaded ${consents.length} pending consents from DB`);
          // Cache the result
          this.cachePendingConsents(consents);
          return consents;
        } else {
          console.warn(`[ConsentCloudSync] DB fetch failed: ${response.status}`);
        }
      } catch (error) {
        console.warn(`[ConsentCloudSync] Network error fetching consents:`, error);
      }
    }

    // Fallback to local cache
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const consents = JSON.parse(cached) as ConsentRecord[];
        console.log(`[ConsentCloudSync] Using ${consents.length} cached consents`);
        return consents;
      }
    } catch (e) {
      console.warn(`[ConsentCloudSync] Failed to read consent cache:`, e);
    }

    console.log('[ConsentCloudSync] No pending consents found');
    return [];
  }

  /**
   * Check if specific consent was accepted
   */
  static async isConsentAccepted(
    consentType: string,
    isAuthenticated: boolean
  ): Promise<boolean> {
    const consents = await this.getPendingConsents(isAuthenticated);
    const record = consents.find(c => c.consent_type === consentType);
    return record ? record.accepted : false;
  }

  /**
   * Get consent acceptance history
   */
  static async getConsentHistory(
    isAuthenticated: boolean
  ): Promise<ConsentRecord[]> {
    if (isAuthenticated) {
      try {
        const response = await fetch('/api/consent-history');
        if (response.ok) {
          return await response.json() as ConsentRecord[];
        }
      } catch (error) {
        console.warn('[ConsentCloudSync] Error fetching consent history:', error);
      }
    }

    // Return empty if not authenticated or error
    return [];
  }

  /**
   * Retry pending consent syncs (call on auth)
   */
  static async retrySyncQueue(isAuthenticated: boolean): Promise<void> {
    if (!isAuthenticated) return;

    try {
      const queue = this.getQueue();
      if (queue.length === 0) return;

      console.log(`[ConsentCloudSync] Retrying sync queue: ${queue.length} items`);

      const completedIds: string[] = [];

      for (const item of queue) {
        try {
          const response = await fetch('/api/consent-accept', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item.payload)
          });

          if (response.ok) {
            console.log(`[ConsentCloudSync] Synced queued consent: ${item.payload.consent_type}`);
            completedIds.push(item.id);
          } else {
            console.warn(`[ConsentCloudSync] Sync retry failed: ${response.status}`);
            this.updateQueueItem(item.id, { retry_count: item.retry_count + 1 });
          }
        } catch (error) {
          console.warn(`[ConsentCloudSync] Error retrying consent sync:`, error);
          this.updateQueueItem(item.id, { retry_count: item.retry_count + 1 });
        }
      }

      // Remove completed items
      this.removeFromQueue(completedIds);
    } catch (e) {
      console.warn(`[ConsentCloudSync] Error processing sync queue:`, e);
    }
  }

  /**
   * Private: Cache consent for offline
   */
  private static cacheConsent(record: ConsentRecord): void {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const consents: ConsentRecord[] = cached ? JSON.parse(cached) : [];

      // Remove if already exists (replace with new)
      const filtered = consents.filter(
        c => c.consent_type !== record.consent_type || c.persona_role !== record.persona_role
      );

      filtered.push(record);
      localStorage.setItem(CACHE_KEY, JSON.stringify(filtered));
      console.log(`[ConsentCloudSync] Cached consent: ${record.consent_type}`);
    } catch (e) {
      console.warn(`[ConsentCloudSync] Failed to cache consent:`, e);
    }
  }

  /**
   * Private: Cache pending consents
   */
  private static cachePendingConsents(consents: ConsentRecord[]): void {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(consents));
    } catch (e) {
      console.warn(`[ConsentCloudSync] Failed to cache pending consents:`, e);
    }
  }

  /**
   * Private: Queue consent for later sync
   */
  private static async queueConsentSync(record: ConsentRecord): Promise<void> {
    try {
      const queue = this.getQueue();

      const item = {
        id: `consent_${record.consent_type}_${Date.now()}`,
        payload: record,
        timestamp: Date.now(),
        retry_count: 0
      };

      queue.push(item);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      console.log(`[ConsentCloudSync] Queued consent sync: ${record.consent_type}`);
    } catch (e) {
      console.warn(`[ConsentCloudSync] Failed to queue consent sync:`, e);
    }
  }

  /**
   * Private: Get sync queue
   */
  private static getQueue(): Array<{
    id: string;
    payload: ConsentRecord;
    timestamp: number;
    retry_count: number;
  }> {
    try {
      const queue = localStorage.getItem(QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (e) {
      console.warn(`[ConsentCloudSync] Failed to read sync queue:`, e);
      return [];
    }
  }

  /**
   * Private: Update queue item
   */
  private static updateQueueItem(
    id: string,
    updates: Record<string, any>
  ): void {
    try {
      const queue = this.getQueue();
      const index = queue.findIndex(q => q.id === id);
      if (index >= 0) {
        queue[index] = { ...queue[index], ...updates };
        localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      }
    } catch (e) {
      console.warn(`[ConsentCloudSync] Failed to update queue item:`, e);
    }
  }

  /**
   * Private: Remove from queue
   */
  private static removeFromQueue(ids: string[]): void {
    try {
      let queue = this.getQueue();
      queue = queue.filter(q => !ids.includes(q.id));
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      console.log(`[ConsentCloudSync] Removed ${ids.length} items from queue`);
    } catch (e) {
      console.warn(`[ConsentCloudSync] Failed to remove from queue:`, e);
    }
  }

  /**
   * Clear queue (for testing)
   */
  static clearQueue(): void {
    localStorage.removeItem(QUEUE_KEY);
    console.log(`[ConsentCloudSync] Cleared consent sync queue`);
  }

  /**
   * Clear cache (for testing)
   */
  static clearCache(): void {
    localStorage.removeItem(CACHE_KEY);
    console.log(`[ConsentCloudSync] Cleared consent cache`);
  }
}

