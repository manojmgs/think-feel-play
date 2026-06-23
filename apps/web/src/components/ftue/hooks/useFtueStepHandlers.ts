/**
 * useFtueStepHandlers — Composition hook for all FTUE step callbacks.
 *
 * Design pattern: Strategy composition (Sprint K3 roleService.ts Strategy pattern).
 * Composes persona-specific handlers:
 *   - useParentFtueHandlers  (parent + common handlers)
 *   - useTeacherFtueHandlers (teacher-specific)
 *   - Common handlers inline (splash, language, role, age, avatar)
 *
 * Each sub-handler file: ≤ 150 lines, CC ≤ 10 per function.
 * This file: composition only — no business logic.
 */

import { useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SupportedLanguage } from '@/contexts/i18n';
import { useTheme, type AgeGroup } from '@/modules/kid-theme';
import { FtueRole } from '../ftue.constants';
import { consumeFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import type { FTUEState } from '../ftueFlow.types';
import type { AvatarConfig } from '../AvatarCreation';
import type { ParentChildProfileData } from '../ParentChildProfileStep';
import type { UserRole } from '../RoleSelection';
import { useParentFtueHandlers } from './useParentFtueHandlers';
export { scheduleConsentCloudSyncForTest } from './useParentFtueHandlers';
import { useTeacherFtueHandlers, type TeacherSetupData } from './useTeacherFtueHandlers';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import { createInitialConfig } from '../avatarCreation/avatarCreation.domain';

// ─── Composition Input ─────────────────��──────────────────────────────────────

interface UseStepHandlersProps {
  onComplete: (state: FTUEState) => void;
  state: FTUEState;
  updateState: (updates: Partial<FTUEState>) => void;
  goToStep: (step: FTUEState['currentStep']) => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Composes all FTUE step handlers for use by FTUEFlow.
 * Sub-handlers are defined in useParentFtueHandlers / useTeacherFtueHandlers.
 */
export function useFtueStepHandlers({ onComplete, state, updateState, goToStep }: UseStepHandlersProps) {
  const { setAgeGroup } = useTheme();
  const { setLanguage } = useLanguage();

  // ── Common Handlers (splash, language, role, age, avatar) ─────────────────

  const handleSplashComplete = useCallback(() => {
    goToStep('language');
  }, [goToStep]);

  /** P0 FIX: setLanguage must update LanguageContext so all subsequent screens use the chosen language. */
  const handleLanguageComplete = useCallback((language: string) => {
    updateState({ language });
    setLanguage(language as SupportedLanguage);
    goToStep('role');
  }, [updateState, setLanguage, goToStep]);

  const handleRoleSelect = useCallback((role: UserRole) => {
    updateState({ role });
    if (role === FtueRole.Teacher) {
      goToStep('teacher-account');
      return;
    }
    if (role === FtueRole.Parent) {
      goToStep('value-prop');
      return;
    }
    goToStep('parent-verification');
  }, [updateState, goToStep]);

  const handleValuePropContinue = useCallback(() => {
    if (state.role === FtueRole.Parent) {
      goToStep('parent-verification');
    } else {
      goToStep('role');
    }
  }, [goToStep, state.role]);

  const handleParentVerified = useCallback((email: string, fullName?: string) => {
    updateState({ parentEmail: email, parentName: fullName ?? null });
    const resumeIntent = consumeFtueAuthResumeIntent();
    if (resumeIntent?.intendedNextStep === 'consent') {
      goToStep('consent');
      return;
    }
    goToStep('privacy-policy');
  }, [updateState, goToStep]);

  const handleAgeComplete = useCallback((age: number, ageGroup: AgeGroup) => {
    updateState({ age, ageGroup });
    setAgeGroup(ageGroup);
    goToStep('avatar');
  }, [updateState, setAgeGroup, goToStep]);

  const handleCreateProfileComplete = useCallback((profile: ParentChildProfileData) => {
    updateState({
      age: profile.age,
      childDob: profile.dob,
      ageGroup: profile.ageGroup,
      avatar: {
        ...createInitialConfig(profile.ageGroup),
        name: profile.name,
        emoji: profile.avatar,
      },
    });
    setAgeGroup(profile.ageGroup);
    goToStep('parent-setup');
  }, [goToStep, setAgeGroup, updateState]);

  const handleAvatarComplete = useCallback((avatar: AvatarConfig) => {
    updateState({ avatar });
    goToStep('parent-setup');
  }, [updateState, goToStep]);

  // ── Persona-Specific Handlers (via Strategy sub-hooks) ────────────────────

  const parentHandlers = useParentFtueHandlers({ onComplete, state, updateState, goToStep });
  const teacherHandlers = useTeacherFtueHandlers({ onComplete, state, updateState, goToStep });

  return {
    // Common
    handleSplashComplete,
    handleLanguageComplete,
    handleRoleSelect,
    handleValuePropContinue,
    handleParentVerified,
    handleAgeComplete,
    handleCreateProfileComplete,
    handleCreateProfileSkip: parentHandlers.handleCreateProfileSkip,
    handleAvatarComplete,
    // Parent
    handlePrivacyPolicyAccept: parentHandlers.handlePrivacyPolicyAccept,
    handleConsentComplete: parentHandlers.handleConsentComplete,
    handleParentPinComplete: parentHandlers.handleParentPinComplete,
    handleParentSetupComplete: parentHandlers.handleParentSetupComplete,
    handleParentSetupSkip: parentHandlers.handleParentSetupSkip,
    handleTutorialComplete: parentHandlers.handleTutorialComplete,
    handleDemoComplete: parentHandlers.handleDemoComplete,
    // Teacher
    handleTeacherAccountComplete: teacherHandlers.handleTeacherAccountComplete,
    handleTeacherConsentComplete: teacherHandlers.handleTeacherConsentComplete,
    handleTeacherPathSelect: teacherHandlers.handleTeacherPathSelect,
    handleTeacherSetupComplete: teacherHandlers.handleTeacherSetupComplete as (data: TeacherSetupData) => void,
    handleSchoolCodeJoin: teacherHandlers.handleSchoolCodeJoin,
    handleTeacherHeatmapDone: teacherHandlers.handleTeacherHeatmapDone,
  };
}

