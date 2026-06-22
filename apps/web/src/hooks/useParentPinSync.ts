/**
 * useParentPinSync
 *
 * Goal: Multi-device readiness without ever fetching PIN plaintext.
 * - If a device already has a local PIN, do nothing.
 * - If not, call backend status endpoint to learn whether a PIN is set.
 * - If a PIN is set server-side, we don't auto-cache anything (no plaintext available).
 *   Instead, we mark that parent PIN exists so UI can prompt for entry/verification.
 *
 * Design notes:
 * - This hook is intentionally "status-only". Any future device-trust or secure
 *   local caching must never pull plaintext from the server.
 */

import { useEffect } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { ApiClient } from '@/services/api/ApiClient';
import { clearLocalPinIfServerNewer, PARENT_PIN_STATUS_CHANGED_EVENT, PARENT_PIN_STATUS_STORAGE_KEY } from '@/services/parent/parentPinService';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

const PARENT_PIN_SERVER_STATUS_CACHE_KEY = 'pequemente_parent_server_status_cache_v1';

type ServerPinStatusCache = {
  version: 1;
  isPinSet: boolean;
  pinSetAtIso: string | null;
  cachedAt: number;
};

export function getCachedServerPinStatus(): ServerPinStatusCache | null {
  try {
    const raw = browserStorage.getItem(PARENT_PIN_SERVER_STATUS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ServerPinStatusCache> | null;
    if (!parsed || parsed.version !== 1) return null;
    if (typeof parsed.isPinSet !== 'boolean') return null;
    if (typeof parsed.cachedAt !== 'number') return null;
    return {
      version: 1,
      isPinSet: parsed.isPinSet,
      pinSetAtIso: typeof parsed.pinSetAtIso === 'string' || parsed.pinSetAtIso === null ? (parsed.pinSetAtIso ?? null) : null,
      cachedAt: parsed.cachedAt,
    };
  } catch {
    return null;
  }
}

export function setCachedServerPinStatus(next: Omit<ServerPinStatusCache, 'version'>): void {
  try {
    const record: ServerPinStatusCache = { version: 1, ...next };
    browserStorage.setItem(PARENT_PIN_SERVER_STATUS_CACHE_KEY, JSON.stringify(record));
  } catch {
    // ignore
  }
}

function syncLocalPinGateFromServer(isPinSet: boolean, serverPinSetAtIso: string | null): void {
  try {
    if (!isPinSet) {
      browserStorage.removeItem(PARENT_PIN_STATUS_STORAGE_KEY);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(PARENT_PIN_STATUS_CHANGED_EVENT));
      }
      return;
    }

    browserStorage.setItem(PARENT_PIN_STATUS_STORAGE_KEY, JSON.stringify({
      version: 1,
      isPinSet: true,
      updatedAtIso: serverPinSetAtIso ?? new Date().toISOString(),
      cachedAtIso: new Date().toISOString(),
      pinCloudConfirmedAtIso: serverPinSetAtIso ?? new Date().toISOString(),
    }));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(PARENT_PIN_STATUS_CHANGED_EVENT));
    }
  } catch {
    // ignore
  }
}

export function useParentPinSync(opts?: { ttlMs?: number }): void {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user.id || user.role === 'anonymous') return;

    const ttlMs = opts?.ttlMs ?? 1000 * 60 * 60; // 1 hour

    const sync = async () => {
      const cached = getCachedServerPinStatus();
      if (cached && Date.now() - cached.cachedAt < ttlMs) {
        // Even if cache is fresh, we can still enforce invalidation if it indicates server is newer.
        syncLocalPinGateFromServer(cached.isPinSet, cached.pinSetAtIso);
        if (cached.isPinSet) {
          void clearLocalPinIfServerNewer({ serverPinSetAtIso: cached.pinSetAtIso });
        }
        return;
      }

      try {
        const res = await ApiClient.parentPin.getStatus();
        if (!res.data) return;
        const data = res.data as { isPinSet?: boolean; pinSetAt?: string | null; pinSetAtIso?: string | null };

        const isPinSetServer = data.isPinSet === true;
        const pinSetAtIso = typeof data.pinSetAt === 'string'
          ? data.pinSetAt
          : typeof data.pinSetAtIso === 'string'
            ? data.pinSetAtIso
            : null;

        setCachedServerPinStatus({
          isPinSet: isPinSetServer,
          pinSetAtIso,
          cachedAt: Date.now(),
        });

        syncLocalPinGateFromServer(isPinSetServer, pinSetAtIso);
        if (isPinSetServer) {
          void clearLocalPinIfServerNewer({ serverPinSetAtIso: pinSetAtIso });
        }
      } catch {
        // Fail gracefully (offline / backend unreachable)
      }
    };

    void sync();
  }, [isAuthenticated, user.id, user.role, opts?.ttlMs]);
}
