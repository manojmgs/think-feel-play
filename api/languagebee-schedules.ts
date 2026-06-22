import { verifyRequest, jsonError } from './_lib/auth';


type JsonRecord = Record<string, unknown>;

type ScheduleRow = {
  id: string;
  child_profile_id: string;
  word: string;
  language: string;
  next_due_at: string | null;
  interval_days: number | null;
  ease_factor: string | number | null;
  repetitions: number | null;
  created_at: string;
};

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

function routeOf(url: URL): string {
  return String(url.searchParams.get('route') || '').trim();
}

function stringParam(value: string | null): string {
  return String(value || '').trim();
}

function normalizeScheduleInput(input: JsonRecord): {
  childProfileId: string;
  word: string;
  language: string;
  nextDueAt: string | null;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
} {
  const childProfileId = stringParam(String(input.childProfileId ?? input.profileId ?? input.child_profile_id ?? ''));
  const word = stringParam(String(input.word ?? input.wordId ?? input.term ?? ''));
  const language = stringParam(String(input.language ?? 'en')) || 'en';
  const nextDueAtRaw = input.nextDueAt ?? input.nextReviewDate ?? null;
  const intervalDays = Number(input.intervalDays ?? input.interval ?? 1) || 1;
  const easeFactor = Number(input.easeFactor ?? 2.5) || 2.5;
  const repetitions = Number(input.repetitions ?? input.consecutiveCorrect ?? 0) || 0;
  const nextDueAt = nextDueAtRaw ? new Date(String(nextDueAtRaw)).toISOString() : new Date(Date.now() + intervalDays * 86400000).toISOString();

  if (!childProfileId) throw Object.assign(new Error('childProfileId is required'), { status: 400 });
  if (!word) throw Object.assign(new Error('word is required'), { status: 400 });

  return { childProfileId, word, language, nextDueAt, intervalDays, easeFactor, repetitions };
}

function scheduleResponse(row: ScheduleRow) {
  return {
    id: row.id,
    childProfileId: row.child_profile_id,
    word: row.word,
    language: row.language,
    nextDueAt: row.next_due_at,
    intervalDays: row.interval_days,
    easeFactor: Number(row.ease_factor ?? 2.5),
    repetitions: row.repetitions ?? 0,
    createdAt: row.created_at,
  };
}

async function ensureChildOwnership(supabase: any, ownerProfileId: string, childProfileId: string): Promise<void> {
  const db: any = supabase;
  // @ts-ignore runtime query helper
  const { data, error } = await db.from('child_profiles').select('id').eq('id', childProfileId).eq('owner_profile_id', ownerProfileId).is('deleted_at', null).maybeSingle();

  if (error || !data) throw Object.assign(new Error('Child profile not found or access denied'), { status: 404 });
}

async function ensureChildOwnershipForMany(supabase: any, ownerProfileId: string, childProfileIds: string[]): Promise<void> {
  const db: any = supabase;
  const uniqueIds = Array.from(new Set(childProfileIds)).filter(Boolean);
  if (uniqueIds.length === 0) throw Object.assign(new Error('childProfileId is required'), { status: 400 });

  // @ts-ignore runtime query helper
  const { data, error } = await db.from('child_profiles').select('id').in('id', uniqueIds).eq('owner_profile_id', ownerProfileId).is('deleted_at', null);

  if (error || !data || data.length !== uniqueIds.length) {
    throw Object.assign(new Error('Child profile not found or access denied'), { status: 404 });
  }
}

async function listSchedules(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  await ensureChildOwnership(db, profile.id, childProfileId);

  const { data, error } = await db
    .from('word_schedules')
    .select('*')
    .eq('child_profile_id', childProfileId)
    .order('next_due_at', { ascending: true, nullsFirst: true });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json((data ?? []).map(scheduleResponse));
}

async function listWordsDue(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  await ensureChildOwnership(db, profile.id, childProfileId);

  const { data, error } = await db
    .from('word_schedules')
    .select('word')
    .eq('child_profile_id', childProfileId)
    .lte('next_due_at', new Date().toISOString())
    .order('next_due_at', { ascending: true });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json((data ?? []).map((row: JsonRecord) => String(row.word)));
}

async function upsertSchedule(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const body = (await req.json().catch(() => ({}))) as JsonRecord;
  const schedule = normalizeScheduleInput(body);
  await ensureChildOwnership(db, profile.id, schedule.childProfileId);

  const { data, error } = await db
    .from('word_schedules')
    .upsert({
      child_profile_id: schedule.childProfileId,
      word: schedule.word,
      language: schedule.language,
      next_due_at: schedule.nextDueAt,
      interval_days: schedule.intervalDays,
      ease_factor: schedule.easeFactor,
      repetitions: schedule.repetitions,
    }, { onConflict: 'child_profile_id,word,language' })
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to upsert schedule'), { status: 400 });
  return json({ ok: true, schedule: scheduleResponse(data as ScheduleRow) });
}

async function batchUpsertSchedules(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const body = (await req.json().catch(() => ({}))) as JsonRecord;
  const rawSchedules = Array.isArray(body.schedules) ? body.schedules : Array.isArray(body) ? body : [];
  const schedules = rawSchedules.map((item) => normalizeScheduleInput(item as JsonRecord));
  await ensureChildOwnershipForMany(db, profile.id, schedules.map((s) => s.childProfileId));

  const { data, error } = await db
    .from('word_schedules')
    .upsert(
      schedules.map((schedule) => ({
        child_profile_id: schedule.childProfileId,
        word: schedule.word,
        language: schedule.language,
        next_due_at: schedule.nextDueAt,
        interval_days: schedule.intervalDays,
        ease_factor: schedule.easeFactor,
        repetitions: schedule.repetitions,
      })),
      { onConflict: 'child_profile_id,word,language' },
    )
    .select('*');

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json({ ok: true, count: data?.length ?? schedules.length, schedules: (data ?? []).map((row) => scheduleResponse(row as ScheduleRow)) });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const url = new URL(req.url);
    const route = routeOf(url);

    if (req.method === 'GET' && route === 'list-schedules') return await listSchedules(req);
    if (req.method === 'GET' && route === 'words-due') return await listWordsDue(req);
    if (req.method === 'POST' && route === 'upsert-schedule') return await upsertSchedule(req);
    if (req.method === 'POST' && route === 'batch-upsert-schedules') return await batchUpsertSchedules(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

