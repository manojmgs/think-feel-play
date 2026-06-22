import { FtueRole } from './ftue.constants';
import type { FTUEStep } from './ftueFlow.types';
import type { UserRole } from './RoleSelection';

const DEFAULT_BACK_STEP_ORDER: FTUEStep[] = [
  'splash',
  'language',
  'role',
  'value-prop',
  'parent-verification',
  'privacy-policy',
  'consent',
  'parent-pin',
  'create-profile',
  'age',
  'avatar',
  'parent-setup',
  'tutorial',
];

type BackStepStrategy = (role: UserRole | null) => FTUEStep | null | undefined;

const BACK_STEP_STRATEGIES: Partial<Record<FTUEStep, BackStepStrategy>> = {
  'teacher-account': () => 'role',
  consent: (role) => role === FtueRole.Teacher ? 'teacher-account' : undefined,
  'teacher-path-select': (role) => role === FtueRole.Teacher ? 'consent' : 'role',
  'teacher-setup': () => 'teacher-path-select',
  'school-code': () => 'teacher-setup',
  'teacher-heatmap-wow': () => 'teacher-setup',
  'parent-verification': (role) => role === FtueRole.Parent ? 'value-prop' : undefined,
  'parent-setup': (role) => role === FtueRole.Parent ? 'create-profile' : undefined,
};

function resolveDefaultBackStep(step: FTUEStep): FTUEStep | null {
  const currentIndex = DEFAULT_BACK_STEP_ORDER.indexOf(step);
  if (currentIndex <= 0) return null;
  return DEFAULT_BACK_STEP_ORDER[currentIndex - 1];
}

/**
 * Resolves the previous FTUE step for the active branch.
 */
export function resolveFtueBackStep(step: FTUEStep, role: UserRole | null): FTUEStep | null {
  const strategyStep = BACK_STEP_STRATEGIES[step]?.(role);
  return strategyStep === undefined ? resolveDefaultBackStep(step) : strategyStep;
}

