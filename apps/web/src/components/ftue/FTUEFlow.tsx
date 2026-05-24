/**
 * FTUEFlow - First-Time User Experience Orchestrator (Sprint K3 refactored)
 *
 * Responsibilities (≤ 150 lines):
 *  - Cloud state lifecycle via useFTUECloudSync
 *  - Language sync from cloud → LanguageContext
 *  - Auto-skip (PIN / re-entry / verification) via useFtueAutoSkip
 *  - Demo → AuthModal coordination
 *  - Rendering delegated to FTUEStepRenderer
 */

import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { CloudLanguageService } from '@/services/language/cloudLanguageService';
import type { SupportedLanguage } from '@/contexts/i18n';

// Extracted hooks
import { useFtueStepHandlers } from './hooks/useFtueStepHandlers';
import { useFTUECloudSync } from '@/hooks/useFTUECloudSync';
import { useFtueAutoSkip } from '@/hooks/useFtueAutoSkip';

// Components
import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';
import { FTUEStepRenderer } from './FTUEStepRenderer';
import { AuthModal } from '@/components/auth/AuthModal';
import { ApiClient } from '@/services/api/ApiClient';

import { FtueRole, FTUE_STORAGE_KEYS } from './ftue.constants';
import { AGE_BANDS, type AgeGroup } from '@/modules/kid-theme';
import type { UserRole } from './RoleSelection';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { AvatarConfig } from './AvatarCreation';
import type { ParentSettings } from './ParentSetup';

// ─── Types ────────────────────────────────────────────────────────────────────

type FTUEStep =
  | 'splash' | 'language' | 'age-gate' | 'role' | 'parent-verification'
  | 'value-prop'
  | 'privacy-policy' | 'consent' | 'create-profile' | 'parent-pin' | 'age'
  | 'avatar' | 'parent-setup'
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
  teacherPath?: TeacherPath | null;
  schoolCode?: string | null;
  consentSettings: ConsentSettings | null;
  consentVersion?: string | null;
  language: string;
  consentLocale?: string | null;
  age: number;
  ageGroup: AgeGroup;
  avatar: AvatarConfig | null;
  parentSettings: ParentSettings | null;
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

// ─── Pure module-level helpers (CC = 0 in component) ─────────────────────────

/** Pure selector — is the current user/state representing a parent/guardian? */
function selectIsParentGuardian(state: FTUEState, storage: typeof browserStorage): boolean {
  try {
    if (state.role === FtueRole.Parent) return true;
    if (state.consentSettings?.isParentGuardian === true) return true;
    const raw = storage.getItem(FTUE_STORAGE_KEYS.parentConsent);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { consent?: { isParentGuardian?: boolean } };
    return parsed?.consent?.isParentGuardian === true;
  } catch {
    return state.role === FtueRole.Parent;
  }
}

/**
 * Safe runtime field accessor for unknown cloud payloads.
 * Single branch (CC = 2) regardless of how many fields are accessed.
 */
function sf<T>(cs: Record<string, unknown>, key: string, fallback: T): T {
  const v = cs[key];
  if (v === undefined || v === null) return fallback;
  return v as T;
}

/** Map cloud state (runtime Record) → strongly-typed local FTUEState. */
function mapCloudToLocalState(cs: Record<string, unknown> | null): FTUEState {
  if (!cs) return initialState;
  return {
    currentStep: sf<FTUEStep>(cs, 'currentStep', 'splash'),
    role:        sf<UserRole | null>(cs, 'role', null),
    isDemoFlow:  Boolean(cs['isDemoFlow']),
    parentEmail: sf<string | null>(cs, 'parentEmail', null),
    parentName:  sf<string | null>(cs, 'parentName', null),
    teacherName: sf<string | null>(cs, 'teacherName', null),
    teacherEmail:             sf<string | null>(cs, 'teacherEmail', null),
    teacherInstitutionName:   sf<string | null>(cs, 'teacherInstitutionName', null),
    teacherClassName:         sf<string | null>(cs, 'teacherClassName', null),
    teacherPath:  sf<TeacherPath | null>(cs, 'teacherPath', null),
    schoolCode:   sf<string | null>(cs, 'schoolCode', null),
    consentSettings: sf<ConsentSettings | null>(cs, 'consentSettings', null),
    consentVersion:  sf<string | null>(cs, 'consentVersion', null),
    consentLocale:   sf<string | null>(cs, 'consentLocale', null),
    language:         sf<string>(cs, 'language', ''),
    age:              sf<number>(cs, 'age', 0),
    ageGroup:         sf<AgeGroup>(cs, 'ageGroup', AGE_BANDS.TINY_EXPLORERS),
    avatar:           sf<AvatarConfig | null>(cs, 'avatar', null),
    parentSettings:   sf<ParentSettings | null>(cs, 'parentSettings', null),
    tutorialCompleted: Boolean(cs['tutorialCompleted']),
    parentPinSet:      Boolean(cs['parentPinSet']),
  };
}

/** Map strongly-typed local FTUEState → cloud state payload. */
function mapLocalToCloudState(s: FTUEState) {
  return {
    currentStep: s.currentStep, role: s.role, isDemoFlow: s.isDemoFlow,
    parentEmail: s.parentEmail, parentName: s.parentName,
    teacherName: s.teacherName, teacherEmail: s.teacherEmail,
    teacherInstitutionName: s.teacherInstitutionName, teacherClassName: s.teacherClassName,
    teacherPath: s.teacherPath, schoolCode: s.schoolCode,
    consentSettings: s.consentSettings, consentVersion: s.consentVersion, consentLocale: s.consentLocale,
    language: s.language, age: s.age, ageGroup: s.ageGroup,
    avatar: s.avatar, parentSettings: s.parentSettings,
    tutorialCompleted: s.tutorialCompleted, parentPinSet: s.parentPinSet,
  } as const;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function FTUEFlow({ onComplete }: FTUEFlowProps) {
  const { isAuthenticated } = useAuth();
  const { language: contextLanguage, setLanguage } = useLanguage();
  const [showDemoFlow, setShowDemoFlow] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const {
    state: cloudState,
    setState: setCloudState,
    isLoading: ftueIsLoading,
  } = useFTUECloudSync('parent');

  const state = mapCloudToLocalState((cloudState as unknown) as Record<string, unknown> | null);
  const draftHydrated = !ftueIsLoading;

  /**
   * FIX: Pass a functional updater to setCloudState so React batches correctly.
   */
  const setState = useCallback((updater: FTUEState | ((prev: FTUEState) => FTUEState)) => {
    setCloudState((prevCloud) => {
      const prevLocal = mapCloudToLocalState((prevCloud as unknown) as Record<string, unknown> | null);
      const newLocal = typeof updater === 'function' ? updater(prevLocal) : updater;
      return mapLocalToCloudState(newLocal) as unknown as typeof prevCloud;
    });
  }, [setCloudState]); // `state` removed — functional update handles staleness

  const updateState = useCallback((updates: Partial<FTUEState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, [setState]);

  const goToStep = useCallback((step: FTUEStep) => {
    updateState({ currentStep: step });
  }, [updateState]);

  // Language sync: cloud → LanguageContext (runs once after hydration)
  useEffect(() => {
    if (!draftHydrated) return;
    void (async () => {
      const cloudLanguage = await CloudLanguageService.getLanguagePreference(isAuthenticated);
      if (cloudLanguage && cloudLanguage !== contextLanguage) {
        setLanguage(cloudLanguage as SupportedLanguage);
      }
      if (state.language === '' && cloudLanguage) {
        setState(prev => ({ ...prev, language: cloudLanguage }));
      }
      if (isAuthenticated) {
        await CloudLanguageService.retrySyncQueue(isAuthenticated);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftHydrated, isAuthenticated]);

  // Auto-skip effects (PIN / re-entry / verification) — extracted to useFtueAutoSkip
  useFtueAutoSkip({ state, isDraftHydrated: draftHydrated, updateState, onComplete });

  // Guard: if cloud state already has parentPinSet=true but step is stuck at parent-pin,
  // advance to age. Handles case where two rapid setState calls lost the goToStep('age').
  useEffect(() => {
    if (state.parentPinSet && state.currentStep === 'parent-pin') {
      updateState({ currentStep: 'age' });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.parentPinSet, state.currentStep]);

  const isParentGuardian = selectIsParentGuardian(state, browserStorage);

  const goBack = useCallback((fromStep: FTUEStep) => {
    const stepOrder: FTUEStep[] = [
      'splash', 'language', 'role', 'value-prop', 'parent-verification', 'privacy-policy', 'consent',
      'parent-pin', 'age', 'avatar', 'parent-setup', 'tutorial',
    ];
    if (fromStep === 'teacher-path-select') { goToStep('role'); return; }
    if (fromStep === 'teacher-setup') { goToStep('teacher-path-select'); return; }
    if (fromStep === 'school-code') { goToStep('teacher-setup'); return; }
    if (fromStep === 'teacher-heatmap-wow') { goToStep('teacher-setup'); return; }
    if (fromStep === 'parent-verification' && state.role === FtueRole.Parent) {
      goToStep('value-prop');
      return;
    }
    const currentIndex = stepOrder.indexOf(fromStep);
    if (currentIndex > 0) goToStep(stepOrder[currentIndex - 1]);
  }, [goToStep, state.role]);

  const handlers = useFtueStepHandlers({ onComplete, state, updateState, goToStep });

  const handleTryDemo = () => setShowDemoFlow(true);
  const handleSignIn = () => setShowAuthModal(true);
  const handleDemoCancel = () => setShowDemoFlow(false);

  const handleAuthModalClose = async () => {
    setShowAuthModal(false);
    if (isAuthenticated) { window.location.replace('/'); return; }
    if (state.parentEmail) {
      try {
        const resp = await ApiClient.parent.linkPending({ email: state.parentEmail });
        const data = (resp as unknown as { data?: { merged?: boolean } })?.data;
        if (data?.merged) {
          toast({ title: 'Account linked', description: 'Creating child profile.' });
          goToStep('parent-pin');
        }
      } catch (err) {
        console.warn('[FTUEFlow] linkPending call failed', err);
      }
    }
  };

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
        onSignIn={handleSignIn}
        onDemoCancel={handleDemoCancel}
      />

      <AuthModal isOpen={showAuthModal} onClose={handleAuthModalClose} initialTab="signin" />
    </>
  );
}
