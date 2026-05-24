import type { SupabaseClient } from '@supabase/supabase-js';

const DEMO_AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;
const DEMO_DEVICE_TYPES = ['mobile', 'tablet', 'desktop', 'unknown'] as const;
const DEMO_TYPES = ['kid', 'parent', 'teacher'] as const;
const DEMO_EVENT_TYPES = ['demo_started', 'question_answered', 'insight_viewed', 'conversion_viewed', 'converted', 'heartbeat'] as const;
const ACTIVE_DEMO_SELECT = 'id, analytics_id, child_nickname, age_band, insight_generated, questions_answered, answers, expires_at, migrated_at, session_token';

/** Supported age bands for demo flows. */
export type DemoAgeBand = (typeof DEMO_AGE_BANDS)[number];
/** Supported client device buckets for demo analytics. */
export type DemoDeviceType = (typeof DEMO_DEVICE_TYPES)[number];
/** Demo persona bucket persisted server-side. */
export type DemoType = (typeof DEMO_TYPES)[number];
/** Server-side demo analytics event names. */
export type DemoEventType = (typeof DEMO_EVENT_TYPES)[number];

/** Public request contract for starting a demo session. */
export interface DemoSessionStartPayload {
  sessionToken: string;
  childNickname: string;
  ageBand: DemoAgeBand;
  email?: string;
  crossDeviceConsent: boolean;
  marketingConsent: boolean;
  countryCode?: string;
  deviceType: DemoDeviceType;
  language: string;
  demoType: DemoType;
}

/** Public request contract for lookup-by-email restore prompts. */
export interface DemoSessionLookupPayload {
  email: string;
}

/** Lightweight answer payload stored in demo sessions. */
export interface DemoAnswerPayload {
  questionId: string;
  choiceId: string;
  helpfulness: number;
}

/** Public request contract for incremental demo updates. */
export interface DemoSessionUpdatePayload {
  sessionId?: string;
  analyticsId?: string;
  answer: DemoAnswerPayload;
  milestone?: {
    insight?: string;
    conversionShown?: boolean;
  };
}

/** Public request contract for analytics event updates. */
export interface DemoAnalyticsEventPayload {
  sessionToken: string;
  eventType: DemoEventType;
  durationSeconds?: number;
  skillKey?: string;
}

/** Public request contract for marking a demo as converted. */
export interface DemoSessionConvertPayload {
  sessionId: string;
  realProfileId: string;
}

interface DemoAnalyticsRow {
  id: string;
  session_token: string;
  questions_answered: number | null;
  skills_explored: string[] | null;
  reached_insight: boolean | null;
  reached_conversion: boolean | null;
  converted: boolean | null;
  duration_seconds: number | null;
}

interface DemoSessionRow {
  id: string;
  analytics_id: string | null;
  child_nickname: string;
  age_band: DemoAgeBand;
  insight_generated: string | null;
  questions_answered: number | null;
  answers: unknown[] | null;
  expires_at: string;
  migrated_at: string | null;
  session_token: string;
}

/** Small JSON error body used by public demo endpoints. */
export interface DemoErrorBody {
  error: string;
}

/** Return a standard 405 JSON response. */
export function methodNotAllowed(): Response {
  return Response.json({ error: 'Method not allowed' satisfies string }, { status: 405 });
}

/** Read a JSON request body as an object. */
export async function readJsonBody(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw Object.assign(new Error('Invalid JSON body'), { status: 400 });
  }
  return body as Record<string, unknown>;
}

/** Validate and normalize a demo-session-start payload. */
export function parseDemoSessionStart(body: Record<string, unknown>): DemoSessionStartPayload {
  const crossDeviceConsent = body.crossDeviceConsent === true;
  return {
    sessionToken: requireUuidLike(body.sessionToken, 'sessionToken'),
    childNickname: requireTrimmedString(body.childNickname, 'childNickname', 40),
    ageBand: requireAgeBand(body.ageBand),
    email: crossDeviceConsent ? optionalEmail(body.email) : undefined,
    crossDeviceConsent,
    marketingConsent: body.marketingConsent === true,
    countryCode: optionalCountryCode(body.countryCode),
    deviceType: requireDeviceType(body.deviceType),
    language: optionalLanguage(body.language),
    demoType: requireDemoType(body.demoType),
  };
}

/** Validate and normalize a demo-session-lookup payload. */
export function parseDemoSessionLookup(body: Record<string, unknown>): DemoSessionLookupPayload {
  return { email: requireEmail(body.email) };
}

/** Validate and normalize a demo-session-update payload. */
export function parseDemoSessionUpdate(body: Record<string, unknown>): DemoSessionUpdatePayload {
  const answer = body.answer;
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) {
    throw Object.assign(new Error('answer is required'), { status: 400 });
  }
  const milestone = body.milestone;
  return {
    sessionId: optionalUuidLike(body.sessionId),
    analyticsId: optionalUuidLike(body.analyticsId),
    answer: {
      questionId: requireTrimmedString((answer as Record<string, unknown>).questionId, 'answer.questionId', 120),
      choiceId: requireTrimmedString((answer as Record<string, unknown>).choiceId, 'answer.choiceId', 120),
      helpfulness: requireIntegerRange((answer as Record<string, unknown>).helpfulness, 'answer.helpfulness', 0, 5),
    },
    milestone: milestone && typeof milestone === 'object' && !Array.isArray(milestone)
      ? {
          insight: optionalTrimmedString((milestone as Record<string, unknown>).insight, 240),
          conversionShown: (milestone as Record<string, unknown>).conversionShown === true,
        }
      : undefined,
  };
}

/** Validate and normalize a demo-session-convert payload. */
export function parseDemoSessionConvert(body: Record<string, unknown>): DemoSessionConvertPayload {
  return {
    sessionId: requireUuidLike(body.sessionId, 'sessionId'),
    realProfileId: requireUuidLike(body.realProfileId, 'realProfileId'),
  };
}

/** Validate and normalize a demo analytics event payload. */
export function parseDemoAnalyticsEvent(body: Record<string, unknown>): DemoAnalyticsEventPayload {
  return {
    sessionToken: requireUuidLike(body.sessionToken, 'sessionToken'),
    eventType: requireEventType(body.eventType),
    durationSeconds: optionalIntegerRange(body.durationSeconds, 0, 86_400),
    skillKey: optionalTrimmedString(body.skillKey, 80),
  };
}

/** Insert the public analytics row and optionally upsert an email-linked restore row. */
export async function startDemoSession(
  supabase: SupabaseClient,
  payload: DemoSessionStartPayload,
): Promise<{ analyticsId: string; sessionId: string | null }> {
  const { data: analytics, error: analyticsError } = await supabase
    .from('demo_analytics')
    .insert({
      session_token: payload.sessionToken,
      child_nickname: payload.childNickname,
      age_band: payload.ageBand,
      cross_device_consent: payload.crossDeviceConsent,
      marketing_consent: payload.marketingConsent,
      country_code: payload.countryCode ?? null,
      device_type: payload.deviceType,
      language: payload.language,
      demo_type: payload.demoType,
    })
    .select('id')
    .single();

  if (analyticsError || !analytics?.id) {
    throw Object.assign(new Error(analyticsError?.message ?? 'Failed to create demo analytics'), { status: 400 });
  }

  if (!payload.email) {
    return { analyticsId: analytics.id, sessionId: null };
  }

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: session, error: sessionError } = await supabase
    .from('demo_sessions')
    .upsert({
      email: payload.email,
      analytics_id: analytics.id,
      session_token: payload.sessionToken,
      child_nickname: payload.childNickname,
      age_band: payload.ageBand,
      cross_device_consent: payload.crossDeviceConsent,
      marketing_consent: payload.marketingConsent,
      country_code: payload.countryCode ?? null,
      device_type: payload.deviceType,
      language: payload.language,
      demo_type: payload.demoType,
      expires_at: expiresAt,
      migrated_to_profile_id: null,
      migrated_at: null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'email' })
    .select('id')
    .single();

  if (sessionError) {
    throw Object.assign(new Error(sessionError.message), { status: 400 });
  }

  return { analyticsId: analytics.id, sessionId: session?.id ?? null };
}

/** Lookup an active, non-migrated demo session by email. */
export async function lookupDemoSession(
  supabase: SupabaseClient,
  payload: DemoSessionLookupPayload,
): Promise<{ found: boolean; childNickname?: string; insightGenerated?: string | null; questionsAnswered?: number; ageBand?: DemoAgeBand }> {
  const { data, error } = await supabase
    .from('demo_sessions')
    .select('child_nickname, insight_generated, questions_answered, age_band')
    .eq('email', payload.email)
    .gt('expires_at', new Date().toISOString())
    .is('migrated_at', null)
    .maybeSingle();

  if (error) {
    throw Object.assign(new Error(error.message), { status: 400 });
  }

  if (!data) {
    return { found: false };
  }

  return {
    found: true,
    childNickname: String(data.child_nickname ?? ''),
    insightGenerated: data.insight_generated ? String(data.insight_generated) : null,
    questionsAnswered: Number(data.questions_answered ?? 0),
    ageBand: data.age_band as DemoAgeBand,
  };
}

/** Append a single answer and update milestone flags for an existing demo session. */
export async function updateDemoSession(
  supabase: SupabaseClient,
  payload: DemoSessionUpdatePayload,
): Promise<{ updated: boolean }> {
  const answerWithTimestamp = { ...payload.answer, answeredAt: new Date().toISOString() };
  const derivedSkillKey = deriveSkillKey(payload.answer.questionId);

  if (payload.sessionId) {
    const { data: session, error: sessionError } = await supabase
      .from('demo_sessions')
      .select(ACTIVE_DEMO_SELECT)
      .eq('id', payload.sessionId)
      .maybeSingle();

    if (sessionError) {
      throw Object.assign(new Error(sessionError.message), { status: 400 });
    }

    if (session) {
      const nextQuestionsAnswered = Number(session.questions_answered ?? 0) + 1;
      const nextAnswers = [...toArray(session.answers), answerWithTimestamp];
      const nextInsight = payload.milestone?.insight ?? session.insight_generated ?? null;

      const { error: updateError } = await supabase
        .from('demo_sessions')
        .update({
          answers: nextAnswers,
          questions_answered: nextQuestionsAnswered,
          insight_generated: nextInsight,
          updated_at: new Date().toISOString(),
        })
        .eq('id', session.id);

      if (updateError) {
        throw Object.assign(new Error(updateError.message), { status: 400 });
      }

      await updateAnalyticsRow(supabase, session.analytics_id ?? payload.analyticsId, session.session_token, {
        incrementQuestions: 1,
        reachedInsight: Boolean(nextInsight),
        reachedConversion: payload.milestone?.conversionShown === true,
        skillKey: derivedSkillKey,
      });
      return { updated: true };
    }
  }

  if (payload.analyticsId) {
    await updateAnalyticsRow(supabase, payload.analyticsId, null, {
      incrementQuestions: 1,
      reachedInsight: Boolean(payload.milestone?.insight),
      reachedConversion: payload.milestone?.conversionShown === true,
      skillKey: derivedSkillKey,
    });
    return { updated: true };
  }

  throw Object.assign(new Error('sessionId or analyticsId is required'), { status: 400 });
}

/** Mark a demo session as converted into a real child profile. */
export async function convertDemoSession(
  supabase: SupabaseClient,
  payload: DemoSessionConvertPayload,
): Promise<{ success: true }> {
  const { data: session, error: sessionError } = await supabase
    .from('demo_sessions')
    .select('id, analytics_id, session_token')
    .eq('id', payload.sessionId)
    .maybeSingle();

  if (sessionError) {
    throw Object.assign(new Error(sessionError.message), { status: 400 });
  }
  if (!session) {
    throw Object.assign(new Error('Demo session not found'), { status: 404 });
  }

  const migratedAt = new Date().toISOString();
  const { error: updateSessionError } = await supabase
    .from('demo_sessions')
    .update({
      migrated_to_profile_id: payload.realProfileId,
      migrated_at: migratedAt,
      updated_at: migratedAt,
    })
    .eq('id', payload.sessionId);

  if (updateSessionError) {
    throw Object.assign(new Error(updateSessionError.message), { status: 400 });
  }

  await updateAnalyticsRow(supabase, session.analytics_id, session.session_token, { converted: true, reachedConversion: true });
  return { success: true };
}

/** Update milestone counters and flags for analytics-only events. */
export async function trackDemoAnalyticsEvent(
  supabase: SupabaseClient,
  payload: DemoAnalyticsEventPayload,
): Promise<{ updated: boolean }> {
  const changes = {
    incrementQuestions: payload.eventType === 'question_answered' ? 1 : 0,
    reachedInsight: payload.eventType === 'insight_viewed',
    reachedConversion: payload.eventType === 'conversion_viewed' || payload.eventType === 'converted',
    converted: payload.eventType === 'converted',
    durationSeconds: payload.durationSeconds ?? 0,
    skillKey: payload.skillKey ?? null,
  };

  await updateAnalyticsRow(supabase, null, payload.sessionToken, changes);
  return { updated: true };
}

async function updateAnalyticsRow(
  supabase: SupabaseClient,
  analyticsId: string | null | undefined,
  sessionToken: string | null,
  changes: {
    incrementQuestions?: number;
    reachedInsight?: boolean;
    reachedConversion?: boolean;
    converted?: boolean;
    durationSeconds?: number;
    skillKey?: string | null;
  },
): Promise<void> {
  const query = supabase
    .from('demo_analytics')
    .select('id, session_token, questions_answered, skills_explored, reached_insight, reached_conversion, converted, duration_seconds');

  const { data, error } = analyticsId
    ? await query.eq('id', analyticsId).maybeSingle()
    : await query.eq('session_token', sessionToken ?? '').maybeSingle();

  if (error) {
    throw Object.assign(new Error(error.message), { status: 400 });
  }
  if (!data) {
    return;
  }

  const row = data as DemoAnalyticsRow;
  const updatePayload = {
    questions_answered: Number(row.questions_answered ?? 0) + Number(changes.incrementQuestions ?? 0),
    skills_explored: mergeSkillKeys(row.skills_explored, changes.skillKey),
    reached_insight: Boolean(row.reached_insight) || Boolean(changes.reachedInsight),
    reached_conversion: Boolean(row.reached_conversion) || Boolean(changes.reachedConversion),
    converted: Boolean(row.converted) || Boolean(changes.converted),
    duration_seconds: Number(row.duration_seconds ?? 0) + Number(changes.durationSeconds ?? 0),
    updated_at: new Date().toISOString(),
  };

  const { error: updateError } = await supabase
    .from('demo_analytics')
    .update(updatePayload)
    .eq('id', row.id);

  if (updateError) {
    throw Object.assign(new Error(updateError.message), { status: 400 });
  }
}

function requireTrimmedString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string') {
    throw Object.assign(new Error(`${field} is required`), { status: 400 });
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw Object.assign(new Error(`${field} is required`), { status: 400 });
  }
  return trimmed.slice(0, maxLength);
}

function requireUuidLike(value: unknown, field: string): string {
  const trimmed = requireTrimmedString(value, field, 120);
  if (!/^[a-zA-Z0-9-]{16,120}$/.test(trimmed)) {
    throw Object.assign(new Error(`${field} is invalid`), { status: 400 });
  }
  return trimmed;
}

function optionalUuidLike(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) {
    return undefined;
  }
  return requireUuidLike(value, 'value');
}

function requireAgeBand(value: unknown): DemoAgeBand {
  if (typeof value !== 'string' || !DEMO_AGE_BANDS.includes(value as DemoAgeBand)) {
    throw Object.assign(new Error('ageBand is invalid'), { status: 400 });
  }
  return value as DemoAgeBand;
}

function requireDeviceType(value: unknown): DemoDeviceType {
  if (typeof value !== 'string' || !DEMO_DEVICE_TYPES.includes(value as DemoDeviceType)) {
    throw Object.assign(new Error('deviceType is invalid'), { status: 400 });
  }
  return value as DemoDeviceType;
}

function requireDemoType(value: unknown): DemoType {
  if (typeof value !== 'string' || !DEMO_TYPES.includes(value as DemoType)) {
    throw Object.assign(new Error('demoType is invalid'), { status: 400 });
  }
  return value as DemoType;
}

function requireEventType(value: unknown): DemoEventType {
  if (typeof value !== 'string' || !DEMO_EVENT_TYPES.includes(value as DemoEventType)) {
    throw Object.assign(new Error('eventType is invalid'), { status: 400 });
  }
  return value as DemoEventType;
}

function requireEmail(value: unknown): string {
  const email = optionalEmail(value);
  if (!email) {
    throw Object.assign(new Error('email is required'), { status: 400 });
  }
  return email;
}

function optionalEmail(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) {
    return undefined;
  }
  const normalized = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw Object.assign(new Error('email is invalid'), { status: 400 });
  }
  return normalized;
}

function optionalCountryCode(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) {
    return undefined;
  }
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) {
    throw Object.assign(new Error('countryCode is invalid'), { status: 400 });
  }
  return normalized;
}

function optionalLanguage(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) {
    return 'en';
  }
  return value.trim().slice(0, 10).toLowerCase();
}

function requireIntegerRange(value: unknown, field: string, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw Object.assign(new Error(`${field} is invalid`), { status: 400 });
  }
  return parsed;
}

function optionalIntegerRange(value: unknown, min: number, max: number): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  return requireIntegerRange(value, 'value', min, max);
}

function optionalTrimmedString(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLength) : undefined;
}

function deriveSkillKey(questionId: string): string | null {
  const match = questionId.match(/^([a-z0-9-]{2,40})[:|/]/i);
  return match?.[1]?.toLowerCase() ?? null;
}

function mergeSkillKeys(current: string[] | null, skillKey: string | null | undefined): string[] {
  const existing = Array.isArray(current) ? current.filter((value): value is string => typeof value === 'string' && value.length > 0) : [];
  if (!skillKey) {
    return existing;
  }
  return Array.from(new Set([...existing, skillKey]));
}

function toArray(value: unknown[] | null): unknown[] {
  return Array.isArray(value) ? value : [];
}

