import type { Attempt, ErrorSubType, HoraMastery, SkillMasteryRecord, SkillTag } from '../types/core';

/**
 * SELECTORS — Pure derived queries over store state.
 * All functions are side-effect-free. No React imports.
 */

/** Returns skill tags sorted by mastery accuracy ascending (weakest first). */
export function getWeakestSkillTags(mastery: HoraMastery, topN: number = 3): SkillTag[] {
  return (Object.entries(mastery) as [SkillTag, SkillMasteryRecord][])
    .filter(([, m]) => m.lastNAttempts.length > 0)
    .sort(([, a], [, b]) => a.accuracy - b.accuracy)
    .slice(0, topN)
    .map(([tag]) => tag);
}

/** Returns error subtypes sorted by frequency (most frequent first). */
export function getMostFrequentErrorSubTypes(attempts: Attempt[], topN: number = 3): ErrorSubType[] {
  const counts = new Map<ErrorSubType, number>();
  for (const attempt of attempts) {
    if (attempt.errorSubType) {
      counts.set(attempt.errorSubType, (counts.get(attempt.errorSubType) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort(([, a], [, b]) => b - a)
    .slice(0, topN)
    .map(([subType]) => subType);
}

/** Mastery accuracy per level (0–8). Returns only levels that have attempts. */
export function getMasteryByLevel(attempts: Attempt[]): Record<number, number> {
  const levelStats = new Map<number, { correct: number; total: number }>();
  for (const attempt of attempts) {
    const prev = levelStats.get(attempt.level) ?? { correct: 0, total: 0 };
    levelStats.set(attempt.level, {
      correct: prev.correct + (attempt.correct ? 1 : 0),
      total: prev.total + 1,
    });
  }
  const result: Record<number, number> = {};
  levelStats.forEach((stats, level) => {
    result[level] = stats.total > 0 ? stats.correct / stats.total : 0;
  });
  return result;
}

/** Rolling accuracy over the last `windowSize` attempts. */
export function getAccuracyTrend(attempts: Attempt[], windowSize: number = 10): number[] {
  const window = attempts.slice(-windowSize);
  return window.map((a) => (a.correct ? 1 : 0));
}

/** Rolling response time (ms) trend over the last `windowSize` attempts. */
export function getResponseTimeTrend(attempts: Attempt[], windowSize: number = 10): number[] {
  return attempts.slice(-windowSize).map((a) => a.responseTimeMs);
}

/** Returns true if skill tag is mastered (≥85% over 10 OR 4-in-a-row). */
export function isSkillMastered(mastery: HoraMastery, skillTag: SkillTag): boolean {
  const record = mastery[skillTag];
  if (!record) return false;
  return record.mastered;
}

/** Recent attempts that have a specific error subtype. */
export function getRecentMistakesBySubType(attempts: Attempt[], subType: ErrorSubType, last: number = 20): Attempt[] {
  return attempts.slice(-last).filter((a) => a.errorSubType === subType);
}

/**
 * Returns true if the player should unlock the next level.
 * Threshold: ≥75% accuracy over the last 6 attempts for current level.
 */
export function shouldUnlockNextLevel(attempts: Attempt[], currentLevel: number): boolean {
  const levelAttempts = attempts.filter((a) => a.level === currentLevel).slice(-6);
  if (levelAttempts.length < 4) return false;
  const accuracy = levelAttempts.filter((a) => a.correct).length / levelAttempts.length;
  return accuracy >= 0.75;
}

/**
 * Confidence check trigger.
 * Returns true if the player should see a confidence prompt.
 * Only relevant in practice mode.
 */
export function shouldShowConfidenceCheck(recentAttempts: Attempt[]): boolean {
  const last3 = recentAttempts.slice(-3);
  if (last3.length < 2) return false;
  const hasFastResponse = last3.some((a) => a.responseTimeMs < 2000);
  const lowAccuracy = last3.filter((a) => a.correct).length < 2;
  return hasFastResponse && lowAccuracy;
}

/** Summary for the diagnostics screen after a test session. */
export interface TestDiagnosticSummary {
  strengths: string[];   // descriptions of things done well
  weaknesses: string[];  // descriptions of areas to work on
  errorPatterns: string[]; // specific error subtype descriptions
}

const ERROR_DESCRIPTIONS: Partial<Record<ErrorSubType, string>> = {
  minute_off_by_5: 'Missed minute by a 5-minute jump',
  minute_off_by_1: 'Missed minute by 1–4 marks',
  hour_lagging: 'Hour hand read as one behind',
  hour_ahead: 'Hour hand read as one ahead',
  roman_swap: 'Confused IV↔VI or IX↔XI',
  direction_confusion: '"Menos" direction misread',
  between_numbers_misread: 'Hour hand between numbers misidentified',
  format_confusion: '12h/24h format mix-up',
  leading_zero_omit: 'Missing leading zero in minutes',
  am_pm_swap: 'AM/PM swapped',
};

export function buildTestDiagnosticSummary(attempts: Attempt[]): TestDiagnosticSummary {
  const correct = attempts.filter((a) => a.correct);
  const incorrect = attempts.filter((a) => !a.correct);

  const strengths: string[] = [];
  if (correct.length > 0) {
    const bySkill = new Map<string, number>();
    for (const a of correct) {
      bySkill.set(a.skillTag, (bySkill.get(a.skillTag) ?? 0) + 1);
    }
    const topSkill = [...bySkill.entries()].sort(([, a], [, b]) => b - a)[0];
    if (topSkill) {
      strengths.push(`Great at: ${topSkill[0].replace(/-/g, ' ')} ✅`);
    }
    if (correct.length >= 3) {
      const avgTime = correct.reduce((sum, a) => sum + a.responseTimeMs, 0) / correct.length;
      if (avgTime < 8000) strengths.push('Quick and accurate on correct answers ⚡');
    }
  }

  const weaknesses: string[] = [];
  const topErrors = getMostFrequentErrorSubTypes(incorrect, 2);
  for (const subType of topErrors) {
    const desc = ERROR_DESCRIPTIONS[subType];
    if (desc) weaknesses.push(desc);
  }

  const errorPatterns: string[] = [];
  for (const subType of getMostFrequentErrorSubTypes(attempts, 3)) {
    const count = incorrect.filter((a) => a.errorSubType === subType).length;
    const desc = ERROR_DESCRIPTIONS[subType];
    if (desc && count > 0) {
      errorPatterns.push(`${desc} (${count}×)`);
    }
  }

  return { strengths, weaknesses, errorPatterns };
}

