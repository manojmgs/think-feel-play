import { verifyRequest, jsonError } from './_lib/auth';


type JsonRecord = Record<string, unknown>;

type SessionRow = {
  id: string;
  child_profile_id: string;
  words_practiced: string[];
  words_correct: string[];
  duration_seconds: number | null;
  created_at: string;
};

type MasteryRow = {
  id: string;
  child_profile_id: string;
  word: string;
  language: string;
  mastery_level: number;
  last_seen_at: string | null;
  created_at?: string;
  updated_at?: string;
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

function uniqueStrings(values: unknown[]): string[] {
  return Array.from(new Set(values.map((value) => String(value || '').trim()).filter(Boolean)));
}

function isCorrectResult(result: JsonRecord): boolean {
  if (typeof result.isCorrect === 'boolean') return result.isCorrect;
  const rank = Number(result.qualityRank);
  return Number.isFinite(rank) ? rank === 0 : false;
}

function completedAtFromBody(body: JsonRecord): string {
  const raw = body.completedAt ?? body.completed_at ?? new Date().toISOString();
  return new Date(String(raw)).toISOString();
}

function sessionResponse(row: SessionRow) {
  return {
    id: row.id,
    childProfileId: row.child_profile_id,
    wordsPracticed: row.words_practiced,
    wordsCorrect: row.words_correct,
    durationSeconds: row.duration_seconds,
    createdAt: row.created_at,
  };
}

function masteryResponse(row: MasteryRow) {
  return {
    id: row.id,
    childProfileId: row.child_profile_id,
    word: row.word,
    language: row.language,
    masteryLevel: row.mastery_level,
    lastSeenAt: row.last_seen_at,
    createdAt: row.created_at ?? row.last_seen_at,
    updatedAt: row.updated_at ?? row.last_seen_at,
  };
}

async function ensureChildOwnership(supabase: any, ownerProfileId: string, childProfileId: string): Promise<void> {
  const db: any = supabase;
  // @ts-ignore runtime query helper
  const { data, error } = await db.from('child_profiles').select('id').eq('id', childProfileId).eq('owner_profile_id', ownerProfileId).is('deleted_at', null).maybeSingle();

  if (error || !data) throw Object.assign(new Error('Child profile not found or access denied'), { status: 404 });
}

async function upsertWordMastery(
  supabase: any,
  childProfileId: string,
  word: string,
  language: string,
  isCorrect: boolean,
  seenAt: string,
): Promise<void> {
  const db: any = supabase;
  // @ts-ignore runtime query helper
  const { data: existing, error: selectError } = await db.from('word_mastery').select('*').eq('child_profile_id', childProfileId).eq('word', word).eq('language', language).maybeSingle();

  if (selectError) throw Object.assign(new Error(selectError.message), { status: 400 });

  const masteryLevel = Math.min(3, Math.max(0, Number(existing?.mastery_level ?? 0) + (isCorrect ? 1 : -1)));
  const payload = {
    child_profile_id: childProfileId,
    word,
    language,
    mastery_level: masteryLevel,
    last_seen_at: seenAt,
    created_at: existing?.created_at ?? seenAt,
    updated_at: seenAt,
  };

  // @ts-ignore runtime query helper
  const { error } = await db.from('word_mastery').upsert(payload, { onConflict: 'child_profile_id,word,language' });
  if (error) throw Object.assign(new Error(error.message), { status: 400 });
}

async function createSession(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const body = (await req.json().catch(() => ({}))) as JsonRecord;
  const childProfileId = stringParam(String(body.childProfileId ?? body.profileId ?? body.child_profile_id ?? ''));
  if (!childProfileId) throw Object.assign(new Error('childProfileId is required'), { status: 400 });
  await ensureChildOwnership(db, profile.id, childProfileId);

  const completedAt = completedAtFromBody(body);
  const questionResults = Array.isArray(body.questionResults) ? body.questionResults : [];
  const wordsLearned = Array.isArray(body.wordsLearned) ? body.wordsLearned : [];
  const wordsPracticed = uniqueStrings([
    ...(Array.isArray(body.wordsLearned) ? body.wordsLearned : []),
    ...questionResults.map((result) => String((result as JsonRecord).wordId ?? '')),
  ]);
  const wordsCorrect = uniqueStrings(questionResults.filter((result) => isCorrectResult(result as JsonRecord)).map((result) => String((result as JsonRecord).wordId ?? '')));

  const sessionPayload = {
    child_profile_id: childProfileId,
    words_practiced: wordsPracticed,
    words_correct: wordsCorrect,
    duration_seconds: Number(body.totalTimeSpent ?? body.durationSeconds ?? body.duration_seconds ?? 0) || 0,
  };

  const { data: created, error } = await db
    .from('languagebee_sessions')
    .insert(sessionPayload)
    .select('*')
    .single();

  if (error || !created) throw Object.assign(new Error(error?.message || 'Failed to create session'), { status: 400 });

  for (const result of questionResults) {
    const row = result as JsonRecord;
    const word = String(row.wordId ?? row.word ?? '').trim();
    if (!word) continue;
    const language = String(row.language ?? body.language ?? 'en');
    await upsertWordMastery(supabase, childProfileId, word, language, isCorrectResult(row), completedAt);
  }

  for (const word of wordsLearned) {
    const normalized = String(word || '').trim();
    if (!normalized) continue;
    await upsertWordMastery(supabase, childProfileId, normalized, String(body.language ?? 'en'), true, completedAt);
  }

  return json({ ok: true, sessionDbId: String((created as JsonRecord).id), sessionId: String((created as JsonRecord).id) }, 201);
}

async function recentSessions(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  const limit = Math.min(Number(url.searchParams.get('limit') ?? 10) || 10, 100);
  await ensureChildOwnership(db, profile.id, childProfileId);

  const { data, error } = await db
    .from('languagebee_sessions')
    .select('*')
    .eq('child_profile_id', childProfileId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json((data ?? []).map((row) => sessionResponse(row as SessionRow)));
}

async function sessionStats(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  await ensureChildOwnership(db, profile.id, childProfileId);

  let query = db
    .from('languagebee_sessions')
    .select('*')
    .eq('child_profile_id', childProfileId);

  const start = url.searchParams.get('start');
  const end = url.searchParams.get('end');
  if (start) query = query.gte('created_at', new Date(start).toISOString());
  if (end) query = query.lte('created_at', new Date(end).toISOString());

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const sessions = (data ?? []) as SessionRow[];
  const totalSessions = sessions.length;
  const totalDurationSeconds = sessions.reduce((sum, row) => sum + Number(row.duration_seconds ?? 0), 0);
  const wordsPracticed = uniqueStrings(sessions.flatMap((row) => row.words_practiced));
  const wordsCorrect = uniqueStrings(sessions.flatMap((row) => row.words_correct));
  const wordsMastered = await masteredWordCount(supabase, childProfileId);
  const masteryCoverage = wordsPracticed.length > 0 ? Math.round((wordsMastered / wordsPracticed.length) * 100) : 0;

  return json({
    childProfileId,
    totalSessions,
    totalDurationSeconds,
    averageSessionDurationSeconds: totalSessions > 0 ? Math.round(totalDurationSeconds / totalSessions) : 0,
    wordsPracticedCount: wordsPracticed.length,
    wordsCorrectCount: wordsCorrect.length,
    wordsMastered,
    masteryCoverage,
    start: start ?? null,
    end: end ?? null,
  });
}

async function masteredWordCount(supabase: any, childProfileId: string): Promise<number> {
  const db: any = supabase;
  // @ts-ignore runtime query helper
  const { count, error } = await db.from('word_mastery').select('id', { count: 'exact', head: true }).eq('child_profile_id', childProfileId).gte('mastery_level', 3);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return count ?? 0;
}

async function mastery(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  await ensureChildOwnership(db, profile.id, childProfileId);

  const { data, error } = await db
    .from('word_mastery')
    .select('*')
    .eq('child_profile_id', childProfileId)
    .order('last_seen_at', { ascending: false, nullsFirst: false });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json((data ?? []).map((row) => masteryResponse(row as MasteryRow)));
}

async function progress(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  await ensureChildOwnership(db, profile.id, childProfileId);

  const [sessionsResult, masteryResult] = await Promise.all([
    db.from('languagebee_sessions').select('*').eq('child_profile_id', childProfileId),
    db.from('word_mastery').select('*').eq('child_profile_id', childProfileId),
  ]);

  if (sessionsResult.error) throw Object.assign(new Error(sessionsResult.error.message), { status: 400 });
  if (masteryResult.error) throw Object.assign(new Error(masteryResult.error.message), { status: 400 });

  const sessions = (sessionsResult.data ?? []) as SessionRow[];
  const masteryRows = (masteryResult.data ?? []) as MasteryRow[];
  const totalSessions = sessions.length;
  const totalWordsPracticed = uniqueStrings(sessions.flatMap((row) => row.words_practiced)).length;
  const totalWordsCorrect = uniqueStrings(sessions.flatMap((row) => row.words_correct)).length;
  const masteredWords = masteryRows.filter((row) => Number(row.mastery_level ?? 0) >= 3).length;
  const averageAccuracy = totalWordsPracticed > 0 ? Math.round((totalWordsCorrect / totalWordsPracticed) * 100) : 0;

  return json({
    childProfileId,
    totalSessions,
    totalWordsPracticed,
    totalWordsCorrect,
    masteredWords,
    averageAccuracy,
    masteryCoverage: totalWordsPracticed > 0 ? Math.round((masteredWords / totalWordsPracticed) * 100) : 0,
  });
}

async function masteredWords(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  const db: any = supabase;

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  await ensureChildOwnership(db, profile.id, childProfileId);

  const { data, error } = await db
    .from('word_mastery')
    .select('word')
    .eq('child_profile_id', childProfileId)
    .gte('mastery_level', 3)
    .order('last_seen_at', { ascending: false, nullsFirst: false });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json(uniqueStrings((data ?? []).map((row: JsonRecord) => row.word)));
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const url = new URL(req.url);
    const route = routeOf(url);

    if (req.method === 'POST' && route === 'create-session') return await createSession(req);
    if (req.method === 'GET' && route === 'recent-sessions') return await recentSessions(req);
    if (req.method === 'GET' && route === 'session-stats') return await sessionStats(req);
    if (req.method === 'GET' && route === 'mastery') return await mastery(req);
    if (req.method === 'GET' && route === 'progress') return await progress(req);
    if (req.method === 'GET' && route === 'mastered-words') return await masteredWords(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

