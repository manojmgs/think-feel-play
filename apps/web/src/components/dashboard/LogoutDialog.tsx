/**
 * LogoutDialog — destructive logout confirmation for parent/teacher accounts.
 *
 * Logout wipes every browser-local store (offline profiles, sessions, drafts,
 * cached state). Anything not synced to the cloud is lost. This dialog gives a
 * strong warning, surfaces sync state, and lets the parent sync before erasing.
 *
 * Flow:
 *   - "Sync Now" → forceSync(), stays open so the parent can confirm sync first.
 *   - "Log out & erase" → clearAllLocalData() → logout() → onLoggedOut().
 *   - "Cancel" → close, no changes.
 */

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, LogOut, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/useAuth';
import { useCloudSyncContext } from '@/contexts/CloudSyncContext';
import { clearAllLocalData } from '@/services/storage/clearAllLocalData';

interface LogoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLoggedOut: () => void;
}

export function LogoutDialog({ open, onOpenChange, onLoggedOut }: LogoutDialogProps) {
  const { logout } = useAuth();
  const { syncStatus, lastSyncedAt, forceSync, isOffline } = useCloudSyncContext();
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleSyncNow = async () => {
    setIsSyncing(true);
    try {
      await forceSync();
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await clearAllLocalData();
      await logout();
      onLoggedOut();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const busy = isSyncing || isLoggingOut;

  const statusLabel = isOffline
    ? 'Offline'
    : syncStatus === 'syncing'
      ? 'Syncing…'
      : syncStatus === 'error'
        ? 'Last sync failed'
        : lastSyncedAt
          ? 'Synced'
          : 'Not synced yet';
  const statusIsHealthy = !isOffline && syncStatus !== 'error' && Boolean(lastSyncedAt);

  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Log out and erase this device?
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="font-semibold text-slate-800">
                Logging out erases all data stored on this device — child profiles,
                sessions, and any progress that hasn’t been synced to the cloud.
              </p>
              <p>
                Anything not yet synced will be <span className="font-semibold text-red-600">permanently lost</span>.
                Please sync first so nothing is missed.
              </p>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Sync status</span>
                  <span className={statusIsHealthy ? 'text-emerald-700' : 'text-amber-700'}>
                    {statusLabel}
                  </span>
                </div>
                <div className="mt-1 text-slate-500">
                  Last synced: {lastSyncedAt ? lastSyncedAt.toLocaleString() : 'Never'}
                </div>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleSyncNow}
            disabled={busy || isOffline || syncStatus === 'syncing'}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing…' : 'Sync Now'}
          </Button>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            onClick={handleLogout}
            disabled={busy}
            className="gap-2 bg-red-600 text-white hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" />
            {isLoggingOut ? 'Logging out…' : 'Log out & erase'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default LogoutDialog;
