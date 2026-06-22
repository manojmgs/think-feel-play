import { jsonError, verifyRequest } from './_lib/auth';
import {
  DB_QUESTION_STATUS,
  JsonRecord,
  creatorTypeForProfile,
  dbStatusesForLegacyFilter,
  extractQuestionData,
  generateContentHash,
  json,
  mapQuestionRow,
  questionMetadata,
  questionTextFromData,
  readJson,
  routeOf,
  stringParam,
  toIsoOrNull,
} from './_lib/questions';

function matchesFilter(row: JsonRecord, filters: { gameType: string; ageGroup: string; difficulty: string }): boolean {
  const meta = questionMetadata((row.question_data as JsonRecord | null) ?? {});

  if (filters.gameType && meta.gameType !== filters.gameType) return false;
  if (filters.ageGroup && meta.ageGroup !== filters.ageGroup) return false;
  if (filters.difficulty && meta.difficulty !== filters.difficulty) return false;
  return true;
}

async function listCustomQuestions(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const requestedStatus = stringParam(url.searchParams.get('status')) || 'active';
  const gameType = stringParam(url.searchParams.get('game_type'));
  const ageGroup = stringParam(url.searchParams.get('age_group'));
  const difficulty = stringParam(url.searchParams.get('difficulty'));

  const { data, error } = await supabase
    .from('custom_questions')
    .select('*')
    .eq('creator_profile_id', profile.id)
    .in('status', dbStatusesForLegacyFilter(requestedStatus))
    .order('created_at', { ascending: false });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const rows = (data ?? [])
    .filter((row) => matchesFilter(row as JsonRecord, { gameType, ageGroup, difficulty }))
    .map((row) => mapQuestionRow(row as never));

  return json(rows);
}

async function createCustomQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const body = await readJson(req);
  const questionData = extractQuestionData(body);
  if (Object.keys(questionData).length === 0) {
    throw Object.assign(new Error('question_data is required'), { status: 400 });
  }

  const creatorType = typeof body.creator_type === 'string' ? body.creator_type : creatorTypeForProfile(profile);
  const mergedQuestionData: JsonRecord = {
    ...questionData,
    creatorType,
    gameType: questionData.gameType ?? body.game_type ?? body.gameType ?? questionData.moduleId ?? 'custom',
    ageBand: questionData.ageBand ?? body.age_group ?? body.ageGroup ?? null,
    difficulty: questionData.difficulty ?? body.difficulty ?? null,
    skillFocus: questionData.skillFocus ?? questionData.subSkill ?? body.skill_focus ?? body.skillFocus ?? null,
    translations: body.translations ?? questionData.translations ?? {},
  };

  const contentHash = await generateContentHash(mergedQuestionData);
  const { data: existing } = await supabase
    .from('custom_questions')
    .select('*')
    .eq('content_hash', contentHash)
    .maybeSingle();

  if (existing) {
    throw Object.assign(new Error('A similar question already exists'), { status: 409 });
  }

  const requestedStatus = stringParam(String(body.status ?? ''));
  const dbStatus = requestedStatus === 'draft' ? DB_QUESTION_STATUS.PENDING : DB_QUESTION_STATUS.APPROVED;
  const nowIso = new Date().toISOString();

  const insertPayload = {
    creator_profile_id: profile.id,
    content_hash: contentHash,
    question_text: questionTextFromData(mergedQuestionData, body.question_text),
    question_data: mergedQuestionData,
    status: dbStatus,
    approved_at: dbStatus === DB_QUESTION_STATUS.APPROVED ? nowIso : null,
    updated_at: nowIso,
  };

  const { data, error } = await supabase
    .from('custom_questions')
    .insert(insertPayload)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to create question'), { status: 400 });
  return json(mapQuestionRow(data as never), 201);
}

async function updateCustomQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const id = stringParam(url.searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const { data: existing, error: fetchError } = await supabase
    .from('custom_questions')
    .select('*')
    .eq('id', id)
    .eq('creator_profile_id', profile.id)
    .maybeSingle();

  if (fetchError) throw Object.assign(new Error(fetchError.message), { status: 400 });
  if (!existing) throw Object.assign(new Error('Question not found'), { status: 404 });

  const body = await readJson(req);
  const updates: JsonRecord = { updated_at: new Date().toISOString() };
  const currentQuestionData = ((existing as JsonRecord).question_data as JsonRecord | null) ?? {};
  const incomingQuestionData = extractQuestionData(body);

  if (Object.keys(incomingQuestionData).length > 0) {
    const mergedQuestionData: JsonRecord = {
      ...currentQuestionData,
      ...incomingQuestionData,
      translations: body.translations ?? incomingQuestionData.translations ?? currentQuestionData.translations ?? {},
    };

    const contentHash = await generateContentHash(mergedQuestionData);
    const { data: duplicate } = await supabase
      .from('custom_questions')
      .select('id')
      .eq('content_hash', contentHash)
      .neq('id', id)
      .maybeSingle();

    if (duplicate) throw Object.assign(new Error('A similar question already exists'), { status: 409 });

    updates.question_data = mergedQuestionData;
    updates.content_hash = contentHash;
    updates.question_text = questionTextFromData(mergedQuestionData, body.question_text);
  }

  if (body.status != null) {
    const requestedStatus = String(body.status);
    if (requestedStatus === 'draft') updates.status = DB_QUESTION_STATUS.PENDING;
    if (requestedStatus === 'archived') updates.status = DB_QUESTION_STATUS.ARCHIVED;
    if (requestedStatus === 'active') {
      updates.status = DB_QUESTION_STATUS.APPROVED;
      updates.approved_at = toIsoOrNull(body.approved_at) ?? new Date().toISOString();
    }
  }

  const { data, error } = await supabase
    .from('custom_questions')
    .update(updates)
    .eq('id', id)
    .eq('creator_profile_id', profile.id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to update question'), { status: 400 });
  return json(mapQuestionRow(data as never));
}

async function archiveCustomQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const id = stringParam(url.searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const { error } = await supabase
    .from('custom_questions')
    .update({ status: DB_QUESTION_STATUS.ARCHIVED, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('creator_profile_id', profile.id);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json({ success: true, message: 'Question archived' });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'GET' && route === 'list-custom') return await listCustomQuestions(req);
    if (req.method === 'POST' && route === 'create-custom') return await createCustomQuestion(req);
    if (req.method === 'PUT' && route === 'update-custom') return await updateCustomQuestion(req);
    if (req.method === 'DELETE' && route === 'archive-custom') return await archiveCustomQuestion(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

