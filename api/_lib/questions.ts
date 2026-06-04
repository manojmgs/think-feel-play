export type JsonRecord = Record<string, unknown>;

export const DB_QUESTION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  ARCHIVED: 'archived',
} as const;

export const LEGACY_QUESTION_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ARCHIVED: 'archived',
} as const;

export const ADMIN_ROLES = ['systemAdmin', 'admin'] as const;
export const TEACHER_ROLES = ['teacher', 'teacherAdmin', 'collegeAdmin', 'schoolAdmin', 'orgAdmin'] as const;

type RoleProfile = {
  active_role: string | null;
  roles: string[] | null;
};

export type QuestionRow = {
  id: string;
  creator_profile_id: string;
  content_hash: string;
  question_text: string;
  question_data: JsonRecord | null;
  status: string;
  rejection_reason: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
};

export type QuestionSetRow = {
  id: string;
  creator_profile_id: string;
  name: string;
  module_id: string | null;
  question_ids: string[] | null;
  is_active: boolean;
  created_at: string;
  metadata?: JsonRecord | null;
};

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

export function routeOf(url: URL): string {
  return String(url.searchParams.get('route') || '').trim();
}

export function stringParam(value: string | null | undefined): string {
  return String(value || '').trim();
}

export async function readJson(req: Request): Promise<JsonRecord> {
  return (await req.json().catch(() => ({}))) as JsonRecord;
}

export function toIsoOrNull(value: unknown): string | null {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function profileHasRole(profile: RoleProfile | null, roles: readonly string[]): boolean {
  if (!profile) return false;
  const active = profile.active_role ? [profile.active_role] : [];
  const stored = Array.isArray(profile.roles) ? profile.roles : [];
  return roles.some((role) => active.includes(role) || stored.includes(role));
}

export function isAdminProfile(profile: RoleProfile | null): boolean {
  return profileHasRole(profile, ADMIN_ROLES);
}

export function isTeacherProfile(profile: RoleProfile | null): boolean {
  return profileHasRole(profile, TEACHER_ROLES);
}

export function creatorTypeForProfile(profile: RoleProfile | null): 'teacher' | 'parent' | 'admin' {
  if (isAdminProfile(profile)) return 'admin';
  if (isTeacherProfile(profile)) return 'teacher';
  return 'parent';
}

export async function generateContentHash(questionData: JsonRecord): Promise<string> {
  const data = new TextEncoder().encode(JSON.stringify(questionData));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 64);
}

export function extractQuestionData(body: JsonRecord): JsonRecord {
  const raw = body.question_data ?? body.questionData ?? body.data ?? {};
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...(raw as JsonRecord) } : {};
}

export function questionTextFromData(questionData: JsonRecord, explicitText?: unknown): string {
  if (typeof explicitText === 'string' && explicitText.trim()) return explicitText.trim();

  const scenario = questionData.scenario as JsonRecord | undefined;
  const setup = scenario?.setup as JsonRecord | undefined;
  const challenge = questionData.challenge as JsonRecord | undefined;

  const candidates = [
    setup?.en,
    setup?.hi,
    setup?.es,
    challenge?.en,
    challenge?.hi,
    challenge?.es,
    questionData.question,
    questionData.story,
  ];

  const firstText = candidates.find((value) => typeof value === 'string' && value.trim());
  return typeof firstText === 'string' && firstText.trim()
    ? firstText.trim().slice(0, 500)
    : JSON.stringify(questionData).slice(0, 500);
}

export function dbStatusesForLegacyFilter(status: string): string[] {
  if (status === LEGACY_QUESTION_STATUS.ACTIVE) return [DB_QUESTION_STATUS.APPROVED];
  if (status === LEGACY_QUESTION_STATUS.DRAFT) return [DB_QUESTION_STATUS.PENDING, DB_QUESTION_STATUS.REJECTED];
  if (status === LEGACY_QUESTION_STATUS.ARCHIVED) return [DB_QUESTION_STATUS.ARCHIVED];
  if (Object.values(DB_QUESTION_STATUS).includes(status as (typeof DB_QUESTION_STATUS)[keyof typeof DB_QUESTION_STATUS])) return [status];
  return [DB_QUESTION_STATUS.APPROVED];
}

export function legacyStatusFromDb(status: string): string {
  if (status === DB_QUESTION_STATUS.APPROVED) return LEGACY_QUESTION_STATUS.ACTIVE;
  if (status === DB_QUESTION_STATUS.ARCHIVED) return LEGACY_QUESTION_STATUS.ARCHIVED;
  return LEGACY_QUESTION_STATUS.DRAFT;
}

export function questionMetadata(questionData: JsonRecord): {
  gameType: string | null;
  ageGroup: string | null;
  difficulty: string | null;
  skillFocus: string | null;
  moduleId: string | null;
  bloomLevel: string | null;
  competencyId: string | null;
} {
  return {
    gameType: firstString(questionData.gameType, questionData.game_type, questionData.moduleId, questionData.module_id),
    ageGroup: firstString(questionData.ageBand, questionData.age_group, questionData.ageGroup),
    difficulty: firstString(questionData.difficulty),
    skillFocus: firstString(questionData.subSkill, questionData.skill_focus, questionData.skillFocus),
    moduleId: firstString(questionData.moduleId, questionData.module_id, questionData.gameType, questionData.game_type),
    bloomLevel: firstString(questionData.bloomLevel),
    competencyId: firstString(questionData.competencyId),
  };
}

export function mapQuestionRow(row: QuestionRow): JsonRecord {
  const questionData = { ...((row.question_data ?? {}) as JsonRecord) };
  if (row.rejection_reason) {
    questionData._rejection = {
      reason: row.rejection_reason,
      rejectedAt: row.updated_at,
    };
  }

  const meta = questionMetadata(questionData);
  const creatorType = firstString(questionData.creatorType) || 'parent';

  return {
    id: row.id,
    creator_profile_id: row.creator_profile_id,
    creator_user_id: row.creator_profile_id,
    creator_type: creatorType,
    content_hash: row.content_hash,
    question_text: row.question_text,
    game_type: meta.gameType,
    age_group: meta.ageGroup,
    difficulty: meta.difficulty,
    skill_focus: meta.skillFocus,
    module_id: meta.moduleId,
    bloom_level: meta.bloomLevel,
    competency_id: meta.competencyId,
    translations: questionData.translations ?? null,
    question_data: questionData,
    status: legacyStatusFromDb(row.status),
    db_status: row.status,
    is_approved: row.status === DB_QUESTION_STATUS.APPROVED,
    rejection_reason: row.rejection_reason,
    approved_at: row.approved_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  } satisfies JsonRecord;
}

export function firstString(...values: unknown[]): string | null {
  const found = values.find((value) => typeof value === 'string' && value.trim());
  return typeof found === 'string' && found.trim() ? found.trim() : null;
}

export function asNumber(value: unknown, fallback: number): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function gapForAgeBand(ageBand: string | null): number {
  if (ageBand === '3-5' || ageBand === '5-7') return 5;
  if (ageBand === '14-17') return 20;
  return 10;
}

export async function ensureChildOwnership(
  supabase: any,
  ownerProfileId: string,
  childProfileId: string,
): Promise<{ id: string; age_band: string | null; nickname: string | null }> {
  if (!childProfileId) {
    throw Object.assign(new Error('profileId is required'), { status: 400 });
  }

  const { data, error } = await supabase
    .from('child_profiles')
    .select('id, age_band, nickname')
    .eq('id', childProfileId)
    .eq('owner_profile_id', ownerProfileId)
    .is('deleted_at', null)
    .maybeSingle();

  if (error || !data) {
    throw Object.assign(new Error('Child profile not found or access denied'), { status: 404 });
  }

  return data as { id: string; age_band: string | null; nickname: string | null };
}

export async function ensureQuestionOwnership(
  supabase: any,
  questionId: string,
  profileId: string,
  allowAdmin: boolean,
): Promise<QuestionRow> {
  const { data, error } = await supabase
    .from('custom_questions')
    .select('*')
    .eq('id', questionId)
    .maybeSingle();

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  if (!data) throw Object.assign(new Error('Question not found'), { status: 404 });

  const row = data as QuestionRow;
  if (!allowAdmin && row.creator_profile_id !== profileId) {
    throw Object.assign(new Error('Question not found or access denied'), { status: 404 });
  }

  return row;
}

