/**
 * Guest demo session domain (no React).
 *
 * Persists local-only demo metadata so the showroom flow keeps working even
 * when the network, auth, or the backend are unavailable. Demo sessions are
 * never written to Supabase and never set the real `ftue_completed` flag.
 */

import type { AgeGroup } from '@/modules/kid-theme';
import type { UserRole } from '../RoleSelection';
import { getDemoProfileIdentity } from '@/services/demoLoader';
import { FTUE_STORAGE_KEYS } from '../ftue.constants';
import { DEMO_SESSION_SCHEMA_VERSION, type DemoSessionMetadata } from '../ftueState';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

export const DEFAULT_DEMO_AGE = 6;
export const DEFAULT_DEMO_AGE_GROUP: AgeGroup = '6-7';

const DEMO_METADATA_KEY = FTUE_STORAGE_KEYS.demoMetadata;
const DEMO_SESSION_ACTIVE_KEY = FTUE_STORAGE_KEYS.demoSessionActive;
const DEMO_LOCAL_ONLY_KEY = FTUE_STORAGE_KEYS.demoLocalOnly;
const DEMO_INVITE_DISMISSED_KEY = FTUE_STORAGE_KEYS.demoInviteDismissed;

export interface DemoSessionMetadataOptions {
  analyticsId?: string | null;
  cloudSessionId?: string | null;
  childNickname?: string;
  language?: string;
}

export async function persistDemoSessionMetadata(
  role: UserRole,
  age: number,
  ageGroup: AgeGroup,
  options?: DemoSessionMetadataOptions,
): Promise<DemoSessionMetadata> {
  const identity = await getDemoProfileIdentity(role);
  const demoMetadata = {
    schemaVersion: DEMO_SESSION_SCHEMA_VERSION,
    role,
    originalRole: role,
    currentView: role,
    age,
    ageGroup,
    createdAt: new Date().toISOString(),
    isDemo: true,
    localOnly: true,
    demoProfileId: identity.demoProfileId,
    demoEmail: identity.demoEmail,
    demoDisplayName: identity.demoDisplayName,
    demo_session_id: options?.cloudSessionId ?? undefined,
    childNickname: options?.childNickname,
    analyticsId: options?.analyticsId ?? undefined,
    cloudSessionId: options?.cloudSessionId ?? undefined,
    language: options?.language,
  } satisfies DemoSessionMetadata;

  browserStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(demoMetadata));

  try {
    sessionStorage.setItem(DEMO_SESSION_ACTIVE_KEY, 'true');
    sessionStorage.setItem(DEMO_LOCAL_ONLY_KEY, 'true');
    sessionStorage.removeItem(DEMO_INVITE_DISMISSED_KEY);
  } catch {
    // ignore
  }

  browserStorage.setItem(FTUE_STORAGE_KEYS.demoVerified, 'true');
  browserStorage.setItem(FTUE_STORAGE_KEYS.demoPolicyAccepted, 'true');

  return demoMetadata;
}
