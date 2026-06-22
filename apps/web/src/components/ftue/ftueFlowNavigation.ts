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

/**
 * Resolves the previous FTUE step for the active branch.
 */
export function resolveFtueBackStep(step: FTUEStep, role: UserRole | null): FTUEStep | null {
  if (step === 'teacher-account') return 'role';
  if (step === 'consent' && role === FtueRole.Teacher) return 'teacher-account';
  if (step === 'teacher-path-select') return role === FtueRole.Teacher ? 'consent' : 'role';
  if (step === 'teacher-setup') return 'teacher-path-select';
  if (step === 'school-code' || step === 'teacher-heatmap-wow') return 'teacher-setup';
  if (step === 'parent-verification' && role === FtueRole.Parent) return 'value-prop';
  if (step === 'parent-setup' && role === FtueRole.Parent) return 'create-profile';

  const currentIndex = DEFAULT_BACK_STEP_ORDER.indexOf(step);
  if (currentIndex <= 0) return null;
  return DEFAULT_BACK_STEP_ORDER[currentIndex - 1];
}

