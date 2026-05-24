import { ftueDraftStore } from '@/services/storage/ftueDraftStore';
import { ftueCompletionStore } from '@/services/storage/ftueCompletionStore';
import { ftueSyncStore } from '@/services/storage/ftueSyncStore';
import { checkAndClearExpiredDemo } from '@/services/storage/demoKidStore';
import { browserStorageAdapter } from '@pequemente/shared/infra/BrowserStorageAdapter';
import {
  FtueRole,
  FtueRoute,
  FTUE_STORAGE_KEYS,
  resolveFtueRoute,
  type FtueRoleValue,
} from './ftue.constants';

const STORAGE_KEY = FTUE_STORAGE_KEYS.state;
const COMPLETED_KEY = FTUE_STORAGE_KEYS.completed;
const DEMO_METADATA_KEY = FTUE_STORAGE_KEYS.demoMetadata;
const DEMO_INVITE_DISMISSED_KEY = FTUE_STORAGE_KEYS.demoInviteDismissed;

export type DemoSessionRole = FtueRoleValue | null;

/** Current schema version for DemoSessionMetadata. Increment on breaking changes. */
export const DEMO_SESSION_SCHEMA_VERSION = 2;

export interface DemoSessionMetadata {
  /** Schema version — used to detect stale sessions. */
  schemaVersion?: number;
  isDemo?: boolean;
  /** Current view/portal being shown (freely mutable by UI). */
  role?: DemoSessionRole;
  /**
   * Original persona the demo was started as. IMMUTABLE — never overwrite after creation.
   * getDemoSessionRoute() reads this field exclusively so UI view changes never corrupt routing.
   */
  originalRole?: DemoSessionRole;
  /** Tracks which portal view is currently active (parent/teacher/kid). Safe to mutate. */
  currentView?: DemoSessionRole;
  localOnly?: boolean;
  demoProfileId?: string;
  demoEmail?: string;
  demoDisplayName?: string;
  childNickname?: string;
  analyticsId?: string;
  cloudSessionId?: string;
  age?: number;
  ageGroup?: string;
  language?: string;
  /** ISO timestamp when demo session was created. Used for 7-day TTL. */
  createdAt?: string;
}

export function readDemoSessionMetadata(): DemoSessionMetadata | null {
  try {
    checkAndClearExpiredDemo();
    const raw = browserStorageAdapter.getItem(DEMO_METADATA_KEY);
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

export function getDemoSessionRoute(): FtueRoute.KidHome | FtueRoute.ParentDashboard | FtueRoute.TeacherDashboard | null {
  const metadata = readDemoSessionMetadata();
  // Only return route if this is actually an active demo session
  if (!metadata?.isDemo) {
    return null;
  }
  // originalRole is immutable — it captures the starting identity regardless of UI view changes.
  // Fall back to role for sessions created before schema v2 (backward compat).
  const role = metadata.originalRole ?? metadata.role ?? null;
  return role ? resolveFtueRoute(role) : null;
}

export function isFTUECompleted(): boolean {
  try {
    return browserStorageAdapter.getItem(COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function resetFTUE(): void {
  try {
    browserStorageAdapter.removeItem(STORAGE_KEY);
    browserStorageAdapter.removeItem(COMPLETED_KEY);
  } catch {
    // Ignore
  }

  // Also clear IndexedDB draft + completion (best-effort)
  void ftueDraftStore.clear();
  void ftueCompletionStore.clear();
  void ftueSyncStore.clear();
}

export function clearDemoSessionState(): void {
  try {
    browserStorageAdapter.removeItem(DEMO_METADATA_KEY);
    browserStorageAdapter.removeItem(FTUE_STORAGE_KEYS.demoVerified);
    browserStorageAdapter.removeItem(FTUE_STORAGE_KEYS.demoPolicyAccepted);
    browserStorageAdapter.removeItem(FTUE_STORAGE_KEYS.currentProfileId);
    // Clear parent portal flag so stale access flag doesn't persist after demo ends
    browserStorageAdapter.removeItem(FTUE_STORAGE_KEYS.parentPortalEnabled);
    sessionStorage.removeItem(FTUE_STORAGE_KEYS.demoSessionActive);
    sessionStorage.removeItem(FTUE_STORAGE_KEYS.demoLocalOnly);
    sessionStorage.removeItem(DEMO_INVITE_DISMISSED_KEY);
  } catch {
    // ignore
  }
}

export async function startKidFtueFromDemo(options?: { language?: string; age?: number }): Promise<void> {
  clearDemoSessionState();
  resetFTUE();

  const draft = {
    currentStep: 'language',
    role: FtueRole.Kid,
    isDemoFlow: false,
    parentEmail: null,
    parentName: null,
    consentSettings: null,
    language: options?.language ?? 'en',
    age: options?.age ?? 6,
    ageGroup: '5-7',
    avatar: null,
    parentSettings: null,
    tutorialCompleted: false,
    parentPinSet: false,
  };

  try {
    browserStorageAdapter.removeItem(COMPLETED_KEY);
    browserStorageAdapter.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }

  await ftueDraftStore.save(draft);
  await ftueCompletionStore.clear();
}

export async function startParentFtueFromDemo(options?: { language?: string; age?: number }): Promise<void> {
  clearDemoSessionState();

  const draft = {
    currentStep: 'parent-verification',
    role: FtueRole.Parent,
    isDemoFlow: false,
    parentEmail: null,
    parentName: null,
    consentSettings: null,
    language: options?.language ?? 'en',
    age: options?.age ?? 0,
    ageGroup: '3-5',
    avatar: null,
    parentSettings: null,
    tutorialCompleted: false,
    parentPinSet: false,
  };

  try {
    browserStorageAdapter.removeItem(COMPLETED_KEY);
    browserStorageAdapter.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }

  await ftueDraftStore.save(draft);
  await ftueCompletionStore.clear();
}

export function isDemoProgressInviteDismissed(): boolean {
  try {
    return sessionStorage.getItem(DEMO_INVITE_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setDemoProgressInviteDismissed(): void {
  try {
    sessionStorage.setItem(DEMO_INVITE_DISMISSED_KEY, 'true');
  } catch {
    // ignore
  }
}

