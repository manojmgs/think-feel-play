/**
 * FTUEFlow - First-Time User Experience orchestrator.
 *
 * Composition-only shell:
 *  - useFtueFlowState           → cloud/local state bridge
 *  - useFtueLanguageHydration   → cloud → LanguageContext sync
 *  - useFtueAutoSkip            → re-entry / verification shortcuts
 *  - useFtueAuthModal           → sign-in linking coordination
 *  - FTUEStepRenderer           → presentation only
 */

import { useCallback, useState } from 'react';
import { useAuth } from '@/contexts/useAuth';

import { useFtueStepHandlers } from './hooks/useFtueStepHandlers';
import { useFtueAutoSkip } from '@/hooks/useFtueAutoSkip';
import { useFtueFlowState } from './hooks/useFtueFlowState';
import { useFtueLanguageHydration } from './hooks/useFtueLanguageHydration';
import { useFtueAuthModal } from './hooks/useFtueAuthModal';

import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';
import { FTUEStepRenderer } from './FTUEStepRenderer';
import { AuthModal } from '@/components/auth/AuthModal';
import { resolveFtueBackStep } from './ftueFlowNavigation';
import type { FTUEState, FTUEStep } from './ftueFlow.types';

export type { FTUEState, FTUEStep, TeacherPath } from './ftueFlow.types';

interface FTUEFlowProps {
  onComplete: (state: FTUEState) => void;
  initialStateSeed?: Partial<FTUEState> | null;
}

export function FTUEFlow({ onComplete, initialStateSeed }: FTUEFlowProps) {
  const { isAuthenticated, session } = useAuth();
  const [showDemoFlow, setShowDemoFlow] = useState(false);
  const {
    state,
    draftHydrated,
    isParentGuardian,
    setState,
    updateState,
    goToStep,
  } = useFtueFlowState(initialStateSeed);

  useFtueLanguageHydration({
    draftHydrated,
    isAuthenticated,
    accessToken: session?.access_token,
    state,
    setState,
  });
  useFtueAutoSkip({ state, isDraftHydrated: draftHydrated, updateState, onComplete });

  const authModal = useFtueAuthModal({
    isAuthenticated,
    parentEmail: state.parentEmail,
    goToStep,
  });

  const goBack = useCallback((fromStep: FTUEStep) => {
    const previousStep = resolveFtueBackStep(fromStep, state.role);
    if (previousStep) {
      goToStep(previousStep);
    }
  }, [goToStep, state.role]);

  const handlers = useFtueStepHandlers({ onComplete, state, updateState, goToStep });

  const handleTryDemo = useCallback(() => setShowDemoFlow(true), []);
  const handleDemoCancel = useCallback(() => setShowDemoFlow(false), []);

  if (!draftHydrated) return null;

  return (
    <>
      <LanguageSwitcherFloat />
      <FTUEStepRenderer
        state={state}
        showDemoFlow={showDemoFlow}
        isParentGuardian={isParentGuardian}
        onStepHandlers={handlers}
        onGoBack={goBack}
        onTryDemo={handleTryDemo}
        onSignIn={authModal.openAuthModal}
        onDemoCancel={handleDemoCancel}
      />

      <AuthModal isOpen={authModal.showAuthModal} onClose={authModal.closeAuthModal} initialTab="signin" />
    </>
  );
}
