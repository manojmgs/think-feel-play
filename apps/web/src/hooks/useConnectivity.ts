/**
 * Hook: useConnectivity — reactive network + service reachability.
 *
 * Returns { isOnline, isFirestoreAvailable, isApiAvailable, status, refresh }.
 * Automatically re-renders on connectivity changes.
 */

import { useState, useEffect, useCallback } from 'react';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { IConnectivityPort, ConnectivityStatus } from '@pequemente/shared/ports/IConnectivityPort';

export interface ConnectivityState {
  /** Browser navigator.onLine */
  isOnline: boolean;
  /** Cloud data service reachable (cached probe result) */
  isFirestoreAvailable: boolean;
  /** API server reachable (cached probe result) */
  isApiAvailable: boolean;
  /** Full status object */
  status: ConnectivityStatus;
  /** Force a fresh probe of all endpoints */
  refresh: () => Promise<void>;
}

export function useConnectivity(): ConnectivityState {
  const connectivity = useService<IConnectivityPort>(TOKENS.Connectivity);

  const [status, setStatus] = useState<ConnectivityStatus>(
    connectivity.getStatus(),
  );

  useEffect(() => {
    // Subscribe to changes
    const unsub = connectivity.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    // Initial probe
    void connectivity.refresh().then(setStatus);

    return unsub;
  }, [connectivity]);

  const refresh = useCallback(async () => {
    const fresh = await connectivity.refresh();
    setStatus(fresh);
  }, [connectivity]);

  return {
    isOnline: status.online,
    isFirestoreAvailable: status.firestoreAvailable,
    isApiAvailable: status.apiAvailable,
    status,
    refresh,
  };
}

