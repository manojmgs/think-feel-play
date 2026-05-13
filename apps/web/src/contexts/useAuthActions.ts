import { useAuthIdentityActions } from './useAuthIdentityActions';
import { useAuthMembershipActions } from './useAuthMembershipActions';
import { useAuthProfileActions } from './useAuthProfileActions';
import type { User as FirebaseUser } from 'firebase/auth';
import type { AuthContextType, SubscriptionStatus, UserProfile } from './AuthCore';

export interface UseAuthActionsParams {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  setFirebaseUser: React.Dispatch<React.SetStateAction<FirebaseUser | null>>;
  setIsOfflineSession: React.Dispatch<React.SetStateAction<boolean>>;
  refreshSubscriptionStatus: (
    opts?: { force?: boolean },
  ) => Promise<SubscriptionStatus>;
}

/**
 * Compose the auth action groups exposed by the auth context.
 */
export function useAuthActions(
  params: UseAuthActionsParams,
): Pick<
  AuthContextType,
  | 'loginAdmin'
  | 'logout'
  | 'signInWithEmail'
  | 'signUpWithEmail'
  | 'signInWithGoogle'
  | 'signInWithPhone'
  | 'resendClientVerification'
  | 'requestServerVerification'
  | 'upgradeToPremium'
  | 'upgradeAdminRole'
  | 'startTrial'
  | 'isTrialActive'
  | 'getTrialDaysRemaining'
  | 'getUserCountryCode'
  | 'markUserAsParent'
> {
  return {
    ...useAuthIdentityActions(params),
    ...useAuthMembershipActions(params),
    ...useAuthProfileActions(params),
  };
}
