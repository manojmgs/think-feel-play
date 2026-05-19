/**
 * Session Answer Service (Frontend)
 *
 * Writes every answer to session_answers with correct context + source tagging.
 *
 * Offline-first:
 *   1. localStorage (immediate)
 *   2. SyncQueue → Supabase (online + consent)
 *
 * NEVER blocks UI. NEVER awaits cloud write before returning to the game.
 */

import { enqueue } from '@/services/syncQueue';
import { sessionAnswerStore, type PendingSessionAnswer } from '@/services/stores/sessionAnswerStore';

// ── Types ──────────────────────────────────────────────────────────────────────

export type SessionContext = 'free_play' | 'class' | 'assigned_homework';
export type SessionSource = 'platform' | 'teacher_assigned' | 'teacher_custom';

/** One row in the session_answers Supabase table. */
export interface SessionAnswerRow {
  id: string;
  child_profile_id: string;
  session_id: string;
  question_id: string;
  skill: string;
  sub_skill: string;
  competency_id: string | null;
  bloom_level: string;
  emotional_proximity: 'stranger' | 'friend' | 'family' | 'self';
  perspective: 'actor' | 'observer' | 'recipient' | 'bystander';
  regulation_required: number | null;
  choice_id: string;
  helpfulness_score: number;
  time_spent_ms: number | null;
  reflection_gate_fired: boolean;
  reflection_exit: 'retry' | 'micro' | 'course' | null;
  context: SessionContext;
  source: SessionSource;
  class_id: string | null;
  age_band_at_time: string;
  answered_at: string;
}

export interface WriteAnswerPayload {
  childProfileId: string;
  sessionId: string;
  questionId: string;
  skill: string;
  subSkill: string;
  competencyId: string | null;
  bloomLevel: string;
  emotionalProximity: 'stranger' | 'friend' | 'family' | 'self';
  perspective: 'actor' | 'observer' | 'recipient' | 'bystander';
  regulationRequired: number | null;
  choiceId: string;
  helpfulnessScore: number;     // 1–5
  timeSpentMs: number | null;
  reflectionGateFired: boolean;
  reflectionExit: 'retry' | 'micro' | 'course' | null;
  context: SessionContext;
  source: SessionSource;
  classId: string | null;       // null for free_play
  ageBandAtTime: string;
}

function toPendingSessionAnswer(row: SessionAnswerRow): PendingSessionAnswer {
  return {
    id: row.id,
    sessionId: row.session_id,
    childProfileId: row.child_profile_id,
    questionId: row.question_id,
    choiceId: row.choice_id,
    helpfulnessScore: row.helpfulness_score,
    bloomLevel: row.bloom_level,
    emotionalProximity: row.emotional_proximity,
    context: row.context,
    source: row.source,
    classId: row.class_id,
    ageBandAtTime: row.age_band_at_time,
    answeredAt: row.answered_at,
    synced: false,
    payload: row as unknown as Record<string, unknown>,
  };
}

const LOCAL_ANSWERS_KEY_PREFIX = 'session_answers:';

export async function submitAnswer(payload: WriteAnswerPayload): Promise<SessionAnswerRow | null> {
  if (payload.helpfulnessScore < 1 || payload.helpfulnessScore > 5) {
    console.warn('[sessionAnswerService] helpfulnessScore out of range:', payload.helpfulnessScore);
    return null;
  }

  const row = buildSessionAnswerRow(payload);
  saveToLocalStorage(row);

  void sessionAnswerStore.save(toPendingSessionAnswer(row)).catch((error) => {
    console.warn('[offline] IndexedDB write failed:', error);
  });

  await enqueue({
    id: row.id,
    type: 'SESSION_ANSWER',
    payload: row as unknown as Record<string, unknown>,
    priority: 'critical',
    retryCount: 0,
    maxRetries: 5,
    createdAt: row.answered_at,
  });

  return row;
}

export function writeAnswer(payload: WriteAnswerPayload): void {
  void submitAnswer(payload);
}

export function readLocalAnswers(sessionId: string): SessionAnswerRow[] {
  try {
    const raw = localStorage.getItem(`${LOCAL_ANSWERS_KEY_PREFIX}${sessionId}`);
    return raw ? (JSON.parse(raw) as SessionAnswerRow[]) : [];
  } catch {
    return [];
  }
}

export function clearLocalAnswers(sessionId: string): void {
  localStorage.removeItem(`${LOCAL_ANSWERS_KEY_PREFIX}${sessionId}`);
}

function buildSessionAnswerRow(payload: WriteAnswerPayload): SessionAnswerRow {
  return {
    id: createOperationId(),
    child_profile_id: payload.childProfileId,
    session_id: payload.sessionId,
    question_id: payload.questionId,
    skill: payload.skill,
    sub_skill: payload.subSkill,
    competency_id: payload.competencyId,
    bloom_level: payload.bloomLevel,
    emotional_proximity: payload.emotionalProximity,
    perspective: payload.perspective,
    regulation_required: payload.regulationRequired,
    choice_id: payload.choiceId,
    helpfulness_score: payload.helpfulnessScore,
    time_spent_ms: payload.timeSpentMs,
    reflection_gate_fired: payload.reflectionGateFired,
    reflection_exit: payload.reflectionExit,
    context: payload.context,
    source: payload.source,
    class_id: payload.classId,
    age_band_at_time: payload.ageBandAtTime,
    answered_at: new Date().toISOString(),
  };
}

function createOperationId(): string {
  return `sa_${Math.random().toString(36).slice(2, 10)}`;
}

function saveToLocalStorage(row: SessionAnswerRow): void {
  try {
    const key = `${LOCAL_ANSWERS_KEY_PREFIX}${row.session_id}`;
    const existing = JSON.parse(localStorage.getItem(key) ?? '[]') as SessionAnswerRow[];
    existing.push(row);
    localStorage.setItem(key, JSON.stringify(existing));
    localStorage.setItem(`pending_answer_${row.id}`, JSON.stringify(row));
  } catch (err) {
    console.warn('[sessionAnswerService] localStorage write failed:', err);
  }
}

