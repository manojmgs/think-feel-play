/**
 * masteryRecordsService
 *
 * SERVER-SIDE ONLY — Vercel Functions / Edge Functions.
 * Uses service_role key via createSupabaseAdminClient().
 * NEVER import this from browser code.
 *
 * Reads ALL session_answers for a child (all contexts: free_play + class
 * + assigned_homework) and upserts mastery_records with accuracy metrics.
 * Also increments child session_count via RPC.
 *
 * Called from api/session-end.ts ONLY.
 *
 * Sprint K2 — Task 1
 */

import { createSupabaseAdminClient } from '../../../../../api/_lib/supabaseAdmin';

// ── Types ─────────────────────────────────────────────────────────────────────

interface SessionAnswerRow {
  id: string;
  child_profile_id: string;
  sub_skill: string;
  bloom_level: string;
  helpfulness_score: number;           // 1-5
  answered_at: string;
  context: 'free_play' | 'class' | 'assigned_homework';
}

interface SubSkillAggregate {
  subSkill: string;
  totalAttempts: number;
  totalScore: number;
  last3Scores: number[];
  lastAnsweredAt: string;
  latestBloomLevel: string;
}

export interface MasteryRecord {
  child_profile_id: string;
  sub_skill: string;
  bloom_level: string;
  total_attempts: number;
  average_score: number;               // 1.0-5.0
  accuracy_last_3: number;             // 1.0-5.0, from last 3 attempts
  mastery_status: 'novice' | 'developing' | 'proficient' | 'struggling';
  next_review_at: string;
  last_answered_at: string;
  updated_at: string;
}

// ── Mastery calculation ────────────────────────────────────────────────────────

function classifyMastery(avgScore: number, totalAttempts: number): MasteryRecord['mastery_status'] {
  if (totalAttempts < 2)      return 'novice';
  if (avgScore >= 4.0)        return 'proficient';
  if (avgScore >= 2.5)        return 'developing';
  return 'struggling';
}

function calcNextReview(status: MasteryRecord['mastery_status']): string {
  const now = new Date();
  switch (status) {
    case 'proficient':  now.setDate(now.getDate() + 14); break;   // 2 weeks
    case 'developing':  now.setDate(now.getDate() + 7);  break;   // 1 week
    case 'novice':      now.setDate(now.getDate() + 3);  break;   // 3 days
    case 'struggling':  now.setDate(now.getDate() + 1);  break;   // 1 day (more practice)
  }
  return now.toISOString();
}

function aggregateBySubSkill(answers: SessionAnswerRow[]): Map<string, SubSkillAggregate> {
  const map = new Map<string, SubSkillAggregate>();

  // Sort chronologically — newest last
  const sorted = [...answers].sort(
    (a, b) => new Date(a.answered_at).getTime() - new Date(b.answered_at).getTime(),
  );

  for (const answer of sorted) {
    const key = answer.sub_skill;
    if (!map.has(key)) {
      map.set(key, {
        subSkill: key,
        totalAttempts: 0,
        totalScore: 0,
        last3Scores: [],
        lastAnsweredAt: answer.answered_at,
        latestBloomLevel: answer.bloom_level,
      });
    }
    const agg = map.get(key)!;
    agg.totalAttempts += 1;
    agg.totalScore += answer.helpfulness_score;
    agg.lastAnsweredAt = answer.answered_at;
    agg.latestBloomLevel = answer.bloom_level;
    agg.last3Scores.push(answer.helpfulness_score);
    if (agg.last3Scores.length > 3) agg.last3Scores.shift();
  }

  return map;
}

function buildMasteryRecord(
  childProfileId: string,
  agg: SubSkillAggregate,
): MasteryRecord {
  const avgScore = agg.totalScore / agg.totalAttempts;
  const last3Avg = agg.last3Scores.length > 0
    ? agg.last3Scores.reduce((a, b) => a + b, 0) / agg.last3Scores.length
    : avgScore;
  const status = classifyMastery(last3Avg, agg.totalAttempts);

  return {
    child_profile_id: childProfileId,
    sub_skill: agg.subSkill,
    bloom_level: agg.latestBloomLevel,
    total_attempts: agg.totalAttempts,
    average_score: Math.round(avgScore * 100) / 100,
    accuracy_last_3: Math.round(last3Avg * 100) / 100,
    mastery_status: status,
    next_review_at: calcNextReview(status),
    last_answered_at: agg.lastAnsweredAt,
    updated_at: new Date().toISOString(),
  };
}

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Read ALL session_answers for the child (all contexts, no filter) and
 * upsert mastery_records. Increment session_count via RPC.
 *
 * @param childProfileId - UUID of the child profile
 * @param sessionId      - Completed session ID (for logging)
 */
export async function updateMasteryAfterSession(
  childProfileId: string,
  sessionId: string,
): Promise<void> {
  const supabase = createSupabaseAdminClient();

  // 1. Read ALL session_answers — no context filter (free_play + class + all)
  const { data: answers, error: fetchError } = await supabase
    .from('session_answers')
    .select('id, child_profile_id, sub_skill, bloom_level, helpfulness_score, answered_at, context')
    .eq('child_profile_id', childProfileId)
    .order('answered_at', { ascending: true });

  if (fetchError) {
    console.error('[masteryRecordsService] Failed to fetch session_answers', {
      childProfileId, sessionId, error: fetchError.message,
    });
    return;
  }

  if (!answers || answers.length === 0) return;

  // 2. Aggregate by sub_skill
  const aggregated = aggregateBySubSkill(answers as SessionAnswerRow[]);

  // 3. Build mastery records
  const records: MasteryRecord[] = Array.from(aggregated.values()).map((agg) =>
    buildMasteryRecord(childProfileId, agg),
  );

  // 4. Upsert mastery_records
  const { error: upsertError } = await supabase
    .from('mastery_records')
    .upsert(records, {
      onConflict: 'child_profile_id,sub_skill',
      ignoreDuplicates: false,
    });

  if (upsertError) {
    console.error('[masteryRecordsService] Upsert failed', {
      childProfileId, sessionId, error: upsertError.message,
    });
    return;
  }

  // 5. Increment session_count via RPC (server-side, atomic)
  const { error: rpcError } = await supabase.rpc('increment_child_session_count', {
    p_child_profile_id: childProfileId,
  });

  if (rpcError) {
    // Non-fatal: mastery was updated, session_count increment failed
    console.warn('[masteryRecordsService] increment_child_session_count RPC failed', {
      childProfileId, error: rpcError.message,
    });
  }
}

