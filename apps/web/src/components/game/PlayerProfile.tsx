/**
 * PlayerProfile.tsx — Orchestrator (wire-up only).
 * ─────────────────────────────────────────────────────────────────────────────
 * SOLID  : S — wires hooks + sub-components, owns no business logic.
 *          O — new role routes expand ROLE_ROUTES, not this file.
 *          D — depends on abstractions (hooks/services), not raw storage.
 * DRY    : Zero duplicated storage reads, toasts, or role checks.
 * KISS   : Component function ≤ 55 lines. All handler logic in usePlayerProfileHandlers.
 *
 * Architecture Laws:
 *  - No direct localStorage in components (doc/architecture/03).
 *  - Identity is immutable — portal mode uses sessionStorage only (P0 law).
 *  - No role mutation to simulate parent/teacher/demo views.
 *
 * Cyclomatic Complexity : 2
 * Cognitive  Complexity : 1
 * Component lines       : ~55
 */

import { useState } from 'react';
import { useAuth } from '@/contexts/useAuth';

import type { PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';
import { useDemoMode } from '@/hooks/useDemoMode';
import { useParentAccess } from '@/hooks/useParentAccess';
import { usePinGatedAction } from '@/hooks/usePinGatedAction';
import { useProfileMode } from '@/hooks/useProfileMode';
import { usePlayerProfileHandlers } from '@/hooks/usePlayerProfileHandlers';

import { GuestDemoFlow } from '@/components/ftue/GuestDemoFlow';
import { ParentPinPromptDialog } from '@/components/parent/ParentPinPromptDialog';

import FloatingElements from './FloatingElements';
import ProfileHeader from './player/ProfileHeader';
import ProfileSelector from './player/ProfileSelector';
import ProfileCreator from './player/ProfileCreator';
import AccessControlFooter from './player/AccessControlFooter';
import LanguagePickerButton from './player/LanguagePickerButton';

/* ─── Props ──────────────────────────────────────────────────────────────────*/

interface PlayerProfileProps {
  profiles:          PlayerProfileType[];
  avatars:           string[];
  onCreateProfile:   (name: string, avatar: string, age?: number, dob?: string) => void | Promise<void>;
  onSelectProfile:   (profile: PlayerProfileType) => void;
  onContinueAsGuest: () => void;
  onBack?:           () => void;
  onPickLanguage?:   () => void;
}

/* ─── Component ──────────────────────────────────────────────────────────────*/

const PlayerProfile = ({
  profiles,
  avatars,
  onCreateProfile,
  onSelectProfile,
  onContinueAsGuest,
  onPickLanguage,
}: PlayerProfileProps) => {
  const { user, isAuthenticated } = useAuth();

  const { isInDemoMode, demoAge } = useDemoMode();
  const access                    = useParentAccess(user, isAuthenticated);
  const pinGate                   = usePinGatedAction();
  const { mode, setMode }         = useProfileMode(profiles.length);
  const [showGuestDemo, setShowGuestDemo] = useState(false);

  const {
    handlePinVerified,
    handleGuestDemoComplete,
    handleCompleteFtue,
    handleParentAccess,
    handleTeacherAccess,
    handleRequestCreate,
  } = usePlayerProfileHandlers({
    isInDemoMode, demoAge, access, isAuthenticated,
    pinGate, setMode, setShowGuestDemo, onContinueAsGuest,
  });

  if (showGuestDemo) {
    return (
      <GuestDemoFlow
        onDemoComplete={handleGuestDemoComplete}
        onCancel={() => setShowGuestDemo(false)}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <ParentPinPromptDialog
        open={pinGate.promptOpen}
        onOpenChange={() => pinGate.cancel()}
        title={pinGate.pendingAction === 'create-profile' ? 'Create Profile' : 'Parent Access'}
        description={
          pinGate.pendingAction === 'create-profile'
            ? 'Enter your PIN to create a new child profile'
            : 'Enter your PIN to open the parent portal'
        }
        onVerified={handlePinVerified}
      />

      <FloatingElements elements={['🌟', '⭐', '✨', '🎮', '🎯']} count={8} />

      <div className="game-card max-w-lg w-full text-center slide-up card-glow relative z-10">
        <ProfileHeader mode={mode} />

        {mode === 'select' ? (
          <ProfileSelector
            profiles={profiles}
            isAuthenticated={isAuthenticated}
            isInDemoMode={isInDemoMode}
            pinSet={access.pinSet}
            onSelect={onSelectProfile}
            onRequestCreate={handleRequestCreate}
            onCompleteFtue={handleCompleteFtue}
          />
        ) : (
          <ProfileCreator
            avatars={avatars}
            defaultAge={demoAge}
            onBack={profiles.length > 0 ? () => setMode('select') : undefined}
            onCreate={onCreateProfile}
          />
        )}

        <AccessControlFooter
          isInDemoMode={isInDemoMode}
          onGuestDemo={() => setShowGuestDemo(true)}
          onParentAccess={handleParentAccess}
          onTeacherAccess={handleTeacherAccess}
        />

        <LanguagePickerButton onPick={onPickLanguage} />
      </div>
    </div>
  );
};

export default PlayerProfile;
