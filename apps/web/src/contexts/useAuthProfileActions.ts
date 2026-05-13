import { useCallback } from 'react';
import type { AuthContextType } from './AuthCore';
import type { UseAuthActionsParams } from './useAuthActions';
import { markUserAsParentProfile } from './auth/authActionService';

/**
 * Build profile-specific auth actions.
 */
export function useAuthProfileActions(
  params: UseAuthActionsParams,
): Pick<AuthContextType, 'markUserAsParent'> {
  const { user, setUser } = params;

  const markUserAsParent = useCallback(
    (email?: string) => markUserAsParentProfile(user, setUser, email),
    [setUser, user],
  );

  return { markUserAsParent };
}

