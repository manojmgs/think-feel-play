/**
 * Draft persistence adapter for the parent-account FTUE step.
 *
 * Wraps the {@link browserStorage} port (no raw localStorage) so resumability
 * stays best-effort and the orchestration hook never touches storage directly.
 */

import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { AccountMode } from './parentAccount.domain';

export type ParentAccountPersona = 'parent' | 'teacher';

export interface ParentAccountDraft {
  fullName: string;
  email: string;
  mode: AccountMode;
}

export const PARENT_ACCOUNT_DRAFT_KEYS: Record<ParentAccountPersona, string> = {
  parent: 'pequemente_parent_account_ftue_v1',
  teacher: 'pequemente_teacher_account_ftue_v1',
};

function getParentAccountDraftKey(persona: ParentAccountPersona): string {
  return PARENT_ACCOUNT_DRAFT_KEYS[persona];
}

export function readParentAccountDraft(persona: ParentAccountPersona = 'parent'): ParentAccountDraft | null {
  try {
    const raw = browserStorage.getItem(getParentAccountDraftKey(persona));
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<ParentAccountDraft>;
    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      mode: parsed.mode === 'signin' ? 'signin' : 'create',
    };
  } catch {
    return null;
  }
}

export function saveParentAccountDraft(persona: ParentAccountPersona, draft: ParentAccountDraft): void {
  try {
    browserStorage.setItem(getParentAccountDraftKey(persona), JSON.stringify(draft));
  } catch {
    // Best-effort only.
  }
}

export function clearParentAccountDraft(persona: ParentAccountPersona): void {
  try {
    browserStorage.removeItem(getParentAccountDraftKey(persona));
  } catch {
    // Best-effort only.
  }
}
