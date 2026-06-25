// @ts-nocheck
// @ts-ignore - Deno runtime import
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from '../_shared/supabaseAdmin.ts';

const ZPD_ABOVE_THRESHOLD = 0.85;
const ZPD_BELOW_THRESHOLD = 0.55;
const SPACED_REP_INTERVALS_DAYS = [1, 3, 7, 14, 30];
const AGE_BAND_ORDER = ['3-5', '6-7', '8-10', '11-13', '14-18'] as const;
const BLOOM_ORDER = ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'] as const;
const AGE_BAND_MAX_BLOOM: Record<(typeof AGE_BAND_ORDER)[number], (typeof BLOOM_ORDER)[number]> = {
  '3-5': 'UNDERSTAND',
  '6-7': 'APPLY',
  '8-10': 'ANALYZE',
  '11-13': 'EVALUATE',
  '14-18': 'CREATE',
};

type SessionAnswerRow = {
  sub_skill: string;
  bloom_level: string;
  helpfulness_score: number;
  answered_at: string;
  skill?: string | null;
  competency_id?: string | null;
};

type ChildProfileRow = {
  id: string;
  owner_profile_id: string;
  age_band: string;
  current_bloom_level: string;
};

function json(body: unknown, init?: ResponseInit): Response {
  return Response.json(body, init);
}

function groupBySubSkillAndBloom(answers: SessionAnswerRow[]): Record<string, SessionAnswerRow[]> {
  return answers.reduce<Record<string, SessionAnswerRow[]>>((acc, answer) => {
    const key = `${answer.sub_skill}::${answer.bloom_level}`;
    acc[key] = acc[key] ?? [];
    acc[key].push(answer);
    return acc;
  }, {});
}

function resolveMasteryState(accuracyLast3: number | null, totalCount: number): 'learning' | 'proficient' | 'mastered' | 'struggling' {
  if (accuracyLast3 === null) return 'learning';
  if (accuracyLast3 >= ZPD_ABOVE_THRESHOLD && totalCount >= 5) return 'mastered';
  if (accuracyLast3 >= ZPD_ABOVE_THRESHOLD) return 'proficient';
  if (accuracyLast3 <= ZPD_BELOW_THRESHOLD) return 'struggling';
  return 'learning';
}

function calcNextReview(state: ReturnType<typeof resolveMasteryState>, lastSeenAt: string): string {
  const intervalDays =
    state === 'mastered' ? SPACED_REP_INTERVALS_DAYS[4]
      : state === 'proficient' ? SPACED_REP_INTERVALS_DAYS[3]
      : state === 'learning' ? SPACED_REP_INTERVALS_DAYS[1]
      : SPACED_REP_INTERVALS_DAYS[0];

  const base = new Date(lastSeenAt);
  base.setDate(base.getDate() + intervalDays);
  return base.toISOString();
}

async function upsertMasteryRecord(supabase: any, childProfileId: string, subSkill: string, bloomLevel: string, answers: SessionAnswerRow[]): Promise<void> {
  const sorted = [...answers].sort((a, b) => new Date(b.answered_at).getTime() - new Date(a.answered_at).getTime());
  const last3 = sorted.slice(0, 3);
  const accuracyLast3 = last3.length > 0
    ? last3.reduce((sum, answer) => sum + (answer.helpfulness_score / 5), 0) / last3.length
    : null;

  const masteryState = resolveMasteryState(accuracyLast3, answers.length);
  const nextReviewAt = calcNextReview(masteryState, sorted[0]?.answered_at ?? new Date().toISOString());
  const { error } = await supabase.from('mastery_records').upsert({
    child_profile_id: childProfileId,
    skill: answers[0]?.skill ?? subSkill.split('_')[0],
    sub_skill: subSkill,
    competency_id: answers[0]?.competency_id ?? null,
    bloom_level: bloomLevel,
    mastery_state: masteryState,
    accuracy_last_3: accuracyLast3,
    session_count: answers.length,
    last_seen_at: sorted[0]?.answered_at ?? null,
    next_review_at: nextReviewAt,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'child_profile_id,sub_skill,competency_id,bloom_level' });

  if (error) throw error;
}

async function evaluateAgeBandAfterSession(supabase: any, childProfile: ChildProfileRow, sessionId: string, allAnswers: SessionAnswerRow[]): Promise<void> {
  const groupedBySubSkill = allAnswers.reduce<Record<string, SessionAnswerRow[]>>((acc, answer) => {
    if (!acc[answer.sub_skill]) acc[answer.sub_skill] = [];
    acc[answer.sub_skill].push(answer);
    return acc;
  }, {});

  const currentBandIndex = AGE_BAND_ORDER.indexOf(childProfile.age_band as (typeof AGE_BAND_ORDER)[number]);
  if (currentBandIndex < 0) return;

  for (const [subSkill, subAnswers] of Object.entries(groupedBySubSkill)) {
    const sorted = [...subAnswers].sort((a, b) => new Date(b.answered_at).getTime() - new Date(a.answered_at).getTime());
    const topThree = sorted.slice(0, 3);
    const topFive = sorted.slice(0, 5);

    const shouldPromote = currentBandIndex < AGE_BAND_ORDER.length - 1 && topThree.length === 3 && topThree.every((answer) => answer.helpfulness_score >= 4);
    const shouldDemote = currentBandIndex > 0 && topFive.length === 5 && topFive.every((answer) => answer.helpfulness_score <= 2);

    if (!shouldPromote && !shouldDemote) continue;

    const direction = shouldPromote ? 'up' : 'down';
    const nextBand = AGE_BAND_ORDER[shouldPromote ? currentBandIndex + 1 : currentBandIndex - 1];
    if (!nextBand) return;

    const maxBloom = AGE_BAND_MAX_BLOOM[nextBand];
    const nextBloom = shouldPromote
      ? maxBloom
      : BLOOM_ORDER[Math.max(0, BLOOM_ORDER.indexOf(maxBloom) - 1)];

    const { error: updateError } = await supabase.from('child_profiles').update({
      age_band: nextBand,
      current_bloom_level: nextBloom,
    }).eq('id', childProfile.id);

    if (updateError) throw updateError;

    const { error: historyError } = await supabase.from('age_band_history').insert({
      child_profile_id: childProfile.id,
      session_id: sessionId,
      from_band: childProfile.age_band,
      to_band: nextBand,
      from_bloom: childProfile.current_bloom_level,
      to_bloom: nextBloom,
      direction,
      reason: shouldPromote
        ? `3 consecutive scores ≥4 on ${subSkill}`
        : `5 consecutive scores ≤2 on ${subSkill}`,
      created_at: new Date().toISOString(),
    });

    if (historyError) throw historyError;

    return;
  }
}

function parsePayload(req: Request): Promise<Record<string, unknown>> {
  return req.json().catch(() => ({}));
}

serve(async (req) => {
  try {
    if (req.method !== 'POST') return json({ error: 'Method Not Allowed' }, { status: 405 });

    const supabase = createSupabaseAdminClient();
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) return json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) return json({ error: 'Unauthorized' }, { status: 401 });

    const body = await parsePayload(req);
    const childProfileId = String(body.childProfileId ?? body.child_profile_id ?? '');
    const sessionId = String(body.sessionId ?? body.session_id ?? new URL(req.url).searchParams.get('sessionId') ?? new URL(req.url).searchParams.get('session_id') ?? '');
    if (!childProfileId || !sessionId) return json({ error: 'childProfileId and sessionId are required' }, { status: 400 });

    const { data: child, error: childError } = await supabase
      .from('child_profiles')
      .select('id, owner_profile_id, age_band, current_bloom_level')
      .eq('id', childProfileId)
      .single();

    if (childError || !child) return json({ error: 'Child profile not found or access denied' }, { status: 404 });

    const { data: ownerProfile, error: ownerError } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('auth_user_id', user.id)
      .single();

    if (ownerError || !ownerProfile || ownerProfile.id !== child.owner_profile_id) {
      return json({ error: 'Child profile not found or access denied' }, { status: 404 });
    }

    const { data: processed, error: processedError } = await supabase
      .from('processed_sessions')
      .select('session_id')
      .eq('session_id', sessionId)
      .maybeSingle();

    if (processedError) return json({ error: processedError.message }, { status: 400 });
    if (processed) return json({ status: 'already_processed' });

    const { data: allAnswers, error: answersError } = await supabase
      .from('session_answers')
      .select('sub_skill,bloom_level,helpfulness_score,answered_at,skill,competency_id')
      .eq('child_profile_id', childProfileId)
      .order('answered_at', { ascending: false })
      .limit(200);

    if (answersError || !allAnswers) return json({ error: answersError?.message ?? 'Failed to load session answers' }, { status: 400 });

    const grouped = groupBySubSkillAndBloom(allAnswers as SessionAnswerRow[]);
    for (const [key, answers] of Object.entries(grouped)) {
      const [subSkill, bloomLevel] = key.split('::');
      await upsertMasteryRecord(supabase, childProfileId, subSkill, bloomLevel, answers);
    }

    await evaluateAgeBandAfterSession(supabase, child as ChildProfileRow, sessionId, allAnswers as SessionAnswerRow[]);

    const { error: processedInsertError } = await supabase
      .from('processed_sessions')
      .insert({ session_id: sessionId, processed_at: new Date().toISOString() });

    if (processedInsertError) return json({ error: processedInsertError.message }, { status: 400 });

    return json({ status: 'ok', masteryUpdated: Object.keys(grouped).length });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return json({ error: message }, { status: 500 });
  }
});

