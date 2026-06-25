import { jsonError, verifyRequest } from './_lib/auth';
import {
  JsonRecord,
  QuestionSetRow,
  creatorTypeForProfile,
  isAdminProfile,
  isTeacherProfile,
  json,
  readJson,
  routeOf,
  stringParam,
} from './_lib/questions';

const VALID_AGE_BANDS = ['3-5', '6-7', '8-10', '11-13', '14-18'] as const;
const TEACHER_PRIORITY = 3;
const PARENT_PRIORITY = 2;

function randomQuestionId(prefix: string, index: number): string {
  const value = crypto.randomUUID();
  return prefix ? `${value}` : `${value}-${index}`;
}

function buildSetId(moduleId: string, subSkillId: string, ageBand: string, setIndex: number, creatorType: string): string {
  return `${moduleId}:${subSkillId}:${ageBand}:set-${setIndex}:${creatorType}`;
}

function readMetadata(row: QuestionSetRow): JsonRecord {
  const metadata = row.metadata;
  return metadata && typeof metadata === 'object' && !Array.isArray(metadata) ? { ...metadata } : {};
}

function toSetSummary(row: QuestionSetRow): JsonRecord {
  const metadata = readMetadata(row);
  return {
    id: row.id,
    set_id: String(metadata.set_id ?? row.id),
    name: row.name,
    module_id: row.module_id,
    question_ids: row.question_ids ?? [],
    sub_skill_id: metadata.sub_skill_id ?? null,
    age_band: metadata.age_band ?? null,
    difficulty: metadata.difficulty ?? null,
    set_index: metadata.set_index ?? null,
    theme: metadata.theme ?? row.name,
    cognitive_objective: metadata.cognitive_objective ?? null,
    creator_type: metadata.creator_type ?? 'parent',
    status: metadata.status ?? (row.is_active ? 'active' : 'archived'),
    is_approved: Boolean(metadata.is_approved ?? false),
    priority: Number(metadata.priority ?? 0),
    overrides_set_id: metadata.overrides_set_id ?? null,
    questions_data: Array.isArray(metadata.questions_data) ? metadata.questions_data : [],
    pedagogy_tags: Array.isArray(metadata.pedagogy_tags) ? metadata.pedagogy_tags : [],
    created_at: row.created_at,
  } satisfies JsonRecord;
}

function validateLegacyQuestions(ageBand: string, questionsData: unknown[]): void {
  if (questionsData.length !== 5) {
    throw Object.assign(new Error('questions_data must be an array of exactly 5 questions'), { status: 400 });
  }

  const maxChoices = ageBand === '3-5' ? 3 : 4;
  for (let index = 0; index < questionsData.length; index += 1) {
    const question = questionsData[index] as JsonRecord;
    const choices = Array.isArray(question.choices) ? question.choices : [];
    if (!question.scenario || choices.length === 0) {
      throw Object.assign(new Error(`Question ${index + 1} must have scenario and choices`), { status: 400 });
    }
    if (choices.length > maxChoices) {
      throw Object.assign(new Error(`Question ${index + 1}: Age band ${ageBand} allows max ${maxChoices} choices, got ${choices.length}`), { status: 400 });
    }
    const ranks = choices.map((choice) => Number((choice as JsonRecord).qualityRank));
    if (!ranks.includes(0) || !ranks.includes(3)) {
      throw Object.assign(new Error(`Question ${index + 1}: Choices must include qualityRank 0 and 3`), { status: 400 });
    }
  }
}

function normalizeSetInput(body: JsonRecord, creatorType: 'teacher' | 'parent' | 'admin'): {
  name: string;
  moduleId: string;
  questionIds: string[];
  metadata: JsonRecord;
} {
  const moduleId = stringParam(String(body.module_id ?? body.moduleId ?? 'think-feel')) || 'think-feel';
  const subSkillId = stringParam(String(body.sub_skill_id ?? body.subSkillId ?? ''));
  const ageBand = stringParam(String(body.age_band ?? body.ageBand ?? ''));
  const difficulty = stringParam(String(body.difficulty ?? ''));
  const setIndex = Number(body.set_index ?? body.setIndex ?? 0);
  const theme = stringParam(String(body.theme ?? body.name ?? ''));
  const cognitiveObjective = stringParam(String(body.cognitive_objective ?? body.cognitiveObjective ?? ''));
  const overridesSetId = stringParam(String(body.overrides_set_id ?? body.overridesSetId ?? '')) || null;
  const pedagogyTags = Array.isArray(body.pedagogy_tags ?? body.pedagogyTags)
    ? (body.pedagogy_tags ?? body.pedagogyTags) as unknown[]
    : [];
  const questionsData = Array.isArray(body.questions_data ?? body.questions)
    ? (body.questions_data ?? body.questions) as unknown[]
    : [];

  if (subSkillId && !subSkillId.startsWith('EQ_')) {
    throw Object.assign(new Error('sub_skill_id must be a valid EQ_* identifier'), { status: 400 });
  }
  if (ageBand && !VALID_AGE_BANDS.includes(ageBand as (typeof VALID_AGE_BANDS)[number])) {
    throw Object.assign(new Error(`age_band must be one of: ${VALID_AGE_BANDS.join(', ')}`), { status: 400 });
  }
  if (questionsData.length > 0) {
    validateLegacyQuestions(ageBand, questionsData);
  }

  const rawQuestionIds = body.question_ids ?? body.questionIds;
  const providedQuestionIds = Array.isArray(rawQuestionIds)
    ? rawQuestionIds.map((value: unknown) => String(value))
    : [];
  const questionIds = providedQuestionIds.length > 0
    ? providedQuestionIds
    : questionsData.map((question, index) => String((question as JsonRecord).id ?? randomQuestionId(theme, index)));

  const isApproved = creatorType !== 'parent';
  const status = isApproved ? 'active' : 'draft';
  const priority = creatorType === 'teacher' || creatorType === 'admin' ? TEACHER_PRIORITY : PARENT_PRIORITY;
  const setId = buildSetId(moduleId, subSkillId || 'custom', ageBand || 'mixed', setIndex, creatorType);

  return {
    name: theme || stringParam(String(body.name ?? setId)) || setId,
    moduleId,
    questionIds,
    metadata: {
      set_id: setId,
      sub_skill_id: subSkillId || null,
      age_band: ageBand || null,
      difficulty: difficulty || null,
      set_index: setIndex,
      theme: theme || null,
      cognitive_objective: cognitiveObjective || null,
      questions_data: questionsData,
      pedagogy_tags: pedagogyTags,
      overrides_set_id: overridesSetId,
      creator_type: creatorType,
      status,
      is_approved: isApproved,
      priority,
    },
  };
}

async function listSets(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const moduleId = stringParam(url.searchParams.get('module_id'));
  const ageBand = stringParam(url.searchParams.get('age_band'));
  const status = stringParam(url.searchParams.get('status'));
  const pendingApproval = url.searchParams.get('pending_approval') === 'true';

  let query = supabase
    .from('custom_question_sets')
    .select('*')
    .eq('creator_profile_id', profile.id)
    .order('created_at', { ascending: false });

  if (moduleId) query = query.eq('module_id', moduleId);

  const { data, error } = await query;
  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const sets = ((data ?? []) as QuestionSetRow[])
    .map((row) => toSetSummary(row))
    .filter((row) => !ageBand || row.age_band === ageBand)
    .filter((row) => !status || row.status === status)
    .filter((row) => !pendingApproval || !Boolean(row.is_approved));

  return json({ sets });
}

async function listSetsForModule(req: Request): Promise<Response> {
  const { supabase } = await verifyRequest(req);
  const url = new URL(req.url);
  const moduleId = stringParam(url.searchParams.get('module_id'));
  const ageBand = stringParam(url.searchParams.get('age_band'));
  if (!moduleId) throw Object.assign(new Error('module_id is required'), { status: 400 });

  const { data, error } = await supabase
    .from('custom_question_sets')
    .select('*')
    .eq('module_id', moduleId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const customSets = ((data ?? []) as QuestionSetRow[])
    .map((row) => toSetSummary(row))
    .filter((row) => row.status !== 'archived' && Boolean(row.is_approved))
    .filter((row) => !ageBand || row.age_band === ageBand);

  return json({ customSets });
}

async function createSet(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const creatorType = creatorTypeForProfile(profile);
  const body = await readJson(req);
  const normalized = normalizeSetInput(body, creatorType);

  const { data, error } = await supabase
    .from('custom_question_sets')
    .insert({
      creator_profile_id: profile.id,
      name: normalized.name,
      module_id: normalized.moduleId,
      question_ids: normalized.questionIds,
      is_active: true,
      metadata: normalized.metadata,
    })
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to create set'), { status: 400 });
  return json({ set: toSetSummary(data as QuestionSetRow), message: 'Question set created successfully' }, 201);
}

async function updateSet(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const id = stringParam(url.searchParams.get('id'));
  if (!id) throw Object.assign(new Error('Invalid set ID'), { status: 400 });

  const { data: existing, error: fetchError } = await supabase
    .from('custom_question_sets')
    .select('*')
    .eq('id', id)
    .eq('creator_profile_id', profile.id)
    .maybeSingle();

  if (fetchError) throw Object.assign(new Error(fetchError.message), { status: 400 });
  if (!existing) throw Object.assign(new Error('Question set not found or not owned by user'), { status: 404 });

  const creatorType = creatorTypeForProfile(profile);
  const body = await readJson(req);
  const existingSummary = toSetSummary(existing as QuestionSetRow);
  const normalized = normalizeSetInput({
    module_id: (existing as QuestionSetRow).module_id,
    name: (existing as QuestionSetRow).name,
    question_ids: (existing as QuestionSetRow).question_ids,
    ...readMetadata(existing as QuestionSetRow),
    ...existingSummary,
    ...body,
  }, creatorType);
  const mergedMetadata = { ...readMetadata(existing as QuestionSetRow), ...normalized.metadata };

  const updates: JsonRecord = {
    metadata: mergedMetadata,
  };
  if (body.name || body.theme) updates.name = normalized.name;
  if (body.module_id || body.moduleId) updates.module_id = normalized.moduleId;
  if ((body.question_ids || body.questionIds || body.questions_data || body.questions) != null) {
    updates.question_ids = normalized.questionIds;
  }

  const { data, error } = await supabase
    .from('custom_question_sets')
    .update(updates)
    .eq('id', id)
    .eq('creator_profile_id', profile.id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to update set'), { status: 400 });
  return json({ set: toSetSummary(data as QuestionSetRow), message: 'Question set updated successfully' });
}

async function archiveSet(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const id = stringParam(url.searchParams.get('id'));
  if (!id) throw Object.assign(new Error('Invalid set ID'), { status: 400 });

  const { data: existing, error: fetchError } = await supabase
    .from('custom_question_sets')
    .select('*')
    .eq('id', id)
    .eq('creator_profile_id', profile.id)
    .maybeSingle();

  if (fetchError) throw Object.assign(new Error(fetchError.message), { status: 400 });
  if (!existing) throw Object.assign(new Error('Question set not found or not owned by user'), { status: 404 });

  const metadata = readMetadata(existing as QuestionSetRow);
  metadata.status = 'archived';

  const { error } = await supabase
    .from('custom_question_sets')
    .update({ is_active: false, metadata })
    .eq('id', id)
    .eq('creator_profile_id', profile.id);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json({ success: true, message: 'Question set archived' });
}

async function approveSet(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isTeacherProfile(profile) && !isAdminProfile(profile)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }

  const url = new URL(req.url);
  const id = stringParam(url.searchParams.get('id'));
  if (!id) throw Object.assign(new Error('Invalid set ID'), { status: 400 });

  const { data: existing, error: fetchError } = await supabase
    .from('custom_question_sets')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) throw Object.assign(new Error(fetchError.message), { status: 400 });
  if (!existing) throw Object.assign(new Error('Question set not found'), { status: 404 });

  const metadata = readMetadata(existing as QuestionSetRow);
  metadata.is_approved = true;
  metadata.status = 'active';

  const { data, error } = await supabase
    .from('custom_question_sets')
    .update({ is_active: true, metadata })
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to approve set'), { status: 400 });
  return json({ set: toSetSummary(data as QuestionSetRow), message: 'Question set approved' });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'GET' && route === 'list') return await listSets(req);
    if (req.method === 'GET' && route === 'for-module') return await listSetsForModule(req);
    if (req.method === 'POST' && route === 'create') return await createSet(req);
    if (req.method === 'PUT' && route === 'update') return await updateSet(req);
    if (req.method === 'DELETE' && route === 'archive') return await archiveSet(req);
    if (req.method === 'POST' && route === 'approve') return await approveSet(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

