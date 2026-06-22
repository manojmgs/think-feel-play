import { jsonError, verifyRequest } from './_lib/auth';
import {
  DB_QUESTION_STATUS,
  JsonRecord,
  creatorTypeForProfile,
  dbStatusesForLegacyFilter,
  ensureQuestionOwnership,
  extractQuestionData,
  generateContentHash,
  isAdminProfile,
  json,
  mapQuestionRow,
  questionTextFromData,
  readJson,
  routeOf,
  stringParam,
} from './_lib/questions';
import { runSmartApproval } from '../packages/shared/src/schemas/smartApprovalEngine';

function validateEQPayloadStructure(payload: JsonRecord): void {
  const questionData = payload.questionData as JsonRecord | undefined;
  if (!questionData) throw Object.assign(new Error('questionData is required'), { status: 400 });

  const allowedBloom = ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'];
  if (!allowedBloom.includes(String(payload.bloomLevel ?? ''))) {
    throw Object.assign(new Error(`Invalid bloomLevel: ${String(payload.bloomLevel ?? '')}`), { status: 400 });
  }

  const choices = Array.isArray(questionData.choices) ? questionData.choices : [];
  if (choices.length < 2) {
    throw Object.assign(new Error('At least 2 choices required'), { status: 400 });
  }

  if (/"isCorrect"/.test(JSON.stringify(payload))) {
    throw Object.assign(new Error('isCorrect is FORBIDDEN. Use qualityRank (0-3). (MODULE_BIBLE §7)'), { status: 400 });
  }
}

function eqQuestionPayload(body: JsonRecord, creatorType: 'teacher' | 'parent' | 'admin'): JsonRecord {
  const questionData = extractQuestionData(body);
  return {
    ...questionData,
    creatorType,
    moduleId: 'think-feel',
    gameType: 'think-feel',
    ageBand: body.ageBand,
    difficulty: body.difficulty,
    subSkill: body.subSkill,
    bloomLevel: body.bloomLevel,
    competencyId: body.competencyId ?? null,
  };
}

async function createEQQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const body = await readJson(req);
  const creatorType = creatorTypeForProfile(profile);
  const payload = eqQuestionPayload(body, creatorType);

  if (!body.ageBand || !body.subSkill || !body.bloomLevel || !body.difficulty || Object.keys(payload).length === 0) {
    throw Object.assign(new Error('ageBand, subSkill, bloomLevel, difficulty, and questionData are required'), { status: 400 });
  }

  validateEQPayloadStructure({
    ageBand: body.ageBand,
    subSkill: body.subSkill,
    bloomLevel: body.bloomLevel,
    competencyId: body.competencyId,
    questionData: payload,
  });

  const contentHash = await generateContentHash(payload);
  const { data: existing } = await supabase
    .from('custom_questions')
    .select('id')
    .eq('content_hash', contentHash)
    .maybeSingle();
  if (existing) throw Object.assign(new Error('A similar EQ question already exists.'), { status: 409 });

  const reviewResult = runSmartApproval({
    ageBand: body.ageBand,
    subSkill: body.subSkill,
    bloomLevel: body.bloomLevel,
    competencyId: body.competencyId,
    questionData: payload,
  });

  payload._autoReview = reviewResult;
  const autoApproved = reviewResult.approved && body.saveAsDraft !== true;
  const status = autoApproved ? DB_QUESTION_STATUS.APPROVED : DB_QUESTION_STATUS.PENDING;

  const { data, error } = await supabase
    .from('custom_questions')
    .insert({
      creator_profile_id: profile.id,
      content_hash: contentHash,
      question_text: questionTextFromData(payload),
      question_data: payload,
      status,
      approved_at: autoApproved ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to create question'), { status: 400 });

  return json({
    id: String((data as JsonRecord).id),
    status: autoApproved ? 'active' : 'draft',
    is_approved: autoApproved,
    autoReview: reviewResult,
    message: autoApproved
      ? 'Question auto-approved by Smart Engine and published.'
      : body.saveAsDraft
        ? 'Question saved as draft.'
        : `Question pending review. ${reviewResult.failures.length} issue(s) found.`,
  }, 201);
}

async function listEQQuestions(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const isAdmin = isAdminProfile(profile);
  const requestedStatus = stringParam(url.searchParams.get('status')) || 'active';
  const ageGroup = stringParam(url.searchParams.get('age_group'));
  const subSkill = stringParam(url.searchParams.get('sub_skill'));
  const all = url.searchParams.get('all') === 'true';

  let query = supabase
    .from('custom_questions')
    .select('*')
    .in('status', dbStatusesForLegacyFilter(requestedStatus))
    .order('created_at', { ascending: false });

  if (!isAdmin || !all) {
    query = query.eq('creator_profile_id', profile.id);
  }

  const { data, error } = await query;
  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const questions = ((data ?? []) as JsonRecord[])
    .map((row) => mapQuestionRow(row as never))
    .filter((row) => row.module_id === 'think-feel' || row.game_type === 'think-feel')
    .filter((row) => !ageGroup || row.age_group === ageGroup)
    .filter((row) => !subSkill || row.skill_focus === subSkill);

  return json(questions);
}

async function listPendingApproval(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isAdminProfile(profile)) throw Object.assign(new Error('Admin only'), { status: 403 });

  const { data, error } = await supabase
    .from('custom_questions')
    .select('*')
    .eq('status', DB_QUESTION_STATUS.PENDING)
    .order('created_at', { ascending: true });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const questions = ((data ?? []) as JsonRecord[])
    .map((row) => mapQuestionRow(row as never))
    .filter((row) => row.module_id === 'think-feel' || row.game_type === 'think-feel');

  return json(questions);
}

async function getQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const row = await ensureQuestionOwnership(supabase, id, profile.id, isAdminProfile(profile));
  return json(mapQuestionRow(row));
}

async function updateQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const existing = await ensureQuestionOwnership(supabase, id, profile.id, isAdminProfile(profile));
  if (!isAdminProfile(profile) && existing.status === DB_QUESTION_STATUS.APPROVED) {
    throw Object.assign(new Error('Question or permission denied'), { status: 404 });
  }

  const body = await readJson(req);
  const updates: JsonRecord = { updated_at: new Date().toISOString() };
  const currentQuestionData = (existing.question_data ?? {}) as JsonRecord;

  if (body.questionData && typeof body.questionData === 'object' && !Array.isArray(body.questionData)) {
    const nextQuestionData: JsonRecord = {
      ...currentQuestionData,
      ...(body.questionData as JsonRecord),
      ageBand: body.ageBand ?? currentQuestionData.ageBand,
      difficulty: body.difficulty ?? currentQuestionData.difficulty,
      creatorType: currentQuestionData.creatorType,
      moduleId: 'think-feel',
      gameType: 'think-feel',
    };

    const contentHash = await generateContentHash(nextQuestionData);
    const { data: duplicate } = await supabase
      .from('custom_questions')
      .select('id')
      .eq('content_hash', contentHash)
      .neq('id', id)
      .maybeSingle();

    if (duplicate) throw Object.assign(new Error('A similar EQ question already exists.'), { status: 409 });

    updates.question_data = nextQuestionData;
    updates.content_hash = contentHash;
    updates.question_text = questionTextFromData(nextQuestionData);
    updates.status = DB_QUESTION_STATUS.PENDING;
    updates.rejection_reason = null;
    updates.approved_at = null;
  }

  if (body.difficulty != null || body.ageBand != null) {
    const nextQuestionData: JsonRecord = {
      ...((updates.question_data as JsonRecord | undefined) ?? currentQuestionData),
      difficulty: body.difficulty ?? currentQuestionData.difficulty,
      ageBand: body.ageBand ?? currentQuestionData.ageBand,
    };
    updates.question_data = nextQuestionData;
  }

  const { data, error } = await supabase
    .from('custom_questions')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to update question'), { status: 400 });
  const mapped = mapQuestionRow(data as never);
  return json({ id: mapped.id, status: mapped.status, is_approved: mapped.is_approved });
}

async function archiveQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  await ensureQuestionOwnership(supabase, id, profile.id, isAdminProfile(profile));
  const { error } = await supabase
    .from('custom_questions')
    .update({ status: DB_QUESTION_STATUS.ARCHIVED, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json({ message: 'Question archived.' });
}

async function approveQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isAdminProfile(profile)) throw Object.assign(new Error('Admin only'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  await ensureQuestionOwnership(supabase, id, profile.id, true);
  const { data, error } = await supabase
    .from('custom_questions')
    .update({
      status: DB_QUESTION_STATUS.APPROVED,
      rejection_reason: null,
      approved_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to approve question'), { status: 400 });
  return json({ id: String((data as JsonRecord).id), status: 'active', is_approved: true });
}

async function rejectQuestion(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isAdminProfile(profile)) throw Object.assign(new Error('Admin only'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const body = await readJson(req);
  const reason = stringParam(String(body.reason ?? 'Rejected by admin')) || 'Rejected by admin';
  const existing = await ensureQuestionOwnership(supabase, id, profile.id, true);

  const nextQuestionData: JsonRecord = {
    ...((existing.question_data ?? {}) as JsonRecord),
    _rejection: {
      reason,
      rejectedAt: new Date().toISOString(),
    },
  };

  const { data, error } = await supabase
    .from('custom_questions')
    .update({
      status: DB_QUESTION_STATUS.REJECTED,
      rejection_reason: reason,
      question_data: nextQuestionData,
      approved_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to reject question'), { status: 400 });
  return json({ id: String((data as JsonRecord).id), status: 'draft', is_approved: false, rejection_reason: reason });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'POST' && route === 'create') return await createEQQuestion(req);
    if (req.method === 'GET' && route === 'list') return await listEQQuestions(req);
    if (req.method === 'GET' && route === 'pending-approval') return await listPendingApproval(req);
    if (req.method === 'GET' && route === 'get') return await getQuestion(req);
    if (req.method === 'PUT' && route === 'update') return await updateQuestion(req);
    if (req.method === 'DELETE' && route === 'archive') return await archiveQuestion(req);
    if (req.method === 'POST' && route === 'approve') return await approveQuestion(req);
    if (req.method === 'POST' && route === 'reject') return await rejectQuestion(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

