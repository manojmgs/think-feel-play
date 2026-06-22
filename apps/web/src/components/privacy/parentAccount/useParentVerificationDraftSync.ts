/**
 * Draft persistence for the parent-account FTUE step.
 */

import { useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { clearParentAccountDraft, readParentAccountDraft, saveParentAccountDraft, type ParentAccountPersona } from './parentAccount.draft';
import type { AccountMode, ParentFormValues } from './parentAccount.domain';

interface ParentVerificationDraftSyncProps {
  values: ParentFormValues;
  mode: AccountMode;
  persona: ParentAccountPersona;
  setValues: Dispatch<SetStateAction<ParentFormValues>>;
  setMode: Dispatch<SetStateAction<AccountMode>>;
}

export function useParentVerificationDraftSync({ values, mode, persona, setValues, setMode }: ParentVerificationDraftSyncProps): void {
  useEffect(() => {
    const draft = readParentAccountDraft(persona);
    if (!draft) return;

    setValues((current) => ({
      ...current,
      fullName: draft.fullName,
      email: draft.email,
    }));
    setMode(draft.mode);
  }, [persona, setMode, setValues]);

  useEffect(() => {
    if (!values.fullName && !values.email) {
      clearParentAccountDraft(persona);
      return;
    }

    saveParentAccountDraft(persona, { fullName: values.fullName, email: values.email, mode });
  }, [mode, persona, values.email, values.fullName]);
}
