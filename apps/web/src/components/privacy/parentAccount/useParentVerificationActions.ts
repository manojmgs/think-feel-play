/**
 * Thin wrapper around the parent-account action factory.
 */

import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import type { FtueRoleValue } from '@/components/ftue/ftue.constants';
import type { ParentAccountCopy } from '@/components/ftue/ftueComplianceCopy';
import { createParentVerificationActions, type ParentVerificationActionContext, type ParentVerificationActionsApi } from './parentVerification.actions';
import type { FTUEAccountPersona } from '../ParentVerification';

export interface ParentVerificationActionsProps {
  copy: ParentAccountCopy;
  role: FTUEAccountPersona;
  flowRole: FtueRoleValue;
  values: ParentVerificationActionContext['values'];
  mode: ParentVerificationActionContext['mode'];
  setMode: ParentVerificationActionContext['setMode'];
  setBanner: ParentVerificationActionContext['setBanner'];
  setBusyAction: ParentVerificationActionContext['setBusyAction'];
  clearFieldErrors: ParentVerificationActionContext['clearFieldErrors'];
  clearSensitiveFields: ParentVerificationActionContext['clearSensitiveFields'];
  setValidationErrors: ParentVerificationActionContext['setValidationErrors'];
  queueFocusField: ParentVerificationActionContext['queueFocusField'];
  onVerified: ParentVerificationActionContext['onVerified'];
}

export function useParentVerificationActions({
  copy,
  role,
  flowRole,
  values,
  mode,
  setMode,
  setBanner,
  setBusyAction,
  clearFieldErrors,
  clearSensitiveFields,
  setValidationErrors,
  queueFocusField,
  onVerified,
}: ParentVerificationActionsProps): ParentVerificationActionsApi {
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();

  return createParentVerificationActions({
    copy,
    role,
    flowRole,
    values,
    mode,
    setMode,
    setBanner,
    setBusyAction,
    clearFieldErrors,
    clearSensitiveFields,
    setValidationErrors,
    queueFocusField,
    feedbackClick,
    feedbackSuccess,
    feedbackError,
    onVerified,
  });
}
