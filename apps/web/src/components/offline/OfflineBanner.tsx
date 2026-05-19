/**
 * OfflineBanner — sticky top-bar that indicates offline / pending-sync state.
 *
 * Shows when:
 * - Device is offline: "You're offline — X actions will sync when reconnected"
 * - Device is back online and syncing: transient "Syncing…" toast
 * - Pending actions while online: subtle badge only
 *
 * Pedagogy lens: neutral language — no "error" framing for the child.
 */

import React, { useEffect, useRef, useState } from 'react';
import { useOptionalService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { IConnectivityPort } from '@pequemente/shared/ports/IConnectivityPort';
import type { ISyncEngine, SyncEngineState } from '@pequemente/shared/ports/ISyncEngine';
import type { IPendingActionsQueue } from '@pequemente/shared/ports/IPendingActionsQueue';

const SYNCING_TOAST_MS = 3_000;

export function OfflineBanner(): React.JSX.Element | null {
  const connectivity = useOptionalService<IConnectivityPort>(TOKENS.Connectivity);
  const syncEngine = useOptionalService<ISyncEngine>(TOKENS.SyncEngine);
  const queue = useOptionalService<IPendingActionsQueue>(TOKENS.PendingActionsQueue);

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [syncState, setSyncState] = useState<SyncEngineState | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [showSyncingToast, setShowSyncingToast] = useState(false);
  const syncingTimerRef = useRef<number | null>(null);

  // Track online status
  useEffect(() => {
    if (connectivity) {
      const unsub = connectivity.onStatusChange((s) => setIsOnline(s.online));
      void connectivity.refresh().then((s) => setIsOnline(s.online));
      return unsub;
    }
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [connectivity]);

  // Track sync engine state
  useEffect(() => {
    if (!syncEngine) return;
    setSyncState(syncEngine.getState());
    return syncEngine.onStateChange((state) => {
      setSyncState(state);
      if (state.status === 'syncing') {
        setShowSyncingToast(true);
        if (syncingTimerRef.current) window.clearTimeout(syncingTimerRef.current);
        syncingTimerRef.current = window.setTimeout(() => setShowSyncingToast(false), SYNCING_TOAST_MS);
      }
    });
  }, [syncEngine]);

  useEffect(() => () => {
    if (syncingTimerRef.current) window.clearTimeout(syncingTimerRef.current);
  }, []);

  // Poll pending count when offline (low-frequency so no perf impact)
  useEffect(() => {
    if (!queue || isOnline) return;
    const refresh = () => void queue.count().then(setPendingCount);
    refresh();
    const id = setInterval(refresh, 10_000);
    return () => clearInterval(id);
  }, [queue, isOnline]);

  // Use syncState.pendingCount if available, otherwise fall back to polled count
  const displayCount = syncState?.pendingCount ?? pendingCount;

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          background: '#4b5563', // neutral gray — not alarming
          color: '#f9fafb',
          textAlign: 'center',
          padding: '6px 16px',
          fontSize: '13px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        <span>📡</span>
        <span>
          You're offline
          {displayCount > 0 ? ` — ${displayCount} action${displayCount !== 1 ? 's' : ''} will sync when reconnected` : ''}
        </span>
      </div>
    );
  }

  if (showSyncingToast) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          background: '#059669', // green — positive
          color: '#ffffff',
          textAlign: 'center',
          padding: '6px 16px',
          fontSize: '13px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        <span>✅</span>
        <span>Back online — syncing your progress…</span>
      </div>
    );
  }

  // Pending actions while online: subtle inline badge (no sticky banner)
  if (displayCount > 0 && isOnline) {
    return (
      <div
        role="status"
        aria-live="off"
        style={{
          position: 'fixed',
          bottom: 8,
          right: 12,
          zIndex: 9998,
          background: '#fbbf24',
          color: '#1f2937',
          borderRadius: '12px',
          padding: '3px 10px',
          fontSize: '12px',
          fontWeight: 600,
        }}
      >
        ⏳ {displayCount} pending
      </div>
    );
  }

  return null;
}

