import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { ftueSyncStore } from '@/services/storage/ftueSyncStore';

const STORAGE_KEY = 'pequemente_ftue_state';
const COMPLETED_KEY = 'pequemente_ftue_completed';
const DEMO_METADATA_KEY = 'pequemente_demo_metadata';

export type DemoSessionRole = 'kid' | 'parent' | 'teacher' | null;

export interface DemoSessionMetadata {
  isDemo?: boolean;
  role?: DemoSessionRole;
  localOnly?: boolean;
  demoEmail?: string;
}

export function readDemoSessionMetadata(): DemoSessionMetadata | null {
  try {
    const raw = localStorage.getItem(DEMO_METADATA_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoSessionMetadata;
  } catch {
    return null;
  }
}

export function isDemoSessionActive(): boolean {
  return !!readDemoSessionMetadata()?.isDemo;
}

export function getDemoSessionRole(): DemoSessionRole {
  return readDemoSessionMetadata()?.role ?? null;
}

export function getDemoSessionRoute(): '/' | '/parent' | '/teacher' | null {
  const role = getDemoSessionRole();
  if (role === 'parent') return '/parent';
  if (role === 'teacher') return '/teacher';
  if (role === 'kid') return '/';
  return null;
}

export function isFTUECompleted(): boolean {
  try {
    return localStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function resetFTUE(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(COMPLETED_KEY);
  } catch {
    // Ignore
  }

  // Also clear IndexedDB draft + completion (best-effort)
  void ftueDraftStore.clear();
  void ftueCompletionStore.clear();
  void ftueSyncStore.clear();
}
