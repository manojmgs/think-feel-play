type JsonRecord = Record<string, unknown>;

export type FtueApiRole = 'parent' | 'kid' | 'teacher';

const CLIENT_DRAFT_KEYS = [
  'currentStep',
  'role',
  'isDemoFlow',
  'parentEmail',
  'parentName',
  'teacherName',
  'teacherEmail',
  'teacherInstitutionName',
  'teacherClassName',
  'teacherPath',
  'schoolCode',
  'consentSettings',
  'consentVersion',
  'consentLocale',
  'language',
  'age',
  'childDob',
  'ageGroup',
  'avatar',
  'parentSettings',
  'tutorialCompleted',
  'parentPinSet',
  'firstChildDeferred',
] as const;

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as JsonRecord
    : null;
}

function nonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function nullableString(value: unknown): string | null | undefined {
  if (value === null) return null;
  return nonEmptyString(value);
}

function nullableBoolean(value: unknown): boolean | null | undefined {
  if (value === null) return null;
  return typeof value === 'boolean' ? value : undefined;
}

function nullableNumber(value: unknown): number | null | undefined {
  if (value === null) return null;
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function assignIfDefined(target: JsonRecord, key: string, value: unknown): void {
  if (value !== undefined) {
    target[key] = value;
  }
}

function pickDraftState(payload: JsonRecord): JsonRecord {
  const draftState: JsonRecord = {};
  for (const key of CLIENT_DRAFT_KEYS) {
    if (payload[key] !== undefined) {
      draftState[key] = payload[key];
    }
  }
  return draftState;
}

function buildAvatarEnvelope(draftState: JsonRecord): JsonRecord | null {
  const avatar = asRecord(draftState.avatar);
  if (Object.keys(draftState).length === 0 && !avatar) {
    return null;
  }

  const envelope: JsonRecord = { draftState };
  if (avatar) {
    envelope.avatar = avatar;
  }
  return envelope;
}

function readDraftEnvelope(value: unknown): { draftState: JsonRecord; avatar: JsonRecord | null } {
  const record = asRecord(value);
  if (!record) {
    return { draftState: {}, avatar: null };
  }

  const draftState = asRecord(record.draftState) ?? {};
  const avatar = asRecord(record.avatar)
    ?? (record.draftState ? null : record);

  return { draftState, avatar };
}

function deriveParentStep(state: JsonRecord): string {
  const currentStep = nonEmptyString(state.currentStep);
  if (currentStep) return currentStep;
  if (state.tutorialCompleted === true) return 'complete';
  if (asRecord(state.parentSettings)) return 'tutorial';
  if (asRecord(state.avatar)?.name) return 'parent-setup';
  if (state.parentPinSet === true) return 'create-profile';
  if (nonEmptyString(state.consentVersion) || asRecord(state.consentSettings)) return 'parent-pin';
  if (nonEmptyString(state.parentEmail) || nonEmptyString(state.parentName) || state.role === 'parent') return 'consent';
  return 'parent-verification';
}

function deriveKidStep(state: JsonRecord): string {
  const currentStep = nonEmptyString(state.currentStep);
  if (currentStep) return currentStep;
  if (state.tutorialCompleted === true) return 'complete';
  if (asRecord(state.parentSettings)) return 'tutorial';
  if (asRecord(state.avatar)) return 'parent-setup';
  if (nullableNumber(state.age) !== undefined || nonEmptyString(state.ageGroup)) return 'avatar';
  return 'age';
}

function deriveTeacherStep(state: JsonRecord): string {
  const currentStep = nonEmptyString(state.currentStep);
  if (currentStep) return currentStep;
  if (state.tutorialCompleted === true) return 'complete';
  if (nonEmptyString(state.teacherInstitutionName) || nonEmptyString(state.teacherClassName)) return 'teacher-heatmap-wow';
  if (nonEmptyString(state.schoolCode)) return 'teacher-heatmap-wow';
  if (nonEmptyString(state.teacherPath) === 'school') return 'school-code';
  if (nonEmptyString(state.teacherPath)) return 'teacher-setup';
  if (nonEmptyString(state.consentVersion) || asRecord(state.consentSettings)) return 'teacher-path-select';
  if (nonEmptyString(state.teacherEmail)) return 'consent';
  return 'teacher-account';
}

function deriveStep(role: FtueApiRole, state: JsonRecord): string {
  switch (role) {
    case 'parent':
      return deriveParentStep(state);
    case 'teacher':
      return deriveTeacherStep(state);
    case 'kid':
    default:
      return deriveKidStep(state);
  }
}

export function hasFtueDraftPayload(payload: JsonRecord): boolean {
  return Object.keys(pickDraftState(payload)).length > 0;
}

export function mapFtueDraftToRow(
  role: FtueApiRole,
  authUserId: string,
  payload: JsonRecord,
  timestamp = new Date().toISOString(),
): JsonRecord {
  const draftState = pickDraftState(payload);
  const row: JsonRecord = {
    auth_user_id: authUserId,
    role,
    updated_at: timestamp,
    sync_status: 'synced',
  };

  assignIfDefined(row, 'language', nonEmptyString(payload.language));
  assignIfDefined(row, 'age_group', nullableString(payload.ageGroup));

  if (payload.currentStep === 'complete') {
    row.completed_at = timestamp;
  }

  if (role === 'parent') {
    assignIfDefined(row, 'parent_email', nullableString(payload.parentEmail));
    assignIfDefined(row, 'parent_name', nullableString(payload.parentName));
    assignIfDefined(row, 'parent_pin_set', nullableBoolean(payload.parentPinSet));
    assignIfDefined(row, 'parent_consent_version', nullableString(payload.consentVersion));
  }

  if (role === 'kid') {
    const avatar = asRecord(payload.avatar);
    assignIfDefined(row, 'kid_name', nullableString(avatar?.name));
    assignIfDefined(row, 'kid_age', nullableNumber(payload.age));
  }

  if (role === 'teacher') {
    assignIfDefined(row, 'teacher_name', nullableString(payload.teacherName));
    assignIfDefined(row, 'teacher_email', nullableString(payload.teacherEmail));
    assignIfDefined(row, 'teacher_institution', nullableString(payload.teacherInstitutionName));
    assignIfDefined(row, 'teacher_path', nullableString(payload.teacherPath));
    assignIfDefined(row, 'school_code', nullableString(payload.schoolCode));
  }

  const avatarEnvelope = buildAvatarEnvelope(draftState);
  assignIfDefined(row, 'avatar_config', avatarEnvelope);

  return row;
}

export function mapFtueRowToDraft(role: FtueApiRole, row: JsonRecord | null): JsonRecord | null {
  if (!row) return null;

  const { draftState, avatar } = readDraftEnvelope(row.avatar_config);
  const nextState: JsonRecord = { ...draftState };

  nextState.role = role;
  assignIfDefined(nextState, 'language', nonEmptyString(row.language));
  assignIfDefined(nextState, 'ageGroup', nullableString(row.age_group));

  if (avatar && nextState.avatar === undefined) {
    nextState.avatar = avatar;
  }

  if (role === 'parent') {
    assignIfDefined(nextState, 'parentEmail', nullableString(row.parent_email));
    assignIfDefined(nextState, 'parentName', nullableString(row.parent_name));
    assignIfDefined(nextState, 'parentPinSet', nullableBoolean(row.parent_pin_set));
    assignIfDefined(nextState, 'consentVersion', nullableString(row.parent_consent_version));
  }

  if (role === 'kid') {
    assignIfDefined(nextState, 'age', nullableNumber(row.kid_age));
    if (!asRecord(nextState.avatar)) {
      const kidName = nullableString(row.kid_name);
      if (kidName) {
        nextState.avatar = { name: kidName };
      }
    }
  }

  if (role === 'teacher') {
    assignIfDefined(nextState, 'teacherName', nullableString(row.teacher_name));
    assignIfDefined(nextState, 'teacherEmail', nullableString(row.teacher_email));
    assignIfDefined(nextState, 'teacherInstitutionName', nullableString(row.teacher_institution));
    assignIfDefined(nextState, 'teacherPath', nullableString(row.teacher_path));
    assignIfDefined(nextState, 'schoolCode', nullableString(row.school_code));
  }

  if (row.completed_at && nextState.tutorialCompleted === undefined) {
    nextState.tutorialCompleted = true;
  }

  if (nextState.currentStep === undefined) {
    nextState.currentStep = deriveStep(role, nextState);
  }

  return nextState;
}