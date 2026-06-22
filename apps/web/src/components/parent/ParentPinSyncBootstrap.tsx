/**
 * ParentPinSyncBootstrap
 *
 * Lightweight bootstrap component placed near the root of the app.
 * It performs status-only multi-device sync for Parent PIN.
 */

import { useParentPinSync } from '@/hooks/useParentPinSync';

export function ParentPinSyncBootstrap() {
  useParentPinSync();
  return null;
}

