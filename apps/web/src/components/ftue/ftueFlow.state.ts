import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS } from './ftue.constants';
import {
  initialFTUEState,
  type FTUEState,
  type FTUEStep,
} from './ftueFlow.types';
import { FtueRole } from './ftue.constants';
import { fromCloudPayload, toCloudPayload } from './ftueFlow.adapter';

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

/**
 * Maps cloud draft payloads to the strongly typed local FTUE state.
 */
export function mapCloudToLocalState(cloudState: Record<string, unknown> | null): FTUEState {
  if (!cloudState) return initialFTUEState;

  return normalizeParentFlowState(normalizeTeacherFlowState(fromCloudPayload(cloudState)));
}

/**
 * Maps local FTUE state back into the cloud-sync payload shape.
 */
export function mapLocalToCloudState(state: FTUEState) {
  return toCloudPayload(state);
}

