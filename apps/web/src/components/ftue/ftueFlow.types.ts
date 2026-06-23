import { AGE_BANDS, type AgeGroup } from '@/modules/kid-theme';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { AvatarConfig } from './AvatarCreation';
import type { ParentSettings } from './ParentSetup';
import type { UserRole } from './RoleSelection';

/**
 * Ordered FTUE step union used by the orchestration layer.
 */
export type FTUEStep =
  | 'splash'
  | 'language'
  | 'age-gate'
  | 'role'
  | 'parent-verification'
  | 'value-prop'
  | 'privacy-policy'
  | 'consent'
  | 'create-profile'
  | 'parent-pin'
  | 'age'
  | 'avatar'
  | 'parent-setup'
  | 'teacher-account'
  | 'teacher-path-select'
  | 'teacher-setup'
  | 'school-code'
  | 'teacher-heatmap-wow'
  | 'tutorial'
  | 'complete';

/**
 * Teacher onboarding path — determines whether the school-code step appears.
 */
export type TeacherPath = 'independent' | 'school';

/**
 * Strongly typed FTUE state shared across the onboarding flow.
 */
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
  childDob?: string | null;
  ageGroup: AgeGroup;
  avatar: AvatarConfig | null;
  parentSettings: ParentSettings | null;
  tutorialCompleted: boolean;
  parentPinSet?: boolean;
  firstChildDeferred?: boolean;
}

/**
 * Canonical empty FTUE state used for local and cloud hydration fallbacks.
 */
export const initialFTUEState: FTUEState = {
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
  childDob: null,
  ageGroup: AGE_BANDS.TINY_EXPLORERS,
  avatar: null,
  parentSettings: null,
  tutorialCompleted: false,
  parentPinSet: false,
  firstChildDeferred: false,
};

