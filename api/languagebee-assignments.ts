import { verifyRequest, jsonError, requireRole } from './_lib/auth';


type JsonRecord = Record<string, unknown>;

type AssignmentRow = {
  id: string;
  teacher_profile_id: string;
  class_id: string | null;
  word_list: string[];
  due_date: string | null;
  progress: JsonRecord | null;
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

function rowToResponse(row: AssignmentRow) {
  const progress = row.progress ?? {};
  return {
    id: row.id,
    teacherUserId: row.teacher_profile_id,
    teacherProfileId: row.teacher_profile_id,
    classId: row.class_id,
    wordIds: row.word_list,
    assignmentName: typeof progress.assignmentName === 'string' ? progress.assignmentName : null,
    instructions: typeof progress.instructions === 'string' ? progress.instructions : null,
    assignedDate: row.created_at,
    dueDate: row.due_date,
    priority: typeof progress.priority === 'string' ? progress.priority : 'normal',
    isCompleted: Boolean(progress.isCompleted ?? false),
    completedAt: typeof progress.completedAt === 'string' ? progress.completedAt : null,
    completionPercent: Number(progress.completionPercent ?? 0),
    progress,
    createdAt: row.created_at,
    updatedAt: row.created_at,
  };
}

function normalizeWordList(body: JsonRecord): string[] {
  const raw = body.wordList ?? body.wordIds ?? body.word_list ?? body.word_ids ?? [];
  return Array.isArray(raw) ? raw.map((value) => String(value || '').trim()).filter(Boolean) : [];
}

function normalizeProgress(body: JsonRecord): JsonRecord {
  if (body.progress && typeof body.progress === 'object' && !Array.isArray(body.progress)) {
    return { ...(body.progress as JsonRecord) };
  }

  const progress: JsonRecord = {};
  if (body.assignmentName != null) progress.assignmentName = String(body.assignmentName);
  if (body.instructions != null) progress.instructions = String(body.instructions);
  if (body.priority != null) progress.priority = String(body.priority);
  if (body.completionPercent != null) progress.completionPercent = Number(body.completionPercent) || 0;
  if (body.isCompleted != null) progress.isCompleted = Boolean(body.isCompleted);
  if (body.completedAt != null) progress.completedAt = String(body.completedAt);
  return progress;
}

async function listAssignments(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  requireRole(profile, 'teacher');

  const { data, error } = await supabase
    .from('teacher_word_assignments')
    .select('*')
    .eq('teacher_profile_id', profile!.id)
    .order('created_at', { ascending: false });

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json((data ?? []).map((row) => rowToResponse(row as AssignmentRow)));
}

async function createAssignment(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  requireRole(profile, 'teacher');

  const body = (await req.json().catch(() => ({}))) as JsonRecord;
  const wordList = normalizeWordList(body);
  const classId = body.classId != null ? String(body.classId) : null;
  const dueDate = body.dueDate != null ? new Date(String(body.dueDate)).toISOString() : null;
  const progress = normalizeProgress(body);

  const { data, error } = await supabase
    .from('teacher_word_assignments')
    .insert({
      teacher_profile_id: profile!.id,
      class_id: classId,
      word_list: wordList,
      due_date: dueDate,
      progress,
    })
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to create assignment'), { status: 400 });
  return json({ id: String((data as JsonRecord).id) }, 201);
}

async function updateAssignmentProgress(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  requireRole(profile, 'teacher');

  const url = new URL(req.url);
  const id = stringParam(url.searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const body = (await req.json().catch(() => ({}))) as JsonRecord;
  const { data: existing, error: fetchError } = await supabase
    .from('teacher_word_assignments')
    .select('*')
    .eq('id', id)
    .eq('teacher_profile_id', profile!.id)
    .maybeSingle();

  if (fetchError) throw Object.assign(new Error(fetchError.message), { status: 400 });
  if (!existing) throw Object.assign(new Error('Assignment not found'), { status: 404 });

  const mergedProgress = {
    ...((existing as AssignmentRow).progress ?? {}),
    ...normalizeProgress(body),
  };

  const { data, error } = await supabase
    .from('teacher_word_assignments')
    .update({
      progress: mergedProgress,
      due_date: body.dueDate != null ? new Date(String(body.dueDate)).toISOString() : (existing as AssignmentRow).due_date,
      word_list: normalizeWordList(body).length > 0 ? normalizeWordList(body) : (existing as AssignmentRow).word_list,
      class_id: body.classId != null ? String(body.classId) : (existing as AssignmentRow).class_id,
    })
    .eq('id', id)
    .eq('teacher_profile_id', profile!.id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to update assignment'), { status: 400 });
  return json({ ok: true, assignment: rowToResponse(data as AssignmentRow) });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'GET' && route === 'list-teacher-assignments') return await listAssignments(req);
    if (req.method === 'POST' && route === 'create-teacher-assignment') return await createAssignment(req);
    if (req.method === 'PATCH' && route === 'update-assignment-progress') return await updateAssignmentProgress(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

