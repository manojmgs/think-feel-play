import { FTUE_STORAGE_KEYS, FtueRole, type FtueRoleValue } from '@/components/ftue/ftue.constants';
import { readFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import type { FTUERole } from '@/services/ftue/FTUECloudSync';

interface StorageLike {
  getItem(key: string): string | null;
}

interface StoredFtueState {
  role?: FtueRoleValue | null;
}

/** Resolve the FTUE sync bucket for the active persona. */
export function resolveFtueSyncRole(role: FtueRoleValue | null | undefined): FTUERole {
  if (role === FtueRole.Kid) return 'kid';
  if (role === FtueRole.Teacher) return 'teacher';
  return 'parent';
}

/**
 * Read the best initial FTUE sync role from durable draft storage.
 * Falls back to parent to preserve the existing first-load behavior.
 */
export function resolveInitialFtueSyncRole(storage: StorageLike): FTUERole {
  const resumeIntent = readFtueAuthResumeIntent();
  if (resumeIntent?.role) {
    return resolveFtueSyncRole(resumeIntent.role);
  }

  try {
    const raw = storage.getItem(FTUE_STORAGE_KEYS.state);
    if (!raw) return 'parent';
    const parsed = JSON.parse(raw) as StoredFtueState;
    return resolveFtueSyncRole(parsed.role ?? null);
  } catch {
    return 'parent';
  }
}

