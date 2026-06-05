/**
 * Deferred focus recovery for validation errors.
 */

import { useEffect, type MutableRefObject, type RefObject } from 'react';
import type { AccountMode, ParentFieldErrors, ParentFieldKey } from './parentAccount.domain';
import type { ParentVerificationFieldRefs } from './useParentVerificationFormState';

interface ParentVerificationFocusQueueProps {
  fieldErrors: ParentFieldErrors;
  mode: AccountMode;
  pendingFocusFieldRef: MutableRefObject<ParentFieldKey | null>;
  refs: ParentVerificationFieldRefs;
}

export function useParentVerificationFocusQueue({ fieldErrors, mode, pendingFocusFieldRef, refs }: ParentVerificationFocusQueueProps): void {
  useEffect(() => {
    const nextField = pendingFocusFieldRef.current;
    if (!nextField) return;

    pendingFocusFieldRef.current = null;
    const timeoutId = window.setTimeout(() => {
      refs[nextField].current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [fieldErrors, mode, pendingFocusFieldRef, refs]);
}
