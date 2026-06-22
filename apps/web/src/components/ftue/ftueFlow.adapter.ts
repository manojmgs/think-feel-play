import { AGE_BANDS, type AgeGroup } from '@/modules/kid-theme';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { AvatarConfig } from './AvatarCreation';
import type { ParentSettings } from './ParentSetup';
import type { UserRole } from './RoleSelection';
import type { FTUEState, FTUEStep, TeacherPath } from './ftueFlow.types';

export type FTUECloudPayload = Readonly<{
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
  consentLocale?: string | null;
  language: string;
  age: number;
  childDob?: string | null;
  ageGroup: AgeGroup;
  avatar: AvatarConfig | null;
  parentSettings: ParentSettings | null;
  tutorialCompleted: boolean;
  parentPinSet?: boolean;
}>;

function readField<T>(payload: Record<string, unknown>, key: keyof FTUECloudPayload, fallback: T): T {
  const value = payload[key];
  if (value === undefined || value === null) return fallback;
  return value as T;
}

export function fromCloudPayload(payload: Record<string, unknown>): FTUEState {
  return {
    currentStep: readField<FTUEStep>(payload, 'currentStep', 'splash'),
    role: readField<UserRole | null>(payload, 'role', null),
    isDemoFlow: Boolean(payload.isDemoFlow),
    parentEmail: readField<string | null>(payload, 'parentEmail', null),
    parentName: readField<string | null>(payload, 'parentName', null),
    teacherName: readField<string | null>(payload, 'teacherName', null),
    teacherEmail: readField<string | null>(payload, 'teacherEmail', null),
    teacherInstitutionName: readField<string | null>(payload, 'teacherInstitutionName', null),
    teacherClassName: readField<string | null>(payload, 'teacherClassName', null),
    teacherPath: readField<TeacherPath | null>(payload, 'teacherPath', null),
    schoolCode: readField<string | null>(payload, 'schoolCode', null),
    consentSettings: readField<ConsentSettings | null>(payload, 'consentSettings', null),
    consentVersion: readField<string | null>(payload, 'consentVersion', null),
    consentLocale: readField<string | null>(payload, 'consentLocale', null),
    language: readField<string>(payload, 'language', ''),
    age: readField<number>(payload, 'age', 0),
    childDob: readField<string | null>(payload, 'childDob', null),
    ageGroup: readField<AgeGroup>(payload, 'ageGroup', AGE_BANDS.TINY_EXPLORERS),
    avatar: readField<AvatarConfig | null>(payload, 'avatar', null),
    parentSettings: readField<ParentSettings | null>(payload, 'parentSettings', null),
    tutorialCompleted: Boolean(payload.tutorialCompleted),
    parentPinSet: Boolean(payload.parentPinSet),
  };
}

export function toCloudPayload(state: FTUEState): FTUECloudPayload {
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
  };
}
