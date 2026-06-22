import { FtueRole, type FtueRoleValue } from '@/components/ftue/ftue.constants';
import { readFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import type { FTUERole } from '@/services/ftue/FTUECloudSync';

interface StorageLike {
  getItem(key: string): string | null;
}

/** Resolve the FTUE sync bucket for the active persona. */
export function resolveFtueSyncRole(role: FtueRoleValue | null | undefined): FTUERole {
  if (role === FtueRole.Kid) return 'kid';
  if (role === FtueRole.Teacher) return 'teacher';
  return 'parent';
}

/**
 * Read the best initial FTUE sync role.
 * FTUE drafts are cloud-only, so we only trust the auth resume intent.
 */
export function resolveInitialFtueSyncRole(_storage: StorageLike): FTUERole {
  const resumeIntent = readFtueAuthResumeIntent();
  if (resumeIntent?.role) {
    return resolveFtueSyncRole(resumeIntent.role);
  }

  return 'parent';
}

