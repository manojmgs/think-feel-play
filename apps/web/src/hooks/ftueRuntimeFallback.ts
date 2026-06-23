import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS, isFtueRole, type FtueRoleValue } from '@/components/ftue/ftue.constants';
import { playerRepository } from '@/services/storage/playerRepository';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';

const COMPLETED_KEY = FTUE_STORAGE_KEYS.completed;

type StoredProfile = {
  serverId?: string;
  synced?: boolean;
};

export type AuthenticatedRuntimeFallback = {
  completed: boolean;
  profileCount: number;
  role: FtueRoleValue | null;
};

function readFtueCompletedFlag(): boolean {
  try {
    return browserStorage.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

function isOfflineBrowser(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function isTrustedMirroredProfile(profile: StoredProfile): boolean {
  return profile.synced === true
    && typeof profile.serverId === 'string'
    && profile.serverId.trim().length > 0;
}

export function getTrustedMirroredProfileCount(): number {
  try {
    return playerRepository.getProfiles().filter(isTrustedMirroredProfile).length;
  } catch {
    return 0;
  }
}

export async function readAuthenticatedRuntimeFallback(): Promise<AuthenticatedRuntimeFallback> {
  const profileCount = getTrustedMirroredProfileCount();

  if (!isOfflineBrowser() || !readFtueCompletedFlag() || profileCount === 0) {
    return { completed: false, profileCount: 0, role: null };
  }

  try {
    const marker = await ftueCompletionStore.load();
    return {
      completed: true,
      profileCount,
      role: isFtueRole(marker?.role) ? marker.role : null,
    };
  } catch {
    return { completed: true, profileCount, role: null };
  }
}
