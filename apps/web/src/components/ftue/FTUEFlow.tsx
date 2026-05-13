/**
 * FTUEFlow - First-Time User Experience Orchestrator (REFACTORED P1)
 *
 * Simplified orchestrator after extracting:
 * - useFtueDraft: draft hydration & persistence
 * - useFtueStepHandlers: all step callbacks
 * - FTUEStepRenderer: step rendering UI
 *
 * This component focuses on:
 * - State lifecycle management
 * - Demo flow triggering
 * - Auth modal handling
 * - Coordination (≤150 lines)
 */

import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/hooks/use-toast';

// Extracted hooks
import { useFtueDraft } from './hooks/useFtueDraft';
import { useFtueStepHandlers } from './hooks/useFtueStepHandlers';

// Components
import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';
import { FTUEStepRenderer } from './FTUEStepRenderer';
import { AuthModal } from '@/components/auth/AuthModal';
import { ApiClient } from '@/services/api/ApiClient';

import { FtueRole, FTUE_STORAGE_KEYS } from './ftue.constants';
import { AGE_BANDS } from '@/contexts/ThemeContext';
import type { UserRole } from './RoleSelection';

type FTUEStep =
  | 'splash' | 'language' | 'age-gate' | 'role' | 'parent-verification'
  | 'privacy-policy' | 'consent' | 'create-profile' | 'parent-pin' | 'age'
  | 'avatar' | 'parent-setup'
  // Sprint 4: Teacher FTUE multi-step path
  | 'teacher-path-select' | 'teacher-setup' | 'school-code' | 'teacher-heatmap-wow'
  | 'tutorial' | 'complete';

/** Teacher onboarding path — determines whether school-code step appears. */
export type TeacherPath = 'independent' | 'school';

export interface FTUEState {
  currentStep: FTUEStep;
  role: UserRole | null;
  isDemoFlow?: boolean;
  parentEmail: string | null;
  parentName: string | null;
  teacherName?: string | null;
  teacherEmail?: string | null;
  teacherInstitutionName?: string | null;
  teacherClassName?: string | null;
  /** Sprint 4: which teacher onboarding path was chosen */
  teacherPath?: TeacherPath | null;
  /** Sprint 4: school join code (school path only) */
  schoolCode?: string | null;
  consentSettings: any | null;
  /** Sprint 3: GDPR consent version recorded at acceptance time */
  consentVersion?: string | null;
  language: string;
  /** Sprint 3: locale at consent time (GDPR Article 12) */
  consentLocale?: string | null;
  age: number;
  ageGroup: any;
  avatar: any | null;
  parentSettings: any | null;
  tutorialCompleted: boolean;
  parentPinSet?: boolean;
}

const initialState: FTUEState = {
  currentStep: 'splash',
  role: null,
  isDemoFlow: false,
  parentEmail: null,
  parentName: null,
  teacherName: null,
  teacherEmail: null,
  teacherInstitutionName: null,
  teacherClassName: null,
  teacherPath: null,
  schoolCode: null,
  consentSettings: null,
  consentVersion: null,
  consentLocale: null,
  language: '',
  age: 0,
  ageGroup: AGE_BANDS.TINY_EXPLORERS,
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
  parentPinSet: false,
};

interface FTUEFlowProps {
  onComplete: (state: FTUEState) => void;
}

export function FTUEFlow({ onComplete }: FTUEFlowProps) {
  const { user } = useAuth();
  const [showDemoFlow, setShowDemoFlow] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Use extracted draft hook for state + persistence
  const { state, setState, draftHydrated } = useFtueDraft(initialState);

  // Update helper
  const updateState = useCallback((updates: Partial<FTUEState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, [setState]);

  const goToStep = useCallback((step: FTUEStep) => {
    updateState({ currentStep: step });
  }, [updateState]);

  // Parent/guardian intent signal
  const isParentGuardian = (() => {
    try {
      const consent = state.consentSettings as (any & { isParentGuardian?: boolean }) | null;
      const c1 = !!consent && consent.isParentGuardian === true;
      const c2raw = localStorage.getItem(FTUE_STORAGE_KEYS.parentConsent);
      const c2 = c2raw ? (JSON.parse(c2raw) as { consent?: { isParentGuardian?: boolean } })?.consent?.isParentGuardian === true : false;
      return state.role === FtueRole.Parent || c1 || c2;
    } catch {
      return state.role === FtueRole.Parent;
    }
  })();

  // Back navigation
  const goBack = useCallback((fromStep: FTUEStep) => {
    const stepOrder: FTUEStep[] = [
      'splash', 'language', 'role', 'parent-verification', 'privacy-policy', 'consent',
      'parent-pin', 'age', 'avatar', 'parent-setup', 'tutorial'
    ];

    // Teacher-specific back navigation
    if (fromStep === 'teacher-path-select') { goToStep('role'); return; }
    if (fromStep === 'teacher-setup') { goToStep('teacher-path-select'); return; }
    if (fromStep === 'school-code') { goToStep('teacher-setup'); return; }
    if (fromStep === 'teacher-heatmap-wow') { goToStep('teacher-setup'); return; }

    const currentIndex = stepOrder.indexOf(fromStep);
    if (currentIndex > 0) {
      goToStep(stepOrder[currentIndex - 1]);
    }
  }, [goToStep]);

  // Extract all step handlers
  const handlers = useFtueStepHandlers({
    onComplete,
    state,
    updateState,
    goToStep,
  });

  // Demo flow handlers
  const handleTryDemo = () => setShowDemoFlow(true);
  const handleSignIn = () => setShowAuthModal(true);
  const handleDemoCancel = () => setShowDemoFlow(false);

  const handleAuthModalClose = async () => {
    setShowAuthModal(false);
    try {
      const { auth } = await import('@/config/firebase');
      if (auth?.currentUser) {
        window.location.replace('/');
        return;
      }
    } catch {
      // ignore
    }

    // Link pending consent if present
    if (state.parentEmail) {
      try {
        const resp = await ApiClient.parent.linkPending({ email: state.parentEmail });
        const data = (resp as unknown as { data?: { merged?: boolean; reason?: string } })?.data;
        if (data?.merged) {
          toast({ title: 'Account linked', description: 'Creating child profile.' });
          goToStep('parent-pin');
        }
      } catch (err) {
        console.warn('[FTUEFlow] linkPending call failed', err);
      }
    }
  };

  if (!draftHydrated) {
    return null; // Loading state
  }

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
        onSignIn={handleSignIn}
        onDemoCancel={handleDemoCancel}
      />

      <AuthModal isOpen={showAuthModal} onClose={handleAuthModalClose} initialTab="signin" />
    </>
  );
}

