/**
 * Session hydration for the parent-account FTUE step.
 */

import { useEffect, type MutableRefObject } from 'react';
import { supabase } from '@/lib/supabase';
import { clearParentAccountDraft, readParentAccountDraft, type ParentAccountPersona } from './parentAccount.draft';

interface ParentVerificationSessionSyncProps {
  completionHandledRef: MutableRefObject<boolean>;
  onVerified: (contact: string, fullName?: string) => void;
  persona: ParentAccountPersona;
  enabled?: boolean;
}

export function useParentVerificationSessionSync({ completionHandledRef, onVerified, persona, enabled = true }: ParentVerificationSessionSyncProps): void {
  useEffect(() => {
    if (!enabled) return;

    let active = true;

    const hydrateExistingSession = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const currentUser = data.user;
        if (!active || completionHandledRef.current || !currentUser?.email) return;

        completionHandledRef.current = true;
        const draft = readParentAccountDraft(persona);
        clearParentAccountDraft(persona);
        onVerified(currentUser.email, draft?.fullName?.trim() || (currentUser.user_metadata?.display_name as string | undefined) || undefined);
      } catch {
        // Not authenticated yet or auth bootstrap still settling.
      }
    };

    void hydrateExistingSession();
    return () => {
      active = false;
    };
  }, [completionHandledRef, enabled, onVerified, persona]);
}
