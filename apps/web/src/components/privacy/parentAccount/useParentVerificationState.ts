/**
 * Parent account form state plus lifecycle hooks for the verification step.
 */

import { useParentVerificationDraftSync } from './useParentVerificationDraftSync';
import { useParentVerificationFocusQueue } from './useParentVerificationFocusQueue';
import { useParentVerificationFormState } from './useParentVerificationFormState';
import { useParentVerificationSessionSync } from './useParentVerificationSessionSync';
import type { UseParentVerificationOptions } from './useParentVerification';

export function useParentVerificationState(
  onVerified: (contact: string, fullName?: string) => void,
  options: UseParentVerificationOptions = {},
) {
  const formState = useParentVerificationFormState();
  const persona = options.persona ?? 'parent';

  useParentVerificationDraftSync({
    values: formState.values,
    mode: formState.mode,
    persona,
    setValues: formState.setValues,
    setMode: formState.setMode,
  });
  useParentVerificationSessionSync({
    completionHandledRef: formState.completionHandledRef,
    onVerified,
    persona,
    enabled: !options.suppressAutoComplete,
  });
  useParentVerificationFocusQueue({
    fieldErrors: formState.fieldErrors,
    mode: formState.mode,
    pendingFocusFieldRef: formState.pendingFocusFieldRef,
    refs: formState.refs,
  });

  return formState;
}
