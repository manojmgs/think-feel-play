import { jsonError, verifyRequest } from './_lib/auth';
import {
  JsonRecord,
  asNumber,
  ensureChildOwnership,
  isAdminProfile,
  isTeacherProfile,
  json,
  readJson,
  routeOf,
  stringParam,
  toIsoOrNull,
} from './_lib/questions';

type AssignmentRow = {
  id: string;
  teacher_user_id: string;
  title: string;
  description: string | null;
  target_type: 'profile' | 'age_group' | 'all';
  target_profiles: string[] | null;
  target_age_group: string | null;
  game_type: string;
  difficulty: string;
  question_ids: string[] | null;
  min_questions: number;
  assigned_at: string;
  due_date: string | null;
  status: 'draft' | 'active' | 'completed' | 'archived';
};

type SubmissionRow = {
  id: string;
  assignment_id: string;
  profile_id: string;
  session_id: string | null;
  status: 'pending' | 'in_progress' | 'submitted' | 'graded';
  score: number;
  feedback: string | null;
  started_at: string | null;
  submitted_at: string | null;
  graded_at: string | null;
};

function assignmentResponse(row: AssignmentRow, submissions: SubmissionRow[] = []): JsonRecord {
  return {
    id: row.id,
    teacher_user_id: row.teacher_user_id,
    title: row.title,
    description: row.description,
    target_type: row.target_type,
    target_profiles: row.target_profiles ?? [],
    target_age_group: row.target_age_group,
    game_type: row.game_type,
    difficulty: row.difficulty,
    question_ids: row.question_ids ?? [],
    min_questions: row.min_questions,
    assigned_at: row.assigned_at,
    due_date: row.due_date,
    status: row.status,
    submissions,
  } satisfies JsonRecord;
}

function submissionResponse(row: SubmissionRow, assignment?: AssignmentRow): JsonRecord {
  return {
    id: row.id,
    assignment_id: row.assignment_id,
    profile_id: row.profile_id,
    session_id: row.session_id,
    status: row.status,
    score: row.score,
    feedback: row.feedback,
    started_at: row.started_at,
    submitted_at: row.submitted_at,
    graded_at: row.graded_at,
    assignment: assignment ? assignmentResponse(assignment) : null,
  } satisfies JsonRecord;
}

async function getTeacherAssignableProfiles(supabase: any, teacherProfileId: string): Promise<Array<{ id: string; age_band: string | null }>> {
  const { data, error } = await supabase
    .from('class_memberships')
    .select('child_profile_id, child_profiles(age_band), classes!inner(teacher_profile_id)')
    .eq('classes.teacher_profile_id', teacherProfileId)
    .is('removed_at', null);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  return ((data ?? []) as Array<JsonRecord>).map((row) => {
    const childProfiles = row.child_profiles as JsonRecord | JsonRecord[] | null;
    const child = Array.isArray(childProfiles) ? childProfiles[0] : childProfiles;
    return {
      id: String(row.child_profile_id),
      age_band: child?.age_band ? String(child.age_band) : null,
    };
  });
}

async function ensureTeacherOwnsAssignment(supabase: any, assignmentId: string, teacherProfileId: string, allowAdmin: boolean): Promise<AssignmentRow> {
  const { data, error } = await supabase
    .from('assignments')
    .select('*')
    .eq('id', assignmentId)
    .maybeSingle();

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  if (!data) throw Object.assign(new Error('Assignment not found'), { status: 404 });

  const row = data as AssignmentRow;
  if (!allowAdmin && row.teacher_user_id !== teacherProfileId) {
    throw Object.assign(new Error('Assignment not found'), { status: 404 });
  }

  return row;
}

async function listAssignments(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  if (isTeacherProfile(profile) || isAdminProfile(profile)) {
    let query = supabase
      .from('assignments')
      .select('*')
      .order('assigned_at', { ascending: false });

    if (!isAdminProfile(profile)) {
      query = query.eq('teacher_user_id', profile.id);
    }

    const { data, error } = await query;
    if (error) throw Object.assign(new Error(error.message), { status: 400 });

    const assignments = (data ?? []) as AssignmentRow[];
    const assignmentIds = assignments.map((row) => row.id);
    const submissionsByAssignment = new Map<string, SubmissionRow[]>();

    if (assignmentIds.length > 0) {
      const { data: submissions, error: submissionsError } = await supabase
        .from('assignment_submissions')
        .select('*')
        .in('assignment_id', assignmentIds);
      if (submissionsError) throw Object.assign(new Error(submissionsError.message), { status: 400 });

      for (const submission of (submissions ?? []) as SubmissionRow[]) {
        const bucket = submissionsByAssignment.get(submission.assignment_id) ?? [];
        bucket.push(submission);
        submissionsByAssignment.set(submission.assignment_id, bucket);
      }
    }

    return json(assignments.map((row) => assignmentResponse(row, submissionsByAssignment.get(row.id) ?? [])));
  }

  const { data: childProfiles, error: childError } = await supabase
    .from('child_profiles')
    .select('id')
    .eq('owner_profile_id', profile.id)
    .is('deleted_at', null);

  if (childError) throw Object.assign(new Error(childError.message), { status: 400 });
  const childIds = (childProfiles ?? []).map((row: JsonRecord) => String(row.id));
  if (childIds.length === 0) return json([]);

  const { data: submissions, error: submissionError } = await supabase
    .from('assignment_submissions')
    .select('*')
    .in('profile_id', childIds)
    .order('submitted_at', { ascending: false, nullsFirst: false });

  if (submissionError) throw Object.assign(new Error(submissionError.message), { status: 400 });
  const submissionRows = (submissions ?? []) as SubmissionRow[];
  const assignmentIds = Array.from(new Set(submissionRows.map((row) => row.assignment_id)));

  const assignmentsById = new Map<string, AssignmentRow>();
  if (assignmentIds.length > 0) {
    const { data: assignments, error: assignmentError } = await supabase
      .from('assignments')
      .select('*')
      .in('id', assignmentIds);
    if (assignmentError) throw Object.assign(new Error(assignmentError.message), { status: 400 });
    for (const assignment of (assignments ?? []) as AssignmentRow[]) {
      assignmentsById.set(assignment.id, assignment);
    }
  }

  return json(submissionRows.map((row) => submissionResponse(row, assignmentsById.get(row.assignment_id))));
}

async function createAssignment(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isTeacherProfile(profile) && !isAdminProfile(profile)) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const body = await readJson(req);
  const title = stringParam(String(body.title ?? ''));
  const gameType = stringParam(String(body.game_type ?? body.gameType ?? ''));
  const difficulty = stringParam(String(body.difficulty ?? ''));
  if (!title || !gameType || !difficulty) {
    throw Object.assign(new Error('title, gameType, and difficulty are required'), { status: 400 });
  }

  const targetType = stringParam(String(body.target_type ?? body.targetType ?? 'profile')) as AssignmentRow['target_type'];
  const rawTargetProfiles = body.target_profiles ?? body.targetProfiles;
  const targetProfilesInput = Array.isArray(rawTargetProfiles)
    ? rawTargetProfiles.map((value: unknown) => String(value))
    : [];
  const rawQuestionIds = body.question_ids ?? body.questionIds;
  const questionIds = Array.isArray(rawQuestionIds)
    ? rawQuestionIds.map((value: unknown) => String(value))
    : [];
  const dueDate = toIsoOrNull(body.due_date ?? body.dueDate);
  const targetAgeGroup = stringParam(String(body.target_age_group ?? body.targetAgeGroup ?? '')) || null;
  const minQuestions = Math.max(1, asNumber(body.min_questions ?? body.minQuestions, 5));

  const assignmentPayload = {
    teacher_user_id: profile.id,
    title,
    description: body.description ? String(body.description) : null,
    target_type: targetType,
    target_profiles: targetProfilesInput,
    target_age_group: targetAgeGroup,
    game_type: gameType,
    difficulty,
    question_ids: questionIds,
    min_questions: minQuestions,
    due_date: dueDate,
    status: String(body.status ?? 'active'),
  };

  const { data, error } = await supabase
    .from('assignments')
    .insert(assignmentPayload)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to create assignment'), { status: 400 });

  const teacherProfiles = await getTeacherAssignableProfiles(supabase, profile.id);
  const targetProfiles = targetType === 'all'
    ? teacherProfiles.map((row) => row.id)
    : targetType === 'age_group'
      ? teacherProfiles.filter((row) => row.age_band === targetAgeGroup).map((row) => row.id)
      : targetProfilesInput.filter((id) => teacherProfiles.some((row) => row.id === id));

  if (targetProfiles.length > 0) {
    const submissions = targetProfiles.map((profileId) => ({ assignment_id: String((data as JsonRecord).id), profile_id: profileId }));
    const { error: submissionsError } = await supabase
      .from('assignment_submissions')
      .upsert(submissions, { onConflict: 'assignment_id,profile_id' });

    if (submissionsError) throw Object.assign(new Error(submissionsError.message), { status: 400 });
  }

  return json(assignmentResponse(data as AssignmentRow), 201);
}

async function updateAssignment(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isTeacherProfile(profile) && !isAdminProfile(profile)) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  await ensureTeacherOwnsAssignment(supabase, id, profile.id, isAdminProfile(profile));
  const body = await readJson(req);

  const updates: JsonRecord = {};
  if (body.title != null) updates.title = String(body.title);
  if (body.description !== undefined) updates.description = body.description == null ? null : String(body.description);
  if (body.due_date != null || body.dueDate != null) updates.due_date = toIsoOrNull(body.due_date ?? body.dueDate);
  if (body.status != null) updates.status = String(body.status);

  const { data, error } = await supabase
    .from('assignments')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to update assignment'), { status: 400 });
  return json(assignmentResponse(data as AssignmentRow));
}

async function submitAssignment(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const body = await readJson(req);
  const childProfileId = stringParam(String(body.profile_id ?? body.profileId ?? ''));
  if (!childProfileId) throw Object.assign(new Error('profileId is required'), { status: 400 });

  if (!isTeacherProfile(profile) && !isAdminProfile(profile)) {
    await ensureChildOwnership(supabase, profile.id, childProfileId);
  }

  const { data: existing, error: fetchError } = await supabase
    .from('assignment_submissions')
    .select('*')
    .eq('assignment_id', id)
    .eq('profile_id', childProfileId)
    .maybeSingle();

  if (fetchError) throw Object.assign(new Error(fetchError.message), { status: 400 });
  if (!existing) throw Object.assign(new Error('Assignment submission not found'), { status: 404 });

  const startedAt = (existing as SubmissionRow).started_at ?? new Date().toISOString();
  const { data, error } = await supabase
    .from('assignment_submissions')
    .update({
      session_id: body.session_id != null ? String(body.session_id) : (existing as SubmissionRow).session_id,
      score: asNumber(body.score, (existing as SubmissionRow).score ?? 0),
      status: 'submitted',
      started_at: startedAt,
      submitted_at: new Date().toISOString(),
    })
    .eq('id', String((existing as JsonRecord).id))
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to submit assignment'), { status: 400 });
  return json(submissionResponse(data as SubmissionRow));
}

async function gradeSubmission(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isTeacherProfile(profile) && !isAdminProfile(profile)) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  await ensureTeacherOwnsAssignment(supabase, id, profile.id, isAdminProfile(profile));
  const body = await readJson(req);
  const childProfileId = stringParam(String(body.profile_id ?? body.profileId ?? ''));
  if (!childProfileId) throw Object.assign(new Error('profileId and score are required'), { status: 400 });

  const { data: existing, error: fetchError } = await supabase
    .from('assignment_submissions')
    .select('*')
    .eq('assignment_id', id)
    .eq('profile_id', childProfileId)
    .maybeSingle();

  if (fetchError) throw Object.assign(new Error(fetchError.message), { status: 400 });
  if (!existing) throw Object.assign(new Error('Assignment submission not found'), { status: 404 });

  const { data, error } = await supabase
    .from('assignment_submissions')
    .update({
      score: asNumber(body.score, 0),
      feedback: body.feedback != null ? String(body.feedback) : null,
      status: 'graded',
      graded_at: new Date().toISOString(),
    })
    .eq('id', String((existing as JsonRecord).id))
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to grade submission'), { status: 400 });
  return json(submissionResponse(data as SubmissionRow));
}

async function archiveAssignment(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (!isTeacherProfile(profile) && !isAdminProfile(profile)) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const id = stringParam(new URL(req.url).searchParams.get('id'));
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  await ensureTeacherOwnsAssignment(supabase, id, profile.id, isAdminProfile(profile));
  const { error } = await supabase
    .from('assignments')
    .update({ status: 'archived' })
    .eq('id', id);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json({ success: true, message: 'Assignment archived' });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'GET' && route === 'list') return await listAssignments(req);
    if (req.method === 'POST' && route === 'create') return await createAssignment(req);
    if (req.method === 'PUT' && route === 'update') return await updateAssignment(req);
    if (req.method === 'POST' && route === 'submit') return await submitAssignment(req);
    if (req.method === 'POST' && route === 'grade') return await gradeSubmission(req);
    if (req.method === 'DELETE' && route === 'archive') return await archiveAssignment(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

