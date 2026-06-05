/**
 * Composition hook for the parent-account FTUE step.
 *
 * Follows the FTUE module pattern: small state hook + action hook + pure copy
 * strategy. The UI receives a flat view-model instead of raw implementation
 * details.
 */

import { useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { FtueRole, type FtueRoleValue } from '@/components/ftue/ftue.constants';
import { getParentAccountCopy, getTeacherAccountCopy } from '@/components/ftue/ftueComplianceCopy';
import { useParentVerificationState } from './useParentVerificationState';
import { useParentVerificationActions } from './useParentVerificationActions';
import type { FTUEAccountPersona } from '../ParentVerification';

export interface UseParentVerificationOptions {
  suppressAutoComplete?: boolean;
  persona?: FTUEAccountPersona;
  flowRole?: FtueRoleValue;
}

export function useParentVerification(
  onVerified: (contact: string, fullName?: string) => void,
  options: UseParentVerificationOptions = {},
) {
  const { language } = useLanguage();
  const persona = options.persona ?? 'parent';
  const flowRole = options.flowRole ?? (persona === 'teacher' ? FtueRole.Teacher : FtueRole.Parent);
  const copy = useMemo(
    () => (persona === 'teacher' ? getTeacherAccountCopy(language) : getParentAccountCopy(language)),
    [language, persona],
  );
  const state = useParentVerificationState(onVerified, options);
  const actions = useParentVerificationActions({
    copy,
    role: persona === 'teacher' ? 'teacher' : 'parent',
    flowRole,
    values: state.values,
    mode: state.mode,
    setMode: state.setMode,
    setBanner: state.setBanner,
    setBusyAction: state.setBusyAction,
    clearFieldErrors: state.clearFieldErrors,
    clearSensitiveFields: state.clearSensitiveFields,
    setValidationErrors: state.setValidationErrors,
    queueFocusField: state.queueFocusField,
    onVerified,
  });

  return {
    copy,
    ...state,
    ...actions,
  };
}
