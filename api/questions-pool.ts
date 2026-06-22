import { jsonError, verifyRequest } from './_lib/auth';
import {
  DB_QUESTION_STATUS,
  JsonRecord,
  asNumber,
  ensureChildOwnership,
  gapForAgeBand,
  json,
  mapQuestionRow,
  questionMetadata,
  routeOf,
  stringParam,
} from './_lib/questions';

type HistoryRow = {
  id: string;
  child_profile_id: string;
  question_id: string;
  played_at: string;
};

type CandidateQuestion = {
  row: JsonRecord;
  score: number;
};

function matchesQuestionFilters(row: JsonRecord, filters: { gameType: string; difficulty: string; ageGroup: string; mainSkill: string }): boolean {
  const meta = questionMetadata((row.question_data as JsonRecord | null) ?? {});

  if (filters.gameType && meta.gameType !== filters.gameType) return false;
  if (filters.difficulty && meta.difficulty !== filters.difficulty) return false;
  if (filters.ageGroup && meta.ageGroup !== filters.ageGroup) return false;
  if (filters.mainSkill && meta.skillFocus !== filters.mainSkill) return false;
  return true;
}

function scoreQuestions(params: {
  questions: JsonRecord[];
  recentIds: Set<string>;
  history: HistoryRow[];
  assignedIds: Set<string>;
  settings: JsonRecord;
  limit: number;
}): JsonRecord[] {
  const teacherAssignmentWeight = asNumber(params.settings.teacherAssignmentWeight, 1);
  const neverSeenWeight = asNumber(params.settings.neverSeenWeight, 0.8);
  const leastRecentWeight = asNumber(params.settings.leastRecentWeight, 0.5);

  const lastSeenById = new Map<string, number>();
  for (const attempt of params.history) {
    if (!lastSeenById.has(attempt.question_id)) {
      lastSeenById.set(attempt.question_id, new Date(attempt.played_at).getTime());
    }
  }

  const seenIds = new Set(lastSeenById.keys());

  const candidates: CandidateQuestion[] = params.questions
    .filter((row) => !params.recentIds.has(String(row.id)))
    .map((row) => {
      const id = String(row.id);
      if (params.assignedIds.has(id)) {
        return { row, score: 100 * teacherAssignmentWeight };
      }

      if (!seenIds.has(id)) {
        return { row, score: 80 * neverSeenWeight };
      }

      const lastSeen = lastSeenById.get(id) ?? 0;
      const daysSince = Math.max(0, (Date.now() - lastSeen) / 86_400_000);
      return { row, score: Math.min(70, 50 + daysSince * 2) * leastRecentWeight };
    })
    .sort((left, right) => right.score - left.score);

  return candidates.slice(0, params.limit).map((candidate) => mapQuestionRow(candidate.row as never));
}

async function fetchApprovedQuestions(supabase: any): Promise<JsonRecord[]> {
  const { data, error } = await supabase
    .from('custom_questions')
    .select('*')
    .eq('status', DB_QUESTION_STATUS.APPROVED)
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return (data ?? []) as JsonRecord[];
}

async function fetchHistory(supabase: any, childProfileId: string, limit: number): Promise<HistoryRow[]> {
  const { data, error } = await supabase
    .from('question_history')
    .select('*')
    .eq('child_profile_id', childProfileId)
    .order('played_at', { ascending: false })
    .limit(limit);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return (data ?? []) as HistoryRow[];
}

async function fetchPrioritySettings(supabase: any, childProfileId: string): Promise<JsonRecord> {
  const { data, error } = await supabase
    .from('question_priority_settings')
    .select('settings')
    .eq('child_profile_id', childProfileId)
    .maybeSingle();

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  const settings = (data as { settings?: JsonRecord } | null)?.settings;
  return settings && typeof settings === 'object' ? settings : {};
}

async function fetchAssignedQuestionIds(supabase: any, childProfileId: string, ageBand: string | null): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('assignments')
    .select('id, target_type, target_profiles, target_age_group, question_ids, status, due_date')
    .in('status', ['active', 'completed']);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const assignedIds = new Set<string>();
  for (const row of (data ?? []) as Array<JsonRecord>) {
    const dueDate = row.due_date ? new Date(String(row.due_date)).getTime() : null;
    if (dueDate && dueDate < Date.now()) continue;

    const targetType = String(row.target_type ?? 'profile');
    const targetProfiles = Array.isArray(row.target_profiles) ? row.target_profiles.map((value) => String(value)) : [];
    const targetAgeGroup = row.target_age_group ? String(row.target_age_group) : null;

    const applies = targetType === 'all'
      || (targetType === 'profile' && targetProfiles.includes(childProfileId))
      || (targetType === 'age_group' && !!targetAgeGroup && targetAgeGroup === ageBand);

    if (!applies) continue;

    const questionIds = Array.isArray(row.question_ids) ? row.question_ids.map((value) => String(value)) : [];
    questionIds.forEach((questionId) => assignedIds.add(questionId));
  }

  return assignedIds;
}

async function listHistory(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  await ensureChildOwnership(supabase, profile.id, childProfileId);

  const limit = asNumber(url.searchParams.get('limit'), 50);
  const history = await fetchHistory(supabase, childProfileId, limit);
  return json({
    profileId: childProfileId,
    recentQuestions: history.map((row) => row.question_id),
    history,
  });
}

async function getPool(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId') ?? url.searchParams.get('profile_id'));
  const gameType = stringParam(url.searchParams.get('game_type'));
  const difficulty = stringParam(url.searchParams.get('difficulty'));
  const ageGroup = stringParam(url.searchParams.get('age_group'));

  if (!childProfileId || !gameType || !difficulty || !ageGroup) {
    throw Object.assign(new Error('profile_id, game_type, difficulty, and age_group are required'), { status: 400 });
  }

  const child = await ensureChildOwnership(supabase, profile.id, childProfileId);
  const gap = gapForAgeBand(child.age_band);
  const history = await fetchHistory(supabase, childProfileId, gap);
  const recentIds = new Set(history.map((row) => row.question_id));
  const approvedQuestions = await fetchApprovedQuestions(supabase);
  const availableQuestions = approvedQuestions
    .filter((row) => matchesQuestionFilters(row, { gameType, difficulty, ageGroup, mainSkill: '' }))
    .filter((row) => !recentIds.has(String(row.id)))
    .map((row) => mapQuestionRow(row as never));

  return json({
    profileId: childProfileId,
    gameType,
    difficulty,
    ageGroup,
    excludedCount: recentIds.size,
    availableCustomQuestions: availableQuestions.length,
    customQuestions: availableQuestions,
  });
}

async function getForProfile(req: Request): Promise<Response> {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const childProfileId = stringParam(url.searchParams.get('profileId'));
  const gameType = stringParam(url.searchParams.get('game_type'));
  const difficulty = stringParam(url.searchParams.get('difficulty'));
  const ageGroup = stringParam(url.searchParams.get('age_group'));
  const mainSkill = stringParam(url.searchParams.get('mainSkill') ?? url.searchParams.get('main_skill'));
  const limit = Math.max(1, Math.min(asNumber(url.searchParams.get('limit'), 10), 50));

  if (!childProfileId) throw Object.assign(new Error('profileId is required'), { status: 400 });

  const child = await ensureChildOwnership(supabase, profile.id, childProfileId);
  const gap = gapForAgeBand(child.age_band);
  const history = await fetchHistory(supabase, childProfileId, 200);
  const recentIds = new Set(history.slice(0, gap).map((row) => row.question_id));
  const settings = await fetchPrioritySettings(supabase, childProfileId);
  const assignedIds = await fetchAssignedQuestionIds(supabase, childProfileId, child.age_band);
  const approvedQuestions = await fetchApprovedQuestions(supabase);
  const filteredQuestions = approvedQuestions.filter((row) => matchesQuestionFilters(row, { gameType, difficulty, ageGroup, mainSkill }));
  const questions = scoreQuestions({
    questions: filteredQuestions,
    recentIds,
    history,
    assignedIds,
    settings,
    limit,
  });

  return json({ questions });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'GET' && route === 'history') return await listHistory(req);
    if (req.method === 'GET' && route === 'pool') return await getPool(req);
    if (req.method === 'GET' && route === 'for-profile') return await getForProfile(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

