import type { Attempt, HoraMastery, SkillMasteryRecord, SkillTag } from '../types/core';

function createEmptyRecord(): SkillMasteryRecord {
  return {
    accuracy: 0,
    lastNAttempts: [],
    consecutiveCorrect: 0,
    lastPracticed: Date.now(),
    mastered: false,
  };
}

export function updateMastery(mastery: HoraMastery, attempt: Attempt): HoraMastery {
  const current = mastery[attempt.skillTag] ?? createEmptyRecord();
  const lastNAttempts = [...current.lastNAttempts, attempt.correct].slice(-10);
  const consecutiveCorrect = attempt.correct ? current.consecutiveCorrect + 1 : 0;
  const accuracy = lastNAttempts.length === 0
    ? 0
    : lastNAttempts.filter(Boolean).length / lastNAttempts.length;
  const mastered = accuracy >= 0.85 || consecutiveCorrect >= 4;

  return {
    ...mastery,
    [attempt.skillTag]: {
      accuracy,
      lastNAttempts,
      consecutiveCorrect,
      lastPracticed: attempt.timestamp,
      mastered,
    },
  };
}

export function getSkillAccuracy(mastery: HoraMastery, skillTag: SkillTag): number {
  return mastery[skillTag]?.accuracy ?? 0;
}

