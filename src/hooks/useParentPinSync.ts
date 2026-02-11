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
import { clearLocalPinIfServerNewer, isParentPinSet } from '@/services/parent/parentPinService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

const PIN_SERVER_STATUS_KEY = 'pequemente_parent_pin_server_status_v1';

type ServerPinStatusCache = {
  version: 1;
  isPinSet: boolean;
  pinSetAtIso: string | null;
  cachedAt: number;
};

export function getCachedServerPinStatus(): ServerPinStatusCache | null {
  try {
    const raw = localStorage.getItem(PIN_SERVER_STATUS_KEY);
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
    localStorage.setItem(PIN_SERVER_STATUS_KEY, JSON.stringify(record));
  } catch {
    // ignore
  }
}

export function useParentPinSync(opts?: { ttlMs?: number }): void {
  const { firebaseUser } = useAuth();

  useEffect(() => {
    if (!firebaseUser) return;

    const ttlMs = opts?.ttlMs ?? 1000 * 60 * 60; // 1 hour

    const sync = async () => {
      const cached = getCachedServerPinStatus();
      if (cached && Date.now() - cached.cachedAt < ttlMs) {
        // Even if cache is fresh, we can still enforce invalidation if it indicates server is newer.
        void clearLocalPinIfServerNewer({ serverPinSetAtIso: cached.pinSetAtIso });
        return;
      }

      let token: string;
      try {
        token = await firebaseUser.getIdToken();
      } catch {
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/parent/pin/status`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-API-Version': '1.0.0',
          },
        });

        if (!res.ok) return;
        const data = (await res.json()) as { isPinSet?: boolean; pinSetAt?: string | null };

        const isPinSetServer = data.isPinSet === true;
        const pinSetAtIso = typeof data.pinSetAt === 'string' ? data.pinSetAt : null;

        setCachedServerPinStatus({
          isPinSet: isPinSetServer,
          pinSetAtIso,
          cachedAt: Date.now(),
        });

        // Test 3: if PIN changed on another device, clear stale local PIN.
        // This ensures localStorage doesn't keep a wrong PIN forever.
        void clearLocalPinIfServerNewer({ serverPinSetAtIso: pinSetAtIso });

        // If server says PIN is set but local isn't, UI should prompt.
        void isParentPinSet;
      } catch {
        // Fail gracefully (offline / backend unreachable)
      }
    };

    void sync();
  }, [firebaseUser, opts?.ttlMs]);
}
