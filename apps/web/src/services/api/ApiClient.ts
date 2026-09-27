/**
 * API Client - Frontend service for communicating with backend
 *
 * - Supabase token injection
 * - Request/response transformation
 * - Offline fallback to localStorage
 */

import { supabase } from '@/lib/supabase';
import { getAccessTokenSafe, getSessionSafe } from '@/contexts/auth/sessionAccess';
import type { FtueRoleValue } from '@/components/ftue/ftue.constants';
import type { FTUEStep } from '@/components/ftue/ftueFlow.types';
import { buildServerlessUrl, getServerlessBaseUrlCandidates } from './serverlessBaseUrl';
import { ageFromDob, getAgeBandFromAge, midpointAgeForBand } from '@/config/ageBands';
import type { EvidenceRecord } from '@/components/game/languagebee/types/skillEvidence';

const SUPABASE_FUNCTIONS_BASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SCHOOL_INVITE_CODE_LENGTH = 6;

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  skipAuth?: boolean;
  timeout?: number;
}

// Temporary type placeholders (to be replaced with proper interfaces)
/* eslint-disable @typescript-eslint/no-explicit-any */
type User = any;
type Profile = any;
type CreateProfileData = any;
type ProfileStats = any;
type GameSession = any;
type CreateSessionData = any;
type UpdateSessionData = any;
type QuestionAttempt = any;
type Assignment = any;
type CreateAssignmentData = any;
type CustomQuestion = any;
type CreateQuestionData = any;
type QuestionHistory = any;
type QuestionPool = any;
type AnalyticsEvent = any;
type AnalyticsSummary = any;
type ProfileAnalytics = any;
type NotificationList = any;
type HealthStatus = any;

function success<T>(data: T, status = 200): ApiResponse<T> {
  return { data, error: null, status };
}

function failure<T>(error: string, status: number): ApiResponse<T> {
  return { data: null, error, status };
}

function supabaseErrorMessage(error: { message?: string } | null, fallback = 'Request failed'): string {
  return error?.message ?? fallback;
}

/**
 * Resolve the canonical age fields to persist for a child write. `date_of_birth` is the
 * source of truth; `age_band` is always derived from it (or an explicit band/age fallback
 * for legacy callers). Returns `undefined` fields when the caller did not supply age data,
 * so updates only touch what changed.
 */
function resolveChildAgeWrite(payload: Record<string, unknown>): { dob?: string | null; ageBand?: string } {
  const dob = (typeof payload.date_of_birth === 'string' && payload.date_of_birth)
    ? payload.date_of_birth
    : (typeof payload.dob === 'string' && payload.dob ? payload.dob : undefined);
  const explicitBand = String(payload.age_band ?? payload.ageGroup ?? '').trim() || undefined;
  const ageInput = dob ? ageFromDob(dob) : (payload.age != null ? Number(payload.age) : undefined);
  const ageDerivedDob = !dob && typeof ageInput === 'number' && Number.isFinite(ageInput)
    ? `${new Date().getFullYear() - ageInput}-01-01`
    : undefined;
  const ageBand = explicitBand ?? (typeof ageInput === 'number' ? getAgeBandFromAge(ageInput) : undefined);
  return { dob: dob ?? ageDerivedDob ?? (payload.date_of_birth === null ? null : undefined), ageBand };
}


/**
 * Normalizes a raw `child_profiles` DB row into the client profile shape used by the
 * profile hydration/sync layer. The DB uses `nickname`/`age_band`/`avatar_url`/`date_of_birth`,
 * but the client mappers read `name`/`avatar`/`age`/`dob`.
 *
 * `date_of_birth` is canonical: when present, exact age is DERIVED from it. Rows created
 * before DOB capture (legacy) fall back to the age-band midpoint for display only.
 */
function normalizeChildRow(row: unknown): Record<string, unknown> {
  const r = (row ?? {}) as Record<string, unknown>;
  const dob = typeof r.date_of_birth === 'string' && r.date_of_birth ? r.date_of_birth : undefined;
  const derivedAge = ageFromDob(dob);
  const age = typeof derivedAge === 'number' ? derivedAge : midpointAgeForBand(String(r.age_band ?? ''));
  return {
    ...r,
    id: r.id,
    serverId: r.id,
    synced: true,
    dob,
    name: typeof r.nickname === 'string' && r.nickname.trim() ? r.nickname : (r.name ?? undefined),
    avatar: (typeof r.avatar_url === 'string' && r.avatar_url.trim() ? r.avatar_url : r.avatar) ?? undefined,
    age,
  };
}

function createClientActionId(prefix: string): string {
  try {
    return `${prefix}:${crypto.randomUUID()}`;
  } catch {
    return `${prefix}:${Date.now()}`;
  }
}

async function getAuthenticatedUser() {
  // Derive the user from the bounded session cache rather than supabase.auth.getUser(),
  // which performs a network round-trip under the cross-tab auth lock and can hang
  // indefinitely. The session is already validated at bootstrap and refreshed by the
  // auth listener, so session.user is the authoritative, liveness-safe source here.
  const session = await getSessionSafe();
  const user = session?.user;
  if (!user) return null;
  return {
    id: user.id,
    email: user.email ?? null,
  };
}

async function getCurrentUserProfile(createIfMissing = false): Promise<Record<string, unknown> | null> {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  const { data: existing, error: selectError } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('auth_user_id', user.id)
    .is('deleted_at', null)
    .maybeSingle();

  if (selectError) return null;
  if (existing) return existing as Record<string, unknown>;
  if (!createIfMissing) return null;

  const baseName = user.email ? user.email.split('@')[0] : 'Parent';
  const displayName = baseName ? baseName.charAt(0).toUpperCase() + baseName.slice(1) : 'Parent';

  const { data: created, error: insertError } = await supabase
    .from('user_profiles')
    .insert({
      auth_user_id: user.id,
      email: user.email,
      display_name: displayName,
      roles: ['parent'],
      active_role: 'parent',
    })
    .select('*')
    .single();

  if (insertError || !created) return null;
  return created as Record<string, unknown>;
}

async function getCurrentUserProfileId(createIfMissing = false): Promise<string | null> {
  const profile = await getCurrentUserProfile(createIfMissing);
  return profile?.id ? String(profile.id) : null;
}

type LanguageBeeScheduleDto = any;
type LanguageBeeProgressDto = any;
type LanguageBeeWordMasteryDto = any;
type LanguageBeeParentCustomWordDto = any;
type LanguageBeeTeacherAssignmentDto = any;
type ParentAnalytics = any;

interface ParentFtueStatusResponse {
  effectiveStep?: unknown;
  facts?: {
    hasConsent?: unknown;
    hasPin?: unknown;
    hasChild?: unknown;
    firstChildDeferred?: unknown;
  } | null;
  state?: {
    currentStep?: unknown;
    role?: unknown;
    firstChildDeferred?: unknown;
  } | null;
}

const PARENT_EFFECTIVE_STEPS: ReadonlySet<string> = new Set([
  'consent',
  'parent-pin',
  'create-profile',
  'complete',
]);

function readParentEffectiveStep(value: unknown, fallback: FTUEStep): FTUEStep {
  return typeof value === 'string' && PARENT_EFFECTIVE_STEPS.has(value) ? value as FTUEStep : fallback;
}

/**
 * Get Supabase access token for authenticated requests
 */
async function getAuthToken(): Promise<string | null> {
  try {
    return await getAccessTokenSafe();
  } catch (error) {
    console.error('Failed to get auth token:', error);
    return null;
  }
}

function getEdgeFunctionBaseUrl(): string {
  return SUPABASE_FUNCTIONS_BASE_URL.replace(/\/$/, '');
}

function getEdgeFunctionUrl(functionName: string): string {
  return `${getEdgeFunctionBaseUrl()}/functions/v1/${functionName}`;
}

async function readJsonResponse(response: Response): Promise<Record<string, unknown>> {
  return response.json().catch(() => ({} as Record<string, unknown>));
}

function edgeFunctionFailure<T>(status: number, data: Record<string, unknown>): ApiResponse<T> {
  return {
    data: null,
    error: String(data.error ?? data.message ?? 'Request failed'),
    status,
  };
}

function handleEdgeFunctionError<T>(error: unknown): ApiResponse<T> {
  if (error instanceof Error && error.name === 'AbortError') {
    return failure('Request timeout', 408);
  }
  return failure(error instanceof Error ? error.message : 'Unknown error', 0);
}

function readInviteValidation(
  response: ApiResponse<unknown>,
): { valid: boolean; schoolId: number | null; schoolName: string } {
  const data = response.data as { valid?: boolean; schoolId?: number; schoolName?: string } | null;
  return {
    valid: data?.valid === true,
    schoolId: typeof data?.schoolId === 'number' ? data.schoolId : null,
    schoolName: data?.schoolName ?? '',
  };
}

async function edgeFunctionRequest<T>(
  functionName: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { method = 'POST', body, timeout = 30000 } = options;

  if (!SUPABASE_FUNCTIONS_BASE_URL) {
    return failure('Supabase URL is missing', 500);
  }

  const token = await getAuthToken();
  if (!token) return failure('Unauthorized', 401);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(getEdgeFunctionUrl(functionName), {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const data = await readJsonResponse(response);
    if (!response.ok) return edgeFunctionFailure(response.status, data);

    return { data: data as T, error: null, status: response.status };
  } catch (error) {
    return handleEdgeFunctionError(error);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function buildServerlessHeaders(skipAuth: boolean): Promise<Record<string, string> | null> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (skipAuth) return headers;

  const token = await getAuthToken();
  if (!token) return null;
  headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function executeServerlessRequest(
  path: string,
  method: NonNullable<RequestOptions['method']>,
  headers: Record<string, string>,
  body: unknown,
  timeout: number,
): Promise<{ response: Response; data: Record<string, unknown> } | null> {
  const candidateUrls = resolveServerlessCandidateUrls(path);

  for (const url of candidateUrls) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
      return { response, data: await readJsonResponse(response) };
    } catch {
      // Try next candidate
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return null;
}

function resolveServerlessCandidateUrls(path: string): string[] {
  if (!path.startsWith('/api/')) {
    return [path];
  }

  return getServerlessBaseUrlCandidates().map((baseUrl) => buildServerlessUrl(baseUrl, path));
}

async function serverlessRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, skipAuth = false, timeout = 30000 } = options;
  const headers = await buildServerlessHeaders(skipAuth);
  if (!headers) return failure('Unauthorized', 401);

  const result = await executeServerlessRequest(path, method, headers, body, timeout);
  if (!result) return failure('Request timeout', 408);
  if (!result.response.ok) {
    return {
      data: null,
      error: String(result.data.error ?? result.data.message ?? 'Request failed'),
      status: result.response.status,
    };
  }

  return { data: result.data as T, error: null, status: result.response.status };
}

/**
 * Main API request function
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, skipAuth = false, timeout = 30000 } = options;

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Version': '1.0.0'
    };

    // Add auth token if not skipped
    let tokenUsed: string | null = null;
    if (!skipAuth) {
      const token = await getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        tokenUsed = token;
      }
    }

    // Debug: log request info (do not print full token in logs)
    try {
      const safeTokenPresent = !!tokenUsed;
      // Mask token for logs
      const masked = safeTokenPresent ? `${String(tokenUsed).slice(0,6)}...${String(tokenUsed).slice(-6)}` : 'none';
      // eslint-disable-next-line no-console
      console.debug(`[ApiClient] ${method} ${endpoint} skipAuth=${skipAuth} tokenPresent=${safeTokenPresent} token=${masked}`);
    } catch (err) {
      // If logging fails, don't break the request flow; record a debug message.
      // eslint-disable-next-line no-console
      console.debug('[ApiClient] Debug log failed', err);
    }

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(endpoint, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      // Debug: log 401 details to help local debugging
      if (response.status === 401) {
        try {
          // eslint-disable-next-line no-console
          console.warn(`[ApiClient] 401 Unauthorized for ${endpoint}. skipAuth=${skipAuth}. Headers:`, { Authorization: headers['Authorization'] ? 'REDACTED' : 'none' });
        } catch (err) {
          // eslint-disable-next-line no-console
          console.debug('[ApiClient] Failed to log 401 details', err);
        }
      }
      return {
        data: null,
        error: data.message || data.error || 'Request failed',
        status: response.status
      };
    }

    return {
      data,
      error: null,
      status: response.status
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          data: null,
          error: 'Request timeout',
          status: 408
        };
      }
      return {
        data: null,
        error: error.message,
        status: 0
      };
    }
    return {
      data: null,
      error: 'Unknown error',
      status: 0
    };
  }
}

// ============================================
// API METHODS
// ============================================

export const ApiClient = {
  // --- Pending (pre-auth, DB) ---
  pending: {
    saveConsent: async (data: { email: string; phone?: string; consent: Record<string, unknown>; acceptedAt?: string }) => {
      try {
        const { error } = await supabase
          .from('parent_consents')
          .upsert({
            email: data.email,
            phone: data.phone || null,
            consent_data: data.consent,
            accepted_at: data.acceptedAt || new Date().toISOString(),
          }, { onConflict: 'email' });

        if (error) return failure(supabaseErrorMessage(error), 400);
        return success({ success: true });
      } catch (err) {
        return failure(err instanceof Error ? err.message : 'Failed to save consent', 500);
      }
    },
  },

  // --- Users ---
  users: {
    getMe: async (): Promise<ApiResponse<User>> => {
      const profile = await getCurrentUserProfile(true);
      if (!profile) return failure('Unauthorized', 401);
      return success(profile as User);
    },

    updateMe: async (data: Partial<User>): Promise<ApiResponse<User>> => {
      const user = await getAuthenticatedUser();
      if (!user) return failure('Unauthorized', 401);

      const updates: Record<string, unknown> = {};
      const candidate = data as Record<string, unknown>;
      if (candidate.display_name !== undefined) updates.display_name = candidate.display_name;
      if (candidate.photo_url !== undefined) updates.photo_url = candidate.photo_url;
      if (candidate.avatar !== undefined && updates.photo_url === undefined) updates.photo_url = candidate.avatar;
      if (candidate.language !== undefined) updates.preferred_language = candidate.language;
      if (candidate.email !== undefined) updates.email = candidate.email;
      if (candidate.country_code !== undefined) updates.country_code = candidate.country_code;
      if (candidate.updated_at !== undefined) updates.updated_at = candidate.updated_at;
      if (Object.keys(updates).length === 0) return failure('No valid fields to update', 400);

      const { data: updatedProfile, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('auth_user_id', user.id)
        .select('*')
        .single();

      if (error || !updatedProfile) return failure(supabaseErrorMessage(error), 400);
      return success(updatedProfile as User);
    },

    consent: async (): Promise<ApiResponse<{ success: boolean; persisted: boolean }>> => {
      const profileId = await getCurrentUserProfileId(true);
      if (!profileId) return failure('Unauthorized', 401);

      const { error } = await supabase
        .from('user_profiles')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', profileId);

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success({ success: true, persisted: true });
    },

    /**
     * Sprint 10 — GDPR right-to-deletion.
     * Soft-deletes account. Full purge within 72 hours.
     */
    deleteAccount: () =>
      edgeFunctionRequest<{ success: boolean; message: string; scheduledAt: string; gracePeriodHours: number }>(
        'ftue-account-delete', { method: 'DELETE' }
      ),
  },

  // --- Profiles ---
  profiles: {
    list: async (): Promise<ApiResponse<Profile[]>> => {
      const ownerProfileId = await getCurrentUserProfileId(true);
      if (!ownerProfileId) return failure('Unauthorized', 401);

      const { data, error } = await supabase
        .from('child_profiles')
        .select('*')
        .eq('owner_profile_id', ownerProfileId)
        .is('deleted_at', null)
        .order('created_at', { ascending: true });

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success((data ?? []).map(normalizeChildRow) as Profile[]);
    },

    get: async (id: number | string): Promise<ApiResponse<Profile>> => {
      const ownerProfileId = await getCurrentUserProfileId(true);
      if (!ownerProfileId) return failure('Unauthorized', 401);

      const { data, error } = await supabase
        .from('child_profiles')
        .select('*')
        .eq('id', id)
        .eq('owner_profile_id', ownerProfileId)
        .is('deleted_at', null)
        .single();

      if (error || !data) return failure(supabaseErrorMessage(error, 'Profile not found'), 404);
      return success(normalizeChildRow(data) as Profile);
    },

    create: async (data: CreateProfileData): Promise<ApiResponse<Profile>> => {
      const payload = data as Record<string, unknown>;
      const { dob, ageBand } = resolveChildAgeWrite(payload);
      const response = await serverlessRequest<Record<string, unknown>>('/api/profiles-create', {
        method: 'POST',
        body: {
          ...payload,
          date_of_birth: dob,
          age_band: ageBand,
          source: payload.source ?? payload.created_from ?? 'parent-dashboard',
          clientActionId: payload.clientActionId ?? payload.client_action_id ?? createClientActionId('child-create'),
        },
      });

      if (response.error || !response.data) return response as ApiResponse<Profile>;
      return success(normalizeChildRow(response.data) as Profile, response.status);
    },

    update: async (id: number | string, data: Partial<Profile>): Promise<ApiResponse<Profile>> => {
      const ownerProfileId = await getCurrentUserProfileId(true);
      if (!ownerProfileId) return failure('Unauthorized', 401);

      const payload = data as Record<string, unknown>;
      const updates: Record<string, unknown> = {};
      if (payload.name !== undefined || payload.nickname !== undefined) updates.nickname = String(payload.name ?? payload.nickname).trim();
      if (payload.avatar !== undefined || payload.avatar_url !== undefined) updates.avatar_url = payload.avatar_url ?? payload.avatar;
      if (payload.dob !== undefined || payload.date_of_birth !== undefined || payload.age !== undefined || payload.age_band !== undefined) {
        const { dob, ageBand } = resolveChildAgeWrite(payload);
        if (dob !== undefined) updates.date_of_birth = dob;
        if (ageBand !== undefined) updates.age_band = ageBand;
      }
      if (payload.language !== undefined || payload.preferred_language !== undefined) updates.preferred_language = payload.preferred_language ?? payload.language;
      if (payload.current_bloom_level !== undefined) updates.current_bloom_level = payload.current_bloom_level;
      if (Object.keys(updates).length === 0) return failure('No valid fields to update', 400);

      const { data: updated, error } = await supabase
        .from('child_profiles')
        .update(updates)
        .eq('id', id)
        .eq('owner_profile_id', ownerProfileId)
        .is('deleted_at', null)
        .select('*')
        .single();

      if (error || !updated) return failure(supabaseErrorMessage(error, 'Profile not found'), 404);
      return success(normalizeChildRow(updated) as Profile);
    },

    delete: async (id: number | string): Promise<ApiResponse<{ success: boolean; message: string }>> => {
      const ownerProfileId = await getCurrentUserProfileId(true);
      if (!ownerProfileId) return failure('Unauthorized', 401);

      const { error } = await supabase
        .from('child_profiles')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id)
        .eq('owner_profile_id', ownerProfileId)
        .is('deleted_at', null);

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success({ success: true, message: 'Profile deleted' }, 200);
    },

    getStats: async (id: number | string): Promise<ApiResponse<ProfileStats>> => {
      const ownerProfileId = await getCurrentUserProfileId(true);
      if (!ownerProfileId) return failure('Unauthorized', 401);

      const [childResult, totalsResult, subSkillResult] = await Promise.all([
        supabase.from('child_profiles').select('id,nickname,age_band').eq('id', id).eq('owner_profile_id', ownerProfileId).is('deleted_at', null).single(),
        supabase.from('session_answers').select('session_id,helpfulness_score', { count: 'exact' }).eq('child_profile_id', id),
        supabase.from('session_answers').select('sub_skill,helpfulness_score').eq('child_profile_id', id),
      ]);

      if (childResult.error || !childResult.data) return failure(supabaseErrorMessage(childResult.error, 'Profile not found'), 404);
      if (totalsResult.error) return failure(supabaseErrorMessage(totalsResult.error), 400);
      if (subSkillResult.error) return failure(supabaseErrorMessage(subSkillResult.error), 400);

      const rows = subSkillResult.data ?? [];
      const totals = {
        totalAnswers: totalsResult.count ?? rows.length,
        totalSessions: new Set(rows.map((row: any) => row.session_id)).size,
        avgHelpfulnessScore: rows.length
          ? rows.reduce((sum: number, row: any) => sum + Number(row.helpfulness_score ?? 0), 0) / rows.length
          : 0,
      };

      const breakdown = Object.values(
        rows.reduce<Record<string, { subSkill: string; total: number; count: number }>>((acc, row: any) => {
          const key = String(row.sub_skill ?? 'unknown');
          acc[key] = acc[key] ?? { subSkill: key, total: 0, count: 0 };
          acc[key].total += Number(row.helpfulness_score ?? 0);
          acc[key].count += 1;
          return acc;
        }, {}),
      ).map((item) => ({
        subSkill: item.subSkill,
        avgScore: item.count ? item.total / item.count : 0,
        count: item.count,
      }));

      return success({
        profileId: String(childResult.data.id),
        name: childResult.data.nickname,
        age: Number(childResult.data.age_band === '3-5' ? 4 : childResult.data.age_band === '6-7' ? 6 : childResult.data.age_band === '8-10' ? 9 : childResult.data.age_band === '11-13' ? 12 : 15),
        age_band: childResult.data.age_band,
        totalAnswers: totals.totalAnswers,
        totalSessions: totals.totalSessions,
        avgHelpfulnessScore: totals.avgHelpfulnessScore,
        subSkillBreakdown: breakdown,
      } as ProfileStats);
    },
  },

  // --- Game Sessions ---
  sessions: {
    list: (params?: { profile_id?: number; game_type?: string }) => {
      const query = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
      return apiRequest<GameSession[]>(`/sessions${query}`);
    },
    get: (id: number) => apiRequest<GameSession>(`/sessions/${id}`),
    create: (data: CreateSessionData) => apiRequest<GameSession>('/sessions', { method: 'POST', body: data }),
    update: (id: number, data: UpdateSessionData) => apiRequest<GameSession>(`/sessions/${id}`, { method: 'PUT', body: data }),
    recordQuestions: (sessionId: number, questions: QuestionAttempt[]) =>
      apiRequest(`/sessions/${sessionId}/questions`, { method: 'POST', body: { questions } }),

    answer: async (data: Record<string, unknown>): Promise<ApiResponse<Record<string, unknown>>> => {
      const ownerProfileId = await getCurrentUserProfileId(true);
      if (!ownerProfileId) return failure('Unauthorized', 401);

      const childProfileId = String(data.child_profile_id ?? data.childProfileId ?? '');
      if (!childProfileId) return failure('child_profile_id is required', 400);

      // Guard: local_* IDs are temporary and not valid Supabase UUIDs.
      // Returning a deferred status prevents a 400/500 from Supabase.
      if (childProfileId.startsWith('local_')) {
        console.warn('[ApiClient.sessions.answer] Deferred — child_profile_id is a local temp ID:', childProfileId);
        return failure('child_profile_id is a temporary local ID — sync deferred', 202);
      }

      const { data: child, error: childError } = await supabase
        .from('child_profiles')
        .select('id')
        .eq('id', childProfileId)
        .eq('owner_profile_id', ownerProfileId)
        .is('deleted_at', null)
        .maybeSingle();

      if (childError) return failure(supabaseErrorMessage(childError), 400);
      if (!child) return failure('Child profile not found or access denied', 404);

      const payload = {
        child_profile_id: childProfileId,
        session_id: data.session_id ?? data.sessionId ?? null,
        question_id: data.question_id ?? data.questionId ?? null,
        skill: data.skill ?? null,
        sub_skill: data.sub_skill ?? data.subSkill ?? null,
        competency_id: data.competency_id ?? data.competencyId ?? null,
        bloom_level: data.bloom_level ?? data.bloomLevel ?? null,
        emotional_proximity: data.emotional_proximity ?? data.emotionalProximity ?? null,
        perspective: data.perspective ?? null,
        regulation_required: data.regulation_required ?? data.regulationRequired ?? null,
        choice_id: data.choice_id ?? data.choiceId ?? null,
        helpfulness_score: data.helpfulness_score ?? data.helpfulnessScore ?? null,
        time_spent_ms: data.time_spent_ms ?? data.timeSpentMs ?? null,
        reflection_gate_fired: data.reflection_gate_fired ?? data.reflectionGateFired ?? false,
        reflection_exit: data.reflection_exit ?? data.reflectionExit ?? null,
        context: data.context ?? 'free_play',
        source: data.source ?? 'platform',
        class_id: data.class_id ?? data.classId ?? null,
        age_band_at_time: data.age_band_at_time ?? data.ageBandAtTime ?? null,
        answered_at: new Date().toISOString(),
      };

      const { data: row, error } = await supabase
        .from('session_answers')
        .insert(payload)
        .select('*')
        .single();

      if (error || !row) return failure(supabaseErrorMessage(error), 400);
      return success(row as Record<string, unknown>, 201);
    },

    end: (data: { sessionId: string; childProfileId: string }) =>
      // Routes to api/session-end.ts (Vercel serverless) — NOT a Supabase Edge Function.
      // In dev: proxied via vite.config proxy → localhost:3000 (vercel dev).
      // In prod: served directly by Vercel at /api/session-end.
      serverlessRequest<{ updated: boolean }>('/api/session-end', { method: 'POST', body: data }),

    getChild: async (childId: number, params?: { context?: string; limit?: number }): Promise<ApiResponse<Record<string, unknown>[]>> => {
      const ownerProfileId = await getCurrentUserProfileId(true);
      if (!ownerProfileId) return failure('Unauthorized', 401);

      const { data: child, error: childError } = await supabase
        .from('child_profiles')
        .select('id')
        .eq('id', childId)
        .eq('owner_profile_id', ownerProfileId)
        .is('deleted_at', null)
        .maybeSingle();

      if (childError) return failure(supabaseErrorMessage(childError), 400);
      if (!child) return failure('Child profile not found or access denied', 404);

      let queryBuilder = supabase
        .from('session_answers')
        .select('*')
        .eq('child_profile_id', childId)
        .order('answered_at', { ascending: false });

      if (params?.context) queryBuilder = queryBuilder.eq('context', params.context);
      if (params?.limit != null) queryBuilder = queryBuilder.limit(Math.min(params.limit, 200));
      else queryBuilder = queryBuilder.limit(50);

      const { data, error } = await queryBuilder;
      if (error) return failure(supabaseErrorMessage(error), 400);
      return success((data ?? []) as Record<string, unknown>[]);
    },
  },

  // --- Assignments ---
  assignments: {
    list: () => serverlessRequest<Assignment[]>('/api/assignments?route=list', { method: 'GET' }),
    create: (data: CreateAssignmentData) => serverlessRequest<Assignment>('/api/assignments?route=create', { method: 'POST', body: data }),
    update: (id: number | string, data: Partial<Assignment>) =>
      serverlessRequest<Assignment>(`/api/assignments?route=update&id=${encodeURIComponent(String(id))}`, { method: 'PUT', body: data }),
    submit: (id: number | string, data: { profile_id: number | string; session_id?: number | string; score?: number }) =>
      serverlessRequest(`/api/assignments?route=submit&id=${encodeURIComponent(String(id))}`, { method: 'POST', body: data }),
    grade: (id: number | string, data: { profile_id: number | string; score: number; feedback?: string }) =>
      serverlessRequest(`/api/assignments?route=grade&id=${encodeURIComponent(String(id))}`, { method: 'POST', body: data }),
    delete: (id: number | string) => serverlessRequest(`/api/assignments?route=archive&id=${encodeURIComponent(String(id))}`, { method: 'DELETE' })
  },

  // --- Custom Questions ---
  questions: {
    listCustom: (params?: { game_type?: string; age_group?: string }) => {
      const query = new URLSearchParams({ route: 'list-custom', ...(params as Record<string, string> | undefined) }).toString();
      return serverlessRequest<CustomQuestion[]>(`/api/questions-custom?${query}`);
    },
    createCustom: (data: CreateQuestionData) =>
      serverlessRequest<CustomQuestion>('/api/questions-custom?route=create-custom', { method: 'POST', body: data }),
    updateCustom: (id: number | string, data: Partial<CustomQuestion>) =>
      serverlessRequest<CustomQuestion>(`/api/questions-custom?route=update-custom&id=${encodeURIComponent(String(id))}`, { method: 'PUT', body: data }),
    deleteCustom: (id: number | string) =>
      serverlessRequest(`/api/questions-custom?route=archive-custom&id=${encodeURIComponent(String(id))}`, { method: 'DELETE' }),
    getHistory: (profileId: number | string, gameMode?: string) => {
      const qp = new URLSearchParams({ route: 'history', profileId: String(profileId) });
      if (gameMode) qp.set('game_mode', gameMode);
      return serverlessRequest<QuestionHistory>(`/api/questions-pool?${qp.toString()}`);
    },
    getPool: (params: { profile_id: number | string; game_type: string; difficulty: string; age_group: string }) => {
      const queryParams = {
        route: 'pool',
        profile_id: String(params.profile_id),
        game_type: params.game_type,
        difficulty: params.difficulty,
        age_group: params.age_group
      };
      const query = '?' + new URLSearchParams(queryParams).toString();
      return serverlessRequest<QuestionPool>(`/api/questions-pool${query}`);
    },
    forProfile: (profileId: number | string, params?: { game_type?: string; difficulty?: string; age_group?: string; limit?: number }) => {
      const qp: Record<string, string> = { route: 'for-profile', profileId: String(profileId) };
      if (params) {
        if (params.game_type) qp.game_type = params.game_type;
        if (params.difficulty) qp.difficulty = params.difficulty;
        if (params.age_group) qp.age_group = params.age_group;
        if (params.limit) qp.limit = String(params.limit);
      }
      const query = '?' + new URLSearchParams(qp).toString();
      return serverlessRequest<{ questions: CustomQuestion[] }>(`/api/questions-pool${query}`);
    },
    importTranslations: (payload: { translations: unknown[] }) =>
      serverlessRequest('/api/translate?route=import-translations', { method: 'POST', body: payload }),
  },

  // --- Analytics ---
  analytics: {
    event: async (event: AnalyticsEvent): Promise<ApiResponse<{ success: boolean; eventId: string | null }>> => {
      const payload = event as Record<string, unknown>;
      const { data, error } = await supabase
        .from('analytics_events')
        .insert({
          event_type: payload.event_type ?? payload.eventType,
          event_category: payload.event_category ?? payload.eventCategory,
          details: payload.details ?? null,
          profile_id: payload.profile_id ?? payload.profileId ?? null,
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
          ip_address: null,
        })
        .select('id')
        .single();

      if (error || !data) return failure(supabaseErrorMessage(error), 400);
      return success({ success: true, eventId: String((data as Record<string, unknown>).id ?? null) }, 201);
    },

    trackEvent: (event: AnalyticsEvent) => ApiClient.analytics.event(event),
    getSummary: (days?: number) =>
      serverlessRequest<AnalyticsSummary>(`/api/analytics-reads?view=summary&days=${days || 30}`, { method: 'GET' }),
    getProfileAnalytics: (profileId: number | string, days?: number) =>
      serverlessRequest<ProfileAnalytics>(`/api/analytics-reads?view=profile&id=${encodeURIComponent(String(profileId))}&days=${days || 30}`, { method: 'GET' }),
    getParentAnalytics: () => serverlessRequest<ParentAnalytics>('/api/users-analytics', { method: 'GET' }),
  },

  // --- Notifications ---
  notifications: {
    list: async (unreadOnly?: boolean): Promise<ApiResponse<NotificationList>> => {
      const profileId = await getCurrentUserProfileId(true);
      if (!profileId) return failure('Unauthorized', 401);

      let queryBuilder = supabase
        .from('notifications')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (unreadOnly) queryBuilder = queryBuilder.eq('is_read', false);

      const [rowsResult, unreadResult] = await Promise.all([
        queryBuilder,
        supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('profile_id', profileId).eq('is_read', false),
      ]);

      if (rowsResult.error) return failure(supabaseErrorMessage(rowsResult.error), 400);
      if (unreadResult.error) return failure(supabaseErrorMessage(unreadResult.error), 400);

      return success({ notifications: rowsResult.data ?? [], unreadCount: unreadResult.count ?? 0 } as NotificationList);
    },

    markRead: async (id: number): Promise<ApiResponse<null>> => {
      const profileId = await getCurrentUserProfileId(true);
      if (!profileId) return failure('Unauthorized', 401);

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', id)
        .eq('profile_id', profileId);

      if (error) return failure(supabaseErrorMessage(error), 400);
      return { data: null, error: null, status: 204 };
    },

    markAllRead: async (): Promise<ApiResponse<null>> => {
      const profileId = await getCurrentUserProfileId(true);
      if (!profileId) return failure('Unauthorized', 401);

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('profile_id', profileId)
        .eq('is_read', false);

      if (error) return failure(supabaseErrorMessage(error), 400);
      return { data: null, error: null, status: 204 };
    },

    delete: async (id: number): Promise<ApiResponse<null>> => {
      const profileId = await getCurrentUserProfileId(true);
      if (!profileId) return failure('Unauthorized', 401);

      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', id)
        .eq('profile_id', profileId);

      if (error) return failure(supabaseErrorMessage(error), 400);
      return { data: null, error: null, status: 204 };
    },
  },

  // --- Classes ---
  classes: {
    list: async (): Promise<ApiResponse<Record<string, unknown>[]>> => {
      const { data, error } = await supabase.from('classes').select('*');
      if (error) return failure(supabaseErrorMessage(error), 400);
      return success((data ?? []) as Record<string, unknown>[]);
    },

    joinByCode: async (code: string): Promise<ApiResponse<Record<string, unknown>>> => {
      const { data, error } = await supabase
        .from('classes')
        .select('*')
        .eq('join_code', code)
        .single();

      if (error || !data) return failure(supabaseErrorMessage(error, 'Class not found'), 404);
      return success(data as Record<string, unknown>);
    },

    submitJoinRequest: (data: { classId: string; childProfileId: string }) =>
      edgeFunctionRequest<{ joinRequestId: string; status: string }>('classes-join-request', { method: 'POST', body: data }),

    reviewJoinRequest: (data: { classId: string; joinRequestId: string; action: 'approve' | 'reject'; teacherNote?: string }) =>
      edgeFunctionRequest<{ status: 'approved' | 'rejected' }>('classes-join-request', { method: 'PATCH', body: data }),
  },

  // --- Health Check ---
  health: () => apiRequest<HealthStatus>('/health', { skipAuth: true }),

  // --- LanguageBee (Supabase + Vercel serverless) ---
  languagebee: {
    // Word schedules (SRS)
    getSchedules: (profileId: number | string) =>
      serverlessRequest<LanguageBeeScheduleDto[]>(`/api/languagebee-schedules?route=list-schedules&profileId=${encodeURIComponent(String(profileId))}`, { method: 'GET' }),
    getWordsDue: (profileId: number | string) =>
      serverlessRequest<string[]>(`/api/languagebee-schedules?route=words-due&profileId=${encodeURIComponent(String(profileId))}`, { method: 'GET' }),
    upsertSchedule: (schedule: LanguageBeeScheduleDto) =>
      serverlessRequest<{ ok: true }>('/api/languagebee-schedules?route=upsert-schedule', { method: 'POST', body: schedule }),
    batchUpsertSchedules: (schedules: LanguageBeeScheduleDto[]) =>
      serverlessRequest<{ ok: true }>('/api/languagebee-schedules?route=batch-upsert-schedules', { method: 'POST', body: { schedules } }),

    // Sessions
    saveSession: (results: unknown) =>
      serverlessRequest<{ sessionDbId: string; sessionId?: string }>('/api/languagebee-sessions?route=create-session', { method: 'POST', body: results }),
    getRecentSessions: (profileId: number | string, limit: number) =>
      serverlessRequest<unknown[]>(`/api/languagebee-sessions?route=recent-sessions&profileId=${encodeURIComponent(String(profileId))}&limit=${encodeURIComponent(String(limit))}`, { method: 'GET' }),
    getSessionStats: (profileId: number | string, range: { start: string; end: string }) =>
      serverlessRequest<unknown>(
        `/api/languagebee-sessions?route=session-stats&profileId=${encodeURIComponent(String(profileId))}&start=${encodeURIComponent(range.start)}&end=${encodeURIComponent(range.end)}`,
        { method: 'GET' }
      ),

    // Mastery
    getMastery: (profileId: number | string) =>
      serverlessRequest<LanguageBeeWordMasteryDto[]>(`/api/languagebee-sessions?route=mastery&profileId=${encodeURIComponent(String(profileId))}`, { method: 'GET' }),
    getProgress: (profileId: number | string) =>
      serverlessRequest<LanguageBeeProgressDto>(`/api/languagebee-sessions?route=progress&profileId=${encodeURIComponent(String(profileId))}`, { method: 'GET' }),
    getMasteredWords: (profileId: number | string) =>
      serverlessRequest<string[]>(`/api/languagebee-sessions?route=mastered-words&profileId=${encodeURIComponent(String(profileId))}`, { method: 'GET' }),

    // Per-skill CEFR evidence (D4/D13) — append-only, idempotent by record id
    recordSkillEvidence: (records: readonly EvidenceRecord[]) =>
      serverlessRequest<{ saved: number }>('/api/languagebee-evidence?route=record', { method: 'POST', body: { records } }),
    listSkillEvidence: (profileId: string, language: string) =>
      serverlessRequest<{ records: EvidenceRecord[] }>(
        `/api/languagebee-evidence?route=list&profileId=${encodeURIComponent(profileId)}&language=${encodeURIComponent(language)}`,
        { method: 'GET' }
      ),

    // Parent custom words
    getParentCustomWords: (parentUserId: number | string, profileId?: number | string) => {
      const qp = new URLSearchParams();
      qp.set('route', 'list-parent-custom-words');
      qp.set('parentUserId', String(parentUserId));
      if (profileId != null) qp.set('profileId', String(profileId));
      return serverlessRequest<LanguageBeeParentCustomWordDto[]>(`/api/languagebee-custom-words?${qp.toString()}`, { method: 'GET' });
    },
    addParentCustomWord: (word: Omit<LanguageBeeParentCustomWordDto, 'id' | 'createdAt' | 'updatedAt'>) =>
      serverlessRequest<{ id: string }>('/api/languagebee-custom-words?route=create-parent-custom-word', { method: 'POST', body: word }),
    updateParentCustomWord: (id: number, updates: Partial<LanguageBeeParentCustomWordDto>) =>
      serverlessRequest<{ ok: true }>(`/api/languagebee-custom-words?route=update-parent-custom-word&id=${encodeURIComponent(String(id))}`, { method: 'PUT', body: updates }),
    deleteParentCustomWord: (id: number) =>
      serverlessRequest<{ ok: true }>(`/api/languagebee-custom-words?route=delete-parent-custom-word&id=${encodeURIComponent(String(id))}`, { method: 'DELETE' }),

    // Teacher assignments
    getTeacherAssignments: (teacherUserId: number | string) =>
      serverlessRequest<LanguageBeeTeacherAssignmentDto[]>(`/api/languagebee-assignments?route=list-teacher-assignments&teacherUserId=${encodeURIComponent(String(teacherUserId))}`, { method: 'GET' }),
    createTeacherAssignment: (assignment: Omit<LanguageBeeTeacherAssignmentDto, 'id' | 'createdAt' | 'updatedAt'>) =>
      serverlessRequest<{ id: string }>('/api/languagebee-assignments?route=create-teacher-assignment', { method: 'POST', body: assignment }),
    updateTeacherAssignmentProgress: (assignmentId: number, updates: { completionPercent: number; isCompleted: boolean }) =>
      serverlessRequest<{ ok: true }>(`/api/languagebee-assignments?route=update-assignment-progress&id=${encodeURIComponent(String(assignmentId))}`, { method: 'PATCH', body: updates }),
  },

  // --- Parent ---
  parent: {
    /**
     * Check if an email address is already registered in Supabase auth.
     * Calls the backend admin API — no email is sent, no side effects.
     * Use this BEFORE sending an OTP so returning users are redirected to /login.
     */
    checkEmailExists: async (email: string): Promise<ApiResponse<{ exists: boolean }>> => {
      try {
        const qp = new URLSearchParams({ route: 'email-exists', email });
        const res = await fetch(`/api/parent-pin?${qp.toString()}`, { method: 'GET' });
        const contentType = res.headers.get('content-type') ?? '';
        if (!contentType.toLowerCase().includes('application/json')) {
          return failure('Email-exists endpoint returned a non-JSON response', 502);
        }
        const data = await res.json() as { exists?: boolean; error?: string };
        if (!res.ok) return failure(data.error ?? `HTTP ${res.status}`, res.status);
        return success({ exists: !!data.exists });
      } catch (err) {
        return failure(err instanceof Error ? err.message : 'Request failed', 500);
      }
    },

    /**
     * Check if parent exists by email or phone.
     * Used during sign-up to detect duplicate parents.
     */
    check: async (params: { email?: string; phone?: string }): Promise<ApiResponse<{ exists: boolean }>> => {
      try {
        let query = supabase.from('parent_consents').select('id', { count: 'exact', head: true });

        if (params.email) {
          query = query.eq('email', params.email);
        } else if (params.phone) {
          query = query.eq('phone', params.phone);
        } else {
          return failure('Email or phone required', 400);
        }

        const result = await query;
        if (result.error) return failure(supabaseErrorMessage(result.error), 400);
        return success({ exists: (result.count ?? 0) > 0 });
      } catch (err) {
        return failure(err instanceof Error ? err.message : 'Query failed', 500);
      }
    },

    /**
     * Save parent consent record.
     * Called during FTUE when parent accepts GDPR/privacy.
     */
    saveConsent: async (data: { email: string; consent: unknown; acceptedAt: string; displayName?: string; policyVersion?: string; language?: string }): Promise<ApiResponse<{ success?: boolean; source?: string; expiresAt?: string }>> => {
      try {
        const { error } = await supabase
          .from('parent_consents')
          .upsert({
            email: data.email,
            consent_data: data.consent,
            accepted_at: data.acceptedAt,
            policy_version: data.policyVersion,
            preferred_language: data.language || 'en',
          }, { onConflict: 'email' });

        if (error) return failure(supabaseErrorMessage(error), 400);
        return success({ success: true });
      } catch (err) {
        return failure(err instanceof Error ? err.message : 'Failed to save consent', 500);
      }
    },

    /**
     * Link a pending (guest) profile to a parent.
     * Called when transitioning from demo/guest to real authenticated parent.
     */
    linkPending: async (data: { email?: string }): Promise<ApiResponse<{ success: boolean }>> => {
      try {
        const user = await getAuthenticatedUser();
        if (!user) return failure('Unauthorized', 401);

        if (!data.email) return failure('Email required', 400);

        const { error } = await supabase
          .from('parent_consents')
          .upsert({
            email: data.email,
            parent_auth_user_id: user.id,
            linked_at: new Date().toISOString(),
          }, { onConflict: 'email' });

        if (error) return failure(supabaseErrorMessage(error), 400);
        return success({ success: true });
      } catch (err) {
        return failure(err instanceof Error ? err.message : 'Failed to link parent', 500);
      }
    },
  },

  // --- FTUE ---
  ftue: {
    complete: (data: {
      role: FtueRoleValue;
      parentEmail?: string;
      parentName: string;
      teacherEmail?: string;
      childProfile?: {
        name: string;
        avatar: string;
        age: number;
        dob?: string;
        language?: string;
      };
      language?: string;
      consentSettings?: Record<string, unknown>;
      parentSettings?: {
        screenTimeLimit?: number;
        ageAppropriateOnly?: boolean;
        allowCompetitive?: boolean;
        allowSocial?: boolean;
      };
    }) => serverlessRequest('/api/ftue-complete', { method: 'POST', body: data }),

    deferFirstChild: () => serverlessRequest('/api/ftue-parent', {
      method: 'POST',
      body: { action: 'defer-first-child' },
    }),

    getStatus: async (): Promise<ApiResponse<{
      completed: boolean;
      userExists: boolean;
      role?: string;
      profileCount?: number;
      displayName?: string;
      firstChildDeferred?: boolean;
      effectiveStep?: FTUEStep;
    }>> => {
      const user = await getAuthenticatedUser();
      if (!user) return failure('Unauthorized', 401);

      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('id,roles,active_role,display_name')
        .eq('auth_user_id', user.id)
        .is('deleted_at', null)
        .maybeSingle();

      if (profileError) return failure(supabaseErrorMessage(profileError), 400);
      if (!profile) return success({ completed: false, userExists: false, effectiveStep: 'role' });

      const { data: ftueStates, error: ftueStateError } = await supabase
        .from('ftue_state')
        .select('role,completed_at,first_child_deferred_at')
        .eq('auth_user_id', user.id);

      if (ftueStateError) return failure(supabaseErrorMessage(ftueStateError), 400);

      const { count, error: countError } = await supabase
        .from('child_profiles')
        .select('id', { count: 'exact', head: true })
        .eq('owner_profile_id', String(profile.id))
        .is('deleted_at', null);

      if (countError) return failure(supabaseErrorMessage(countError), 400);

      const activeRole = String((profile as Record<string, unknown>).active_role ?? '').trim();
      const storedRoles = Array.isArray((profile as Record<string, unknown>).roles)
        ? ((profile as Record<string, unknown>).roles as unknown[])
            .filter((role): role is string => typeof role === 'string' && role.trim().length > 0)
            .map((role) => role.trim())
        : [];
      const resolvedRole = activeRole || storedRoles[0] || String(ftueStates?.[0]?.role ?? '').trim();
      const matchingFtueState = (ftueStates ?? []).find((row) => row.role === resolvedRole)
        ?? (ftueStates ?? []).find((row) => storedRoles.includes(String(row.role ?? '').trim()))
        ?? (ftueStates ?? [])[0]
        ?? null;
      const hasCanonicalCompletion = typeof matchingFtueState?.completed_at === 'string'
        && matchingFtueState.completed_at.trim().length > 0;
      const firstChildDeferred = typeof matchingFtueState?.first_child_deferred_at === 'string'
        && matchingFtueState.first_child_deferred_at.trim().length > 0;
      const isTeacherRole = resolvedRole === 'teacher' || storedRoles.includes('teacher');
      const isParentRole = resolvedRole === 'parent' || storedRoles.includes('parent') || !isTeacherRole;

      if (isParentRole) {
        // FTUE-incomplete is cloud-first: the server is the single source of
        // truth for the parent's effective step and completion. A transient
        // failure (e.g. 503) is surfaced as an error so the UI can say "try
        // again later" — we never guess completion from local/browser facts.
        const parentStatus = await serverlessRequest<ParentFtueStatusResponse>('/api/ftue-parent');
        if (parentStatus.error) return failure(parentStatus.error, parentStatus.status);

        const effectiveStep = readParentEffectiveStep(
          parentStatus.data?.effectiveStep ?? parentStatus.data?.state?.currentStep,
          'consent',
        );
        const completed = effectiveStep === 'complete';
        const firstChildDeferredFromFacts = parentStatus.data?.facts?.firstChildDeferred === true;
        const firstChildDeferredFromState = parentStatus.data?.state?.firstChildDeferred === true;

        console.info('[ApiClient.ftue.getStatus] Parent effective step from server', {
          authUserId: user.id,
          userProfileId: String(profile.id),
          resolvedRole: resolvedRole || 'parent',
          effectiveStep,
          completed,
          childProfileCount: count ?? 0,
          facts: parentStatus.data?.facts ?? null,
          stateCurrentStep: parentStatus.data?.state?.currentStep ?? null,
        });

        return success({
          completed,
          userExists: completed,
          role: resolvedRole || 'parent',
          profileCount: count ?? 0,
          displayName: String((profile as Record<string, unknown>).display_name ?? ''),
          firstChildDeferred: firstChildDeferredFromFacts || firstChildDeferredFromState,
          effectiveStep,
        });
      }

      const completed = isTeacherRole || hasCanonicalCompletion;
      const effectiveStep: FTUEStep = completed ? 'complete' : 'teacher-account';

      return success({
        completed,
        userExists: completed,
        role: resolvedRole,
        profileCount: count ?? 0,
        displayName: String((profile as Record<string, unknown>).display_name ?? ''),
        firstChildDeferred,
        effectiveStep,
      });
    },

    /**
     * Sprint 9 — migrate demo sessions to a real child profile.
     * Called once after /ftue/complete succeeds.
     */
    migrateDemo: async (data: {
      childProfileId: number;
      childName: string;
      ageGroup: string;
      demoSessions: unknown[];
      demoCreatedAt: string;
      insightGenerated?: string;
    }): Promise<ApiResponse<{ success: boolean; migratedSessions: number; profileId: number }>> => {
      const user = await getAuthenticatedUser();
      if (!user) return failure('Unauthorized', 401);

      const { error } = await supabase
        .from('demo_sessions')
        .update({
          migrated_to_profile_id: data.childProfileId,
          migrated_at: new Date().toISOString(),
        })
        .is('migrated_to_profile_id', null)
        .gt('expires_at', new Date().toISOString());

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success({ success: true, migratedSessions: data.demoSessions.length, profileId: data.childProfileId });
    },

    /**
     * Sprint 9 — get re-engagement status for the current demo session.
     */
    getReengagementStatus: async (): Promise<ApiResponse<{
      promptType: 'day3' | 'day6' | null;
      daysRemaining: number | null;
      sessionsCompleted: number;
      serverTime: string;
    }>> => success({
      promptType: null,
      daysRemaining: null,
      sessionsCompleted: 0,
      serverTime: new Date().toISOString(),
    }),
  },

  // --- Billing / Stripe (Sprint 5) ---
  billing: {
    /** Create a Stripe Checkout session for the given plan. Returns { checkoutUrl }. */
    createCheckoutSession: (data: { plan: string; billingInterval: 'month' | 'year' }) =>
      apiRequest<{ checkoutUrl: string }>('/billing/checkout', { method: 'POST', body: data }),

    /** Get current subscription status and plan from backend. */
    getSubscription: () =>
      apiRequest<{ status: string; plan: string; expiresAt: string | null }>('/billing/subscription', { method: 'GET' }),

    /** Cancel active subscription at period end. */
    cancelSubscription: () =>
      apiRequest<{ success: boolean }>('/billing/cancel', { method: 'POST' }),

    /** Purchase parent add-on (+€10/yr, 3 child slots for Teacher plan). */
    addParentAddon: () =>
      apiRequest<{ success: boolean; childSlots: number }>('/billing/addon/parent', { method: 'POST' }),
  },

  // --- Schools (Sprint 6) ---
  schools: {
    /** Create a new school workspace (SchoolAdmin only). */
    createSchool: (data: { name: string; countryCode?: string }) =>
      edgeFunctionRequest<{ id: string; name: string; inviteCode: string }>('schools-create', { method: 'POST', body: data }),

    /** Get school details for current SchoolAdmin. */
    getMySchool: () =>
      serverlessRequest<{ id: number; name: string; inviteCode: string; staffParentBenefitEnabled: boolean; teacherCount: number; studentCount: number }>('/api/schools-reads?view=me', { method: 'GET' }),

    /** Validate a 6-char school invite code (used in SchoolCodeJoin). */
    validateInviteCode: async (code: string) => {
      const normalized = String(code).trim().toUpperCase();
      if (normalized.length !== SCHOOL_INVITE_CODE_LENGTH) {
        return failure<{ valid: boolean; schoolName?: string; schoolId?: number }>('Invite code must be 6 letters or numbers', 400);
      }

      const { data, error } = await supabase
        .from('schools')
        .select('id,name')
        .eq('invite_code', normalized)
        .eq('is_active', true)
        .maybeSingle();

      if (error) return failure(supabaseErrorMessage(error), 400);
      if (!data) return success({ valid: false });
      return success({ valid: true, schoolName: String(data.name ?? ''), schoolId: Number(data.id) });
    },

    /** Teacher joins school with 6-char invite code. */
    joinSchool: async (data: { inviteCode: string }) => {
      const profile = await getCurrentUserProfile(true);
      if (!profile?.id) return failure<{ success: boolean; schoolId: number; schoolName: string }>('Unauthorized', 401);

      const validation = await ApiClient.schools.validateInviteCode(data.inviteCode);
      const parsed = readInviteValidation(validation);
      if (!parsed.valid || !parsed.schoolId) return failure(validation.error ?? 'School not found', validation.status || 404);

      const { error } = await supabase
        .from('user_profiles')
        .update({ school_id: parsed.schoolId, updated_at: new Date().toISOString() })
        .eq('id', String(profile.id));

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success({ success: true, schoolId: parsed.schoolId, schoolName: parsed.schoolName });
    },

    /** Toggle staff parent benefit (SchoolAdmin only). */
    toggleParentBenefit: async (data: { enabled: boolean }) => {
      const profile = await getCurrentUserProfile(true);
      const schoolId = profile?.school_id ? String(profile.school_id) : null;
      if (!schoolId) return failure<{ success: boolean; staffParentBenefitEnabled: boolean }>('School not found', 404);

      const { error } = await supabase
        .from('schools')
        .update({ staff_parent_benefit_enabled: data.enabled })
        .eq('id', schoolId);

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success({ success: true, staffParentBenefitEnabled: data.enabled });
    },

    /** Regenerate invite code (SchoolAdmin only). */
    regenerateInviteCode: async () => {
      const profile = await getCurrentUserProfile(true);
      const schoolId = profile?.school_id ? String(profile.school_id) : null;
      if (!schoolId) return failure<{ inviteCode: string }>('School not found', 404);

      const inviteCode = Math.random().toString(36).slice(2, 2 + SCHOOL_INVITE_CODE_LENGTH).toUpperCase();
      const { error } = await supabase
        .from('schools')
        .update({ invite_code: inviteCode })
        .eq('id', schoolId);

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success({ inviteCode });
    },

    /** Get all classes + heatmap summaries for SchoolAdmin dashboard. */
    getCrossClassDashboard: () =>
      serverlessRequest<{ classes: Array<{ teacherId: number; teacherName: string; studentCount: number; avgQualityRank: number; skills: string[] }> }>('/api/schools-reads?view=dashboard', { method: 'GET' }),
  },

  // --- Parent PIN (DB authoritative, verified email required) ---
  parentPin: {
    setPin: (data: { pin: string }) => serverlessRequest('/api/parent-pin?route=set', { method: 'POST', body: data }),
    getStatus: () => serverlessRequest<{ isPinSet: boolean; pinSetAt: string | null; message?: string }>('/api/parent-pin?route=status', { method: 'GET' }),
    verifyPin: (data: { pin: string }) => serverlessRequest<{ success: boolean; message?: string }>('/api/parent-pin?route=verify', { method: 'POST', body: data }),

    // --- Security Questions (DB authoritative, multilingual prompts) ---
    getSecurityQuestionsStatus: () =>
      serverlessRequest<{ isSet: boolean; count: number }>('/api/parent-pin?route=security-questions/status', { method: 'GET' }),

    getSecurityQuestions: (params: { language: string }) =>
      serverlessRequest<{ questions: Array<{ id: number; question: string }> }>(
        `/api/parent-pin?route=security-questions&language=${encodeURIComponent(params.language)}`,
        { method: 'GET' }
      ),

    setSecurityQuestions: (payload: { questions: Array<{ question_i18n: Record<string, string>; answer: string }> }) =>
      serverlessRequest<{ success: true; count: number }>('/api/parent-pin?route=security-questions', { method: 'POST', body: payload }),

    clearSecurityQuestions: () => serverlessRequest<{ success: true }>('/api/parent-pin?route=security-questions', { method: 'DELETE' }),

    // --- Recovery sessions (proof-based) ---
    resetPin: (data: { newPin: string; recoveryProof: { sessionId: string; proofToken: string } }) =>
      serverlessRequest<{ success: boolean; message?: string }>('/api/parent-pin?route=recovery/reset', { method: 'POST', body: data }),

    startRecovery: (payload: { method: 'security_qa' | 'email_link' }) =>
      serverlessRequest<{ ok: true; sessionId: string; expiresAtIso: string }>('/api/parent-pin?route=recovery/initiate', { method: 'POST', body: payload }),

    getRecoverySecurityQuestions: (params: { sessionId: string; language: string }) =>
      serverlessRequest<{ questions: Array<{ id: number; question: string }> }>(
        `/api/parent-pin?route=recovery/questions&sessionId=${params.sessionId}&language=${encodeURIComponent(params.language)}`,
        { method: 'GET' }
      ),

    verifyRecoverySecurityAnswers: (params: { sessionId: string; answers: Array<{ id: number; answer: string }> }) =>
      serverlessRequest<{ ok: boolean; proofToken?: string; proofExpiresAtIso?: string; requiredCorrect: number; correctCount: number }>(
        `/api/parent-pin?route=recovery/verify&sessionId=${params.sessionId}`,
        { method: 'POST', body: { answers: params.answers } }
      ),

    listRecoverySessions: () => serverlessRequest<{ sessions: unknown[] }>('/api/parent-pin?route=recovery/sessions', { method: 'GET' }),
  },
  // ── Sprint 7 — Org Admin ────────────────────────────────────────────────────
  orgs: {
    createOrg: (data: { name: string; countryCode?: string }) =>
      edgeFunctionRequest<{ id: string; name: string }>('orgs-create', { method: 'POST', body: data }),

    getMyOrg: () =>
      serverlessRequest<{
        id: number; name: string; schoolCount: number;
        totalTeachers: number; totalStudents: number;
        thresholdAlertSent: boolean;
        schools: Array<{ id: number; name: string }>;
      }>('/api/orgs-reads?view=me', { method: 'GET' }),

    getMyOrgSchools: () =>
      serverlessRequest<{
        orgId: number; orgName: string;
        schools: Array<{
          id: number; name: string; teacherCount: number; studentCount: number;
          avgQualityRank: number; activeSkills: string[];
          staffParentBenefitEnabled: boolean;
        }>;
      }>('/api/orgs-reads?view=schools', { method: 'GET' }),

    getSchoolDetail: (schoolId: number | string) =>
      serverlessRequest<{
        id: number; name: string; inviteCode: string;
        staffParentBenefitEnabled: boolean;
        classes: Array<{ teacherId: number; teacherName: string; teacherEmail: string | null; studentCount: number; parentBenefitGranted: boolean }>;
      }>(`/api/orgs-reads?view=school&schoolId=${encodeURIComponent(String(schoolId))}`, { method: 'GET' }),

    assignSchoolToOrg: async (schoolId: number | string) => {
      const profile = await getCurrentUserProfile(true);
      const orgId = profile?.org_id ? String(profile.org_id) : null;
      if (!orgId) return failure<{ success: boolean }>('Organisation not found', 404);

      const { error } = await supabase
        .from('schools')
        .update({ org_id: orgId })
        .eq('id', String(schoolId));

      if (error) return failure(supabaseErrorMessage(error), 400);
      return success({ success: true });
    },

    getOrgBilling: () =>
      serverlessRequest<{
        orgId: number; orgName: string; schoolCount: number; totalTeachers: number;
        subscription: { status: string; plan: string; expiresAt: string | null };
      }>('/api/orgs-reads?view=billing', { method: 'GET' }),
  },

  // ── Sprint 8 — SystemAdmin Panel ────────────────────────────────────────────
  admin: {
    searchUsers: (params?: { q?: string; limit?: number; offset?: number }) => {
      const qs = new URLSearchParams();
      if (params?.q)      qs.set('q',      params.q);
      if (params?.limit)  qs.set('limit',  String(params.limit));
      if (params?.offset) qs.set('offset', String(params.offset));
      return serverlessRequest<{ total: number; users: unknown[] }>(`/api/admin-users?${qs.toString()}`, { method: 'GET' });
    },

    getUserDetail: (uid: string) =>
      serverlessRequest<{
        id: number; auth_user_id?: string; email: string | null; display_name?: string | null; displayName?: string | null;
        role: string; isActive: boolean; createdAt: string;
        subscription: { status: string; plan: string } | null;
      }>(`/api/admin-users?uid=${encodeURIComponent(uid)}`, { method: 'GET' }),

    suspendUser: (uid: string, reason?: string) =>
      edgeFunctionRequest<{ success: boolean }>('admin-user-actions', { method: 'PATCH', body: { action: 'suspend', uid, reason } }),

    reactivateUser: (uid: string) =>
      edgeFunctionRequest<{ success: boolean }>('admin-user-actions', { method: 'PATCH', body: { action: 'reactivate', uid } }),

    listSchools: () =>
      serverlessRequest<{ total: number; schools: unknown[] }>('/api/admin-schools', { method: 'GET' }),

    suspendSchool: (id: number) =>
      edgeFunctionRequest<{ success: boolean }>('admin-school-actions', { method: 'PATCH', body: { action: 'suspend', id: String(id) } }),

    reactivateSchool: (id: number) =>
      edgeFunctionRequest<{ success: boolean }>('admin-school-actions', { method: 'PATCH', body: { action: 'reactivate', id: String(id) } }),

    listOrgs: () =>
      serverlessRequest<{ total: number; orgs: unknown[] }>('/api/admin-orgs', { method: 'GET' }),

    startImpersonation: (_uid: string) =>
      failure<{
        customToken: string; subjectUid: string; subjectEmail: string | null;
        subjectDisplayName: string | null; subjectRole: string;
        impersonationActive: boolean; banner: string;
      }>('Impersonation is not available in the Supabase-only build', 501),

    endImpersonation: () =>
      success<{ success: boolean; impersonationActive: boolean }>({ success: true, impersonationActive: false }),

    getAuditLog: (params?: { actorUid?: string; action?: string; limit?: number }) => {
      const qs = new URLSearchParams();
      if (params?.actorUid) qs.set('actorUid', params.actorUid);
      if (params?.action)   qs.set('action',   params.action);
      if (params?.limit)    qs.set('limit',     String(params.limit));
      return serverlessRequest<{ total: number; logs?: unknown[]; entries?: unknown[] }>(`/api/admin-audit-log?${qs.toString()}`, { method: 'GET' });
    },

    getFeatureFlags: async () => {
      const response = await serverlessRequest<{ flags: Array<{ key: string; enabled: boolean }> }>('/api/admin-feature-flags', { method: 'GET' });
      if (!response.data) {
        return { data: null, error: response.error, status: response.status } as ApiResponse<{ flags: Record<string, boolean> }>;
      }
      const flagsArray = Array.isArray((response.data as { flags?: unknown }).flags)
        ? (response.data as { flags: Array<{ key: string; enabled: boolean }> }).flags
        : [];
      const flags = Object.fromEntries(flagsArray.map((flag) => [flag.key, Boolean(flag.enabled)]));
      return success({ flags }, response.status);
    },

    updateFeatureFlag: (flag: string, enabled: boolean) =>
      serverlessRequest<{ flag: string; enabled: boolean; previous: boolean }>(
        '/api/admin-feature-flags', { method: 'PATCH', body: { key: flag, enabled } },
      ),
  },
};

// Export both named and default the same way for consistent typing
export default ApiClient;
export const apiClient = ApiClient;
export type ApiClientType = typeof ApiClient;
