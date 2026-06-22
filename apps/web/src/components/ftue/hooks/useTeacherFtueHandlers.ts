/**
 * useTeacherFtueHandlers — Teacher persona FTUE step callbacks.
 *
 * Extracted from useFtueStepHandlers to satisfy SRP (SOLID-S).
 * Each handler: ≤ 30 lines, CC ≤ 10.
 */

import { useCallback } from 'react';
import { consumeFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import { getCurrentConsentVersion } from '@/constants/consent';
import { markFtueCompleted } from '@/services/ftue/ftueCompletionService';
import { FtueRole } from '../ftue.constants';
import type { FTUEState, TeacherPath } from '../ftueFlow.types';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';

// ─── Hook Interface ────────────────────────────────────────────────────────────

export interface UseTeacherFtueHandlersProps {
  onComplete: (state: FTUEState) => void;
  state: FTUEState;
  updateState: (updates: Partial<FTUEState>) => void;
  goToStep: (step: FTUEState['currentStep']) => void;
}

export interface TeacherFtueHandlers {
  handleTeacherAccountComplete: (email: string, fullName?: string) => void;
  handleTeacherConsentComplete: (settings: ConsentSettings) => void;
  handleTeacherPathSelect: (path: TeacherPath) => void;
  handleTeacherSetupComplete: (data: TeacherSetupData) => void;
  handleSchoolCodeJoin: (code: string) => void;
  handleTeacherHeatmapDone: () => Promise<void>;
}

/** Teacher setup form data shape. */
export interface TeacherSetupData {
  name: string;
  email: string;
  institutionName?: string;
  className?: string;
  age?: number;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Teacher-specific FTUE step handlers.
 * Compose into useFtueStepHandlers — do not use directly outside FTUE.
 */
export function useTeacherFtueHandlers({
  onComplete,
  state,
  updateState,
  goToStep,
}: UseTeacherFtueHandlersProps): TeacherFtueHandlers {

  const handleTeacherAccountComplete = useCallback((email: string, fullName?: string) => {
    consumeFtueAuthResumeIntent();
    updateState({
      teacherEmail: email,
      teacherName: fullName?.trim() || null,
      role: FtueRole.Teacher,
    });
    goToStep('consent');
  }, [updateState, goToStep]);

  const handleTeacherConsentComplete = useCallback((settings: ConsentSettings) => {
    updateState({
      consentSettings: settings,
      consentLocale: state.language || 'en',
      consentVersion: getCurrentConsentVersion(),
    });
    goToStep('teacher-path-select');
  }, [state.language, updateState, goToStep]);

  const handleTeacherPathSelect = useCallback((path: TeacherPath) => {
    updateState({ teacherPath: path });
    goToStep('teacher-setup');
  }, [updateState, goToStep]);

  const handleTeacherSetupComplete = useCallback((data: TeacherSetupData) => {
    updateState({
      teacherName: data.name,
      teacherEmail: data.email,
      teacherInstitutionName: data.institutionName ?? null,
      teacherClassName: data.className ?? null,
      role: FtueRole.Teacher,
    });

    // Sprint 4: route by chosen path
    if (state.teacherPath === 'school') {
      goToStep('school-code');
    } else {
      goToStep('teacher-heatmap-wow');
    }
  }, [state.teacherPath, updateState, goToStep]);

  const handleSchoolCodeJoin = useCallback((code: string) => {
    updateState({ schoolCode: code });
    goToStep('teacher-heatmap-wow');
  }, [updateState, goToStep]);

  const handleTeacherHeatmapDone = useCallback(async () => {
    const finalState: FTUEState = {
      ...state,
      role: FtueRole.Teacher,
      isDemoFlow: false,
      currentStep: 'complete',
      tutorialCompleted: true,
    };

    updateState({ currentStep: 'complete', tutorialCompleted: true });

    await markFtueCompleted({ role: finalState.role });
    onComplete(finalState);
  }, [state, updateState, onComplete]);

  return {
    handleTeacherAccountComplete,
    handleTeacherConsentComplete,
    handleTeacherPathSelect,
    handleTeacherSetupComplete,
    handleSchoolCodeJoin,
    handleTeacherHeatmapDone,
  };
}

