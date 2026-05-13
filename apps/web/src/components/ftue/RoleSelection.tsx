/**
 * RoleSelection - Who's using this device?
 *
 * FTUE Flow B Screen 1: Let user choose their role.
 */

import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';
import { RoleSelectionCard } from './RoleSelectionCard';
import { RoleSelectionFooter } from './RoleSelectionFooter';
import { RoleSelectionHeader } from './RoleSelectionHeader';
import { getRoleCards, getRoleSelectionText } from './roleSelectionContent';
import type { RoleSelectionProps, UserRole } from './roleSelection.types';

export type { UserRole } from './roleSelection.types';

export function RoleSelection({ onRoleSelect, onTryDemo, onSignIn }: RoleSelectionProps) {
  const { feedbackClick } = useDeviceFeedback();
  const { language } = useLanguage();
  const roles = getRoleCards(language);

  const handleSelect = (role: UserRole) => {
    feedbackClick();
    onRoleSelect(role);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-6 safe-area-inset">
      <div className="w-full max-w-md flex flex-col flex-1 min-h-0">
        <RoleSelectionHeader
          title={getRoleSelectionText(language, 'welcome')}
          subtitle={getRoleSelectionText(language, 'whoIsUsing')}
        />

        <div className="w-full space-y-4 flex-1 min-h-0 overflow-y-auto pb-4">
          {roles.map((role, index) => (
            <RoleSelectionCard
              key={role.id}
              role={role}
              index={index}
              onSelect={handleSelect}
            />
          ))}
        </div>

        <RoleSelectionFooter
          demoPrompt={getRoleSelectionText(language, 'orTryDemo')}
          demoActionLabel={getRoleSelectionText(language, 'tryDemo')}
          accountPrompt={getRoleSelectionText(language, 'alreadyHaveAccount')}
          signInLabel={getRoleSelectionText(language, 'signIn')}
          onTryDemo={onTryDemo}
          onSignIn={onSignIn}
          onFeedback={feedbackClick}
        />
      </div>
    </div>
  );
}

export default RoleSelection;
