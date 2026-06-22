import type { Attempt, HoraMastery, SkillMasteryRecord, SkillTag } from '../types/core';

/**
 * ADAPTIVE PRIORITY SCORING (PRD FR-13)
 *
 * priority = (1 - accuracy) * A
 *          + recencyMistakes * B
 *          + timeDecay * C
 *          + subtypeWeight * D
 *          + fatigueAdjust
 *
 * A = 0.35  (accuracy — lower accuracy = higher priority)
 * B = 0.25  (recent mistakes — more recent = higher priority)
 * C = 0.15  (time decay — longer since practice = higher priority)
 * D = 0.15  (persistent error subtype weight)
 * fatigueAdjust = -0.10 when fatigue detected
 *
 * Spaced repetition intervals for mastered skills: 1d, 3d, 7d, 14d, 30d
 */

export interface PriorityScore {
  skillTag: SkillTag;
  score: number;   // 0–1, higher = more urgent
  reason: string;
}

// Spaced repetition spacing in ms (1d, 3d, 7d, 14d, 30d)
const SPACING_INTERVALS_MS = [
  1 * 86_400_000,
  3 * 86_400_000,
  7 * 86_400_000,
  14 * 86_400_000,
  30 * 86_400_000,
];

function getSpacingInterval(consecutiveCorrect: number): number {
  const index = Math.min(consecutiveCorrect - 1, SPACING_INTERVALS_MS.length - 1);
  return SPACING_INTERVALS_MS[Math.max(0, index)];
}

function recencyScore(recentAttempts: Attempt[], skillTag: SkillTag): number {
  const now = Date.now();
  const relevant = recentAttempts
    .filter((a) => a.skillTag === skillTag && !a.correct)
    .slice(-5);
  if (relevant.length === 0) return 0;
  // Weight most recent more — older than 24h gets 0.1, fresh (< 30min) gets 1.0
  const freshest = relevant[relevant.length - 1];
  const ageMs = now - freshest.timestamp;
  const hoursAgo = ageMs / 3_600_000;
  return Math.max(0, 1 - hoursAgo / 24);
}

function timeDecayScore(record: SkillMasteryRecord): number {
  if (!record.lastPracticed) return 0.5; // never practiced = medium priority
  const daysSince = (Date.now() - record.lastPracticed) / 86_400_000;
  // Sigmoid: decays slowly at first, accelerates after 7 days
  return Math.min(1, daysSince / 14);
}

function subtypeWeight(recentAttempts: Attempt[], skillTag: SkillTag): number {
  // Penalise if same error subtype appears 3+ times in recent history for this skill
  const relevant = recentAttempts.filter((a) => a.skillTag === skillTag && a.errorSubType);
  const counts = new Map<string, number>();
  for (const a of relevant) {
    if (a.errorSubType) counts.set(a.errorSubType, (counts.get(a.errorSubType) ?? 0) + 1);
  }
  const max = Math.max(0, ...counts.values());
  return max >= 3 ? 1.0 : max >= 2 ? 0.5 : 0;
}

export function computePriority(
  skillTag: SkillTag,
  mastery: HoraMastery,
  recentAttempts: Attempt[],
  fatigueDetected: boolean,
): PriorityScore {
  const record = mastery[skillTag];

  // Never practiced → medium-high priority
  if (!record || record.lastNAttempts.length === 0) {
    return { skillTag, score: 0.65, reason: 'Not yet practiced' };
  }

  // Mastered and within spaced repetition window → lowest priority
  if (record.mastered) {
    const interval = getSpacingInterval(record.consecutiveCorrect);
    const due = record.lastPracticed + interval;
    if (Date.now() < due) {
      return { skillTag, score: 0.05, reason: 'Mastered — not due for review yet' };
    }
    return { skillTag, score: 0.20, reason: 'Mastered — spaced repetition review due' };
  }

  const A = 0.35;
  const B = 0.25;
  const C = 0.15;
  const D = 0.15;

  const accuracyComponent = (1 - record.accuracy) * A;
  const recencyComponent = recencyScore(recentAttempts, skillTag) * B;
  const decayComponent = timeDecayScore(record) * C;
  const subtypeComponent = subtypeWeight(recentAttempts, skillTag) * D;
  const fatigueAdjust = fatigueDetected ? -0.10 : 0;

  const score = Math.max(0, Math.min(1, accuracyComponent + recencyComponent + decayComponent + subtypeComponent + fatigueAdjust));

  const reasons: string[] = [];
  if (record.accuracy < 0.5) reasons.push(`Low accuracy (${Math.round(record.accuracy * 100)}%)`);
  if (subtypeComponent > 0) reasons.push('Persistent error pattern');
  if (recencyComponent > 0.15) reasons.push('Recent mistakes');

  return {
    skillTag,
    score,
    reason: reasons.length > 0 ? reasons.join(', ') : `Accuracy ${Math.round(record.accuracy * 100)}%`,
  };
}

/**
 * Returns skill tags sorted by priority (highest first).
 * Use this to decide which skill pool to draw next question from.
 */
export function rankSkillsByPriority(
  mastery: HoraMastery,
  recentAttempts: Attempt[],
  fatigueDetected: boolean,
): PriorityScore[] {
  const allTags = Object.keys(mastery) as SkillTag[];
  return allTags
    .map((tag) => computePriority(tag, mastery, recentAttempts, fatigueDetected))
    .sort((a, b) => b.score - a.score);
}

// ---------------------------------------------------------------------------
// FATIGUE DETECTION (PRD FR-14, Child Psychologist designed)
// ---------------------------------------------------------------------------

export interface FatigueAssessment {
  detected: boolean;
  level: 'none' | 'mild' | 'moderate' | 'high';
  signals: string[];
  recommendedAction: FatigueAction;
}

export type FatigueAction =
  | { type: 'NONE' }
  | { type: 'SWITCH_TO_MCQ' }
  | { type: 'QUICK_WIN' }
  | { type: 'LOWER_DIFFICULTY' }
  | { type: 'SUGGEST_BREAK'; message: { en: string; hi: string } };

const BREAK_MESSAGES = {
  en: "You've been working so hard! Your brain is like a muscle — it gets stronger with rest! 🧠💪 Want a 2-minute brain break?",
  hi: 'तुमने इतनी मेहनत की! तुम्हारा दिमाग एक मांसपेशी की तरह है — आराम से और मज़बूत होता है! 🧠💪 क्या 2 मिनट का ब्रेन ब्रेक लेना चाहते हो?',
};

/**
 * AGE_COGNITIVE_PROFILES attention spans:
 *   Ages 8-10  → 15-25 min → suggest break at ~20 min
 *   Ages 11-13 → 20-30 min → suggest at ~25 min
 *   Ages 14-17 → 30-45 min → suggest at ~35 min
 */
export function getAttentionLimitMs(age: number): number {
  if (age <= 10) return 20 * 60_000;
  if (age <= 13) return 25 * 60_000;
  return 35 * 60_000;
}

export function detectFatigue(
  recentAttempts: Attempt[],
  sessionStartMs: number,
  playerAge: number,
): FatigueAssessment {
  const signals: string[] = [];
  const last5 = recentAttempts.slice(-5);

  if (last5.length < 3) {
    return { detected: false, level: 'none', signals: [], recommendedAction: { type: 'NONE' } };
  }

  // Signal 1: response time increasing over last 5 items (>20% slower)
  const times = last5.map((a) => a.responseTimeMs);
  const avgFirst2 = (times[0] + times[1]) / 2;
  const avgLast2 = (times[times.length - 1] + times[times.length - 2]) / 2;
  if (avgFirst2 > 0 && avgLast2 / avgFirst2 > 1.2) {
    signals.push('Response time increasing');
  }

  // Signal 2: accuracy dropping over last 5 (<50%)
  const accuracy5 = last5.filter((a) => a.correct).length / last5.length;
  if (accuracy5 < 0.5) {
    signals.push('Accuracy below 50% in last 5 items');
  }

  // Signal 3: same error subtype repeated 3+ times
  const last3 = recentAttempts.slice(-3);
  const subtypes = last3.map((a) => a.errorSubType).filter(Boolean);
  const allSameSubtype = subtypes.length === 3 && subtypes.every((s) => s === subtypes[0]);
  if (allSameSubtype) {
    signals.push(`Repeated error: ${subtypes[0]}`);
  }

  // Signal 4: very fast random-looking answers (< 1.5s, low accuracy)
  const veryFast = last5.filter((a) => a.responseTimeMs < 1500 && !a.correct);
  if (veryFast.length >= 2) {
    signals.push('Fast guessing pattern detected');
  }

  // Signal 5: session duration
  const sessionMs = Date.now() - sessionStartMs;
  const limitMs = getAttentionLimitMs(playerAge);
  const overTime = sessionMs > limitMs;
  if (overTime) {
    signals.push(`Session exceeds ${Math.round(limitMs / 60_000)}-minute recommended limit`);
  }

  const signalCount = signals.length;

  if (signalCount === 0) {
    return { detected: false, level: 'none', signals: [], recommendedAction: { type: 'NONE' } };
  }

  if (overTime || signalCount >= 3) {
    return {
      detected: true,
      level: 'high',
      signals,
      recommendedAction: { type: 'SUGGEST_BREAK', message: BREAK_MESSAGES },
    };
  }

  if (signalCount >= 2) {
    return {
      detected: true,
      level: 'moderate',
      signals,
      recommendedAction: allSameSubtype ? { type: 'LOWER_DIFFICULTY' } : { type: 'QUICK_WIN' },
    };
  }

  return {
    detected: true,
    level: 'mild',
    signals,
    recommendedAction: { type: 'SWITCH_TO_MCQ' },
  };
}

