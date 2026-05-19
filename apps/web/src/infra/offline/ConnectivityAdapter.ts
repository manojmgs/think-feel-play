/**
 * Connectivity Adapter — detects online/offline + service reachability.
 *
 * Strategy:
 * - `navigator.onLine` for instant online/offline
 * - HEAD probes against API and Firestore for service reachability
 * - Cached results with 30s TTL to avoid probe storms
 * - Notifies listeners on status change
 */

import type {
  IConnectivityPort,
  ConnectivityStatus,
  ConnectivityListener,
} from '@pequemente/shared/ports/IConnectivityPort';

const PROBE_CACHE_TTL_MS = 30_000;
const PROBE_TIMEOUT_MS = 5_000;

export interface ConnectivityAdapterConfig {
  /** URL to probe Supabase Auth health. */
  authHealthUrl: string;
  /** URL to probe Supabase PostgREST reachability. */
  restProbeUrl: string;
  /** Public anon key used for unauthenticated reachability checks. */
  anonKey: string;
  /** Whether to probe the REST endpoint directly in the browser. Disabled by default to avoid 401 noise. */
  probeRestEndpoint: boolean;
}

const DEFAULT_CONFIG: ConnectivityAdapterConfig = {
  authHealthUrl: (() => {
    const url = import.meta.env.VITE_SUPABASE_URL || 'https://supabase.com';
    return `${url.replace(/\/$/, '')}/auth/v1/health`;
  })(),
  restProbeUrl: (() => {
    const url = import.meta.env.VITE_SUPABASE_URL || 'https://supabase.com';
    return `${url.replace(/\/$/, '')}/rest/v1/`;
  })(),
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  probeRestEndpoint: import.meta.env.VITE_SUPABASE_REST_HEALTH_PROBE === 'true',
};

const REACHABLE_STATUSES = new Set([200, 204, 401, 403]);

export class ConnectivityAdapter implements IConnectivityPort {
  private readonly config: ConnectivityAdapterConfig;
  private listeners = new Set<ConnectivityListener>();
  private cachedStatus: ConnectivityStatus = {
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    firestoreAvailable: false,
    apiAvailable: false,
  };
  private lastProbeAt = 0;
  private boundOnline: (() => void) | null = null;
  private boundOffline: (() => void) | null = null;
  private nextAllowedProbeAt = 0;

  constructor(config?: Partial<ConnectivityAdapterConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.setupListeners();
  }

  private setupListeners(): void {
    if (typeof window === 'undefined') return;

    this.boundOnline = () => {
      this.cachedStatus = { ...this.cachedStatus, online: true };
      this.notifyListeners();
      // Proactively probe services when coming online
      void this.refresh();
    };

    this.boundOffline = () => {
      this.cachedStatus = {
        online: false,
        firestoreAvailable: false,
        apiAvailable: false,
      };
      this.notifyListeners();
    };

    window.addEventListener('online', this.boundOnline);
    window.addEventListener('offline', this.boundOffline);
  }

  private notifyListeners(): void {
    const status = { ...this.cachedStatus };
    for (const listener of this.listeners) {
      try {
        listener(status);
      } catch (e) {
        console.warn('[ConnectivityAdapter] listener error', e);
      }
    }
  }

  private buildHeaders(): HeadersInit {
    if (!this.config.anonKey) {
      return { Accept: 'application/json' };
    }

    return {
      apikey: this.config.anonKey,
      Authorization: `Bearer ${this.config.anonKey}`,
      Accept: 'application/json',
    };
  }

  private async probe(url: string): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
      const response = await fetch(url, {
        method: 'GET',
        headers: this.buildHeaders(),
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return REACHABLE_STATUSES.has(response.status) || response.ok;
    } catch {
      return false;
    }
  }

  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  async isFirestoreAvailable(): Promise<boolean> {
    if (!this.isOnline()) return false;
    const available = this.config.probeRestEndpoint
      ? await this.probe(this.config.restProbeUrl)
      : await this.probe(this.config.authHealthUrl);
    this.cachedStatus = { ...this.cachedStatus, firestoreAvailable: available };
    return available;
  }

  async isApiAvailable(): Promise<boolean> {
    if (!this.isOnline()) return false;
    const available = await this.probe(this.config.authHealthUrl);
    this.cachedStatus = { ...this.cachedStatus, apiAvailable: available };
    return available;
  }

  getStatus(): ConnectivityStatus {
    return { ...this.cachedStatus };
  }

  onStatusChange(listener: ConnectivityListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  async refresh(): Promise<ConnectivityStatus> {
    const now = Date.now();
    // Respect TTL to avoid probe storms
    if (now < this.nextAllowedProbeAt || now - this.lastProbeAt < PROBE_CACHE_TTL_MS) {
      return this.getStatus();
    }
    this.lastProbeAt = now;
    this.nextAllowedProbeAt = now + PROBE_CACHE_TTL_MS;

    const online = this.isOnline();
    if (!online) {
      this.cachedStatus = { online: false, firestoreAvailable: false, apiAvailable: false };
      this.notifyListeners();
      return this.getStatus();
    }

    // Probe both in parallel
    const apiAvailable = await this.probe(this.config.authHealthUrl);
    const firestoreAvailable = this.config.probeRestEndpoint
      ? await this.probe(this.config.restProbeUrl)
      : apiAvailable;

    const prev = this.cachedStatus;
    this.cachedStatus = { online, firestoreAvailable, apiAvailable };

    // Only notify if status actually changed
    if (
      prev.online !== online ||
      prev.firestoreAvailable !== firestoreAvailable ||
      prev.apiAvailable !== apiAvailable
    ) {
      this.notifyListeners();
    }

    return this.getStatus();
  }

  destroy(): void {
    if (typeof window === 'undefined') return;
    if (this.boundOnline) window.removeEventListener('online', this.boundOnline);
    if (this.boundOffline) window.removeEventListener('offline', this.boundOffline);
    this.listeners.clear();
  }
}

