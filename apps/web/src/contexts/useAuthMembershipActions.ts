import { useCallback } from 'react';
import { AdminRole, type AuthContextType } from './AuthCore';
import type { UseAuthActionsParams } from './useAuthActions';
import {
  getTrialDaysRemainingForUser,
  getUserCountryCodeValue,
  isTrialActiveForUser,
  startTrialForUser,
  upgradeAdminRoleForUser,
  upgradeToPremiumForUser,
} from './auth/authActionService';

/**
 * Build premium, role, and trial actions for the auth context.
 */
export function useAuthMembershipActions(
  params: UseAuthActionsParams,
): Pick<
  AuthContextType,
  | 'upgradeToPremium'
  | 'upgradeAdminRole'
  | 'startTrial'
  | 'isTrialActive'
  | 'getTrialDaysRemaining'
  | 'getUserCountryCode'
> {
  const { user, setUser, setFirebaseUser, setIsOfflineSession, refreshSubscriptionStatus } = params;

  const upgradeToPremium = useCallback(
    (paymentDetails?: Record<string, unknown>) =>
      upgradeToPremiumForUser(
        {
          user,
          setUser,
          setFirebaseUser,
          setIsOfflineSession,
          refreshSubscriptionStatus,
        },
        paymentDetails,
      ),
    [refreshSubscriptionStatus, setFirebaseUser, setIsOfflineSession, setUser, user],
  );
  const upgradeAdminRole = useCallback(
    (newRole: AdminRole) =>
      upgradeAdminRoleForUser(user, setUser, newRole),
    [setUser, user],
  );
  const startTrial = useCallback(
    (trialDays: number) => startTrialForUser(user, setUser, trialDays),
    [setUser, user],
  );
  const isTrialActive = useCallback(
    () => isTrialActiveForUser(user),
    [user],
  );
  const getTrialDaysRemaining = useCallback(
    () => getTrialDaysRemainingForUser(user),
    [user],
  );
  const getUserCountryCode = useCallback(
    () => getUserCountryCodeValue(user),
    [user],
  );


  return {
    upgradeToPremium,
    upgradeAdminRole,
    startTrial,
    isTrialActive,
    getTrialDaysRemaining,
    getUserCountryCode,
  };
}

