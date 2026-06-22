import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS } from './ftue.constants';
import {
  initialFTUEState,
  type FTUEState,
  type FTUEStep,
  type TeacherPath,
} from './ftueFlow.types';
import { FtueRole } from './ftue.constants';
import type { UserRole } from './RoleSelection';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { AvatarConfig } from './AvatarCreation';
import type { ParentSettings } from './ParentSetup';
import type { AgeGroup } from '@/modules/kid-theme';

const TEACHER_FLOW_STEPS: FTUEStep[] = [
  'teacher-account',
  'consent',
  'teacher-path-select',
  'teacher-setup',
  'school-code',
  'teacher-heatmap-wow',
  'complete',
];

function normalizeTeacherFlowState(state: FTUEState): FTUEState {
  if (state.role !== FtueRole.Teacher) {
    return state;
  }

  if (!TEACHER_FLOW_STEPS.includes(state.currentStep)) {
    return state;
  }

  if (!state.teacherEmail) {
    return { ...state, currentStep: 'teacher-account' };
  }

  if (!state.consentSettings && state.currentStep !== 'teacher-account') {
    return { ...state, currentStep: 'consent' };
  }

  if (!state.teacherPath && ['teacher-setup', 'school-code', 'teacher-heatmap-wow', 'complete'].includes(state.currentStep)) {
    return { ...state, currentStep: 'teacher-path-select' };
  }

  return state;
}

/**
 * Pre-account FTUE steps (chosen before a parent has an authenticated account).
 * In the forward flow a parent's `role` is only set on the `role` step, which
 * comes after these, so a resumed cloud draft with `role === 'parent'` sitting
 * on one of these steps can only be a stranded/clobbered draft.
 */
const PARENT_PREACCOUNT_STEPS: FTUEStep[] = ['splash', 'language'];

/**
 * First incomplete onboarding step for a returning parent, in flow order:
 * consent -> parent-pin -> create-profile.
 */
function resolveFirstIncompleteParentStep(state: FTUEState): FTUEStep {
  if (!state.consentSettings) return 'consent';
  if (!state.parentPinSet) return 'parent-pin';
  return 'create-profile';
}

/**
 * Resumes a returning parent at their first incomplete onboarding step instead
 * of the language/splash screen. Only fires for a `parent` draft stranded on a
 * pre-account step (the clobbered-resume case), so the forward flow is untouched.
 */
function normalizeParentFlowState(state: FTUEState): FTUEState {
  if (state.role !== FtueRole.Parent) {
    return state;
  }

  if (!PARENT_PREACCOUNT_STEPS.includes(state.currentStep)) {
    return state;
  }

  return { ...state, currentStep: resolveFirstIncompleteParentStep(state) };
}

/**
 * Pure selector that determines whether the current FTUE state represents a parent guardian.
 */
export function selectIsParentGuardian(state: FTUEState): boolean {
  try {
    if (state.role === 'parent') return true;
    if (state.consentSettings?.isParentGuardian === true) return true;
    const raw = browserStorage.getItem(FTUE_STORAGE_KEYS.parentConsent);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { consent?: { isParentGuardian?: boolean } };
    return parsed?.consent?.isParentGuardian === true;
  } catch {
    return state.role === 'parent';
  }
}

function sf<T>(cloudState: Record<string, unknown>, key: string, fallback: T): T {
  const value = cloudState[key];
  if (value === undefined || value === null) return fallback;
  return value as T;
}

/**
 * Maps cloud draft payloads to the strongly typed local FTUE state.
 */
export function mapCloudToLocalState(cloudState: Record<string, unknown> | null): FTUEState {
  if (!cloudState) return initialFTUEState;

  return normalizeParentFlowState(normalizeTeacherFlowState({
    currentStep: sf<FTUEStep>(cloudState, 'currentStep', 'splash'),
    role: sf<UserRole | null>(cloudState, 'role', null),
    isDemoFlow: Boolean(cloudState.isDemoFlow),
    parentEmail: sf<string | null>(cloudState, 'parentEmail', null),
    parentName: sf<string | null>(cloudState, 'parentName', null),
    teacherName: sf<string | null>(cloudState, 'teacherName', null),
    teacherEmail: sf<string | null>(cloudState, 'teacherEmail', null),
    teacherInstitutionName: sf<string | null>(cloudState, 'teacherInstitutionName', null),
    teacherClassName: sf<string | null>(cloudState, 'teacherClassName', null),
    teacherPath: sf<TeacherPath | null>(cloudState, 'teacherPath', null),
    schoolCode: sf<string | null>(cloudState, 'schoolCode', null),
    consentSettings: sf<ConsentSettings | null>(cloudState, 'consentSettings', null),
    consentVersion: sf<string | null>(cloudState, 'consentVersion', null),
    consentLocale: sf<string | null>(cloudState, 'consentLocale', null),
    language: sf<string>(cloudState, 'language', ''),
    age: sf<number>(cloudState, 'age', 0),
    childDob: sf<string | null>(cloudState, 'childDob', null),
    ageGroup: sf<AgeGroup>(cloudState, 'ageGroup', initialFTUEState.ageGroup),
    avatar: sf<AvatarConfig | null>(cloudState, 'avatar', null),
    parentSettings: sf<ParentSettings | null>(cloudState, 'parentSettings', null),
    tutorialCompleted: Boolean(cloudState.tutorialCompleted),
    parentPinSet: Boolean(cloudState.parentPinSet),
  }));
}

/**
 * Maps local FTUE state back into the cloud-sync payload shape.
 */
export function mapLocalToCloudState(state: FTUEState) {
  return {
    currentStep: state.currentStep,
    role: state.role,
    isDemoFlow: state.isDemoFlow,
    parentEmail: state.parentEmail,
    parentName: state.parentName,
    teacherName: state.teacherName,
    teacherEmail: state.teacherEmail,
    teacherInstitutionName: state.teacherInstitutionName,
    teacherClassName: state.teacherClassName,
    teacherPath: state.teacherPath,
    schoolCode: state.schoolCode,
    consentSettings: state.consentSettings,
    consentVersion: state.consentVersion,
    consentLocale: state.consentLocale,
    language: state.language,
    age: state.age,
    childDob: state.childDob,
    ageGroup: state.ageGroup,
    avatar: state.avatar,
    parentSettings: state.parentSettings,
    tutorialCompleted: state.tutorialCompleted,
    parentPinSet: state.parentPinSet,
  } as const;
}

