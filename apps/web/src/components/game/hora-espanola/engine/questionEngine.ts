import { getQuestionsPerSession, resolveHoraMode } from './difficulty';
import { createLevel0Questions } from './generators/level0';
import { createLevel1Questions } from './generators/level1';
import { createLevel2Questions } from './generators/level2';
import { createLevel3Questions } from './generators/level3';
import { createLevel4Questions } from './generators/level4';
import { createLevel5Questions } from './generators/level5';
import { createLevel6Questions } from './generators/level6';
import { createLevel7Questions } from './generators/level7';
import { createLevel8Questions } from './generators/level8';
import { createLevel9Questions, getQuestionsForConcept as getL9QuestionsForConcept } from './generators/level9';
import { getConceptCard } from './conceptIntro';
import type { HoraGameMode, HoraLevel, HoraQuestion } from '../types/core';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

export function getQuestionPool(level: HoraLevel, playerAge: number, preferredMode: HoraGameMode = 'auto'): HoraQuestion[] {
  const mode = resolveHoraMode(playerAge, preferredMode);

  if (level === 0) return createLevel0Questions();
  if (level === 1) return createLevel1Questions();
  if (level === 2) return createLevel2Questions();
  if (level === 3) return createLevel3Questions(mode);
  if (level === 4) return createLevel4Questions();
  if (level === 5) return createLevel5Questions(mode);
  if (level === 6) return createLevel6Questions();
  if (level === 7) return createLevel7Questions();
  if (level === 8) return createLevel8Questions();
  if (level === 9) return createLevel9Questions();
  return createLevel3Questions(mode); // fallback
}


/**
 * Returns the question pool for a given concept card ID.
 * L9 concepts: uses dedicated per-concept sub-pools.
 * L0–L8 concepts: falls back to full level pool filtered by concept's skillTag.
 */
function getQuestionsForConceptUniversal(conceptId: string, playerAge = 10): HoraQuestion[] {
  const l9Pool = getL9QuestionsForConcept(conceptId);
  if (l9Pool.length > 0) return l9Pool;

  const card = getConceptCard(conceptId);
  if (!card) return [];
  const fullPool = getQuestionPool(card.level as HoraLevel, playerAge);
  return fullPool.filter((q) => q.skillTag === card.skillTag);
}

/**
 * Returns questions for the EVALUATE phase of the learning cycle.
 * Draws up to 3 questions from the concept-specific pool in random order.
 */
export function buildEvaluateSet(conceptId: string, excludeId?: string): HoraQuestion[] {
  const pool = getQuestionsForConceptUniversal(conceptId).filter((q) => q.id !== excludeId);
  return shuffle(pool).slice(0, 3);
}

/**
 * Returns questions for the REINFORCE phase.
 * Picks up to 2 questions; excludes the last-failed question to ensure variety.
 */
export function buildReinforceSet(conceptId: string, excludeId?: string): HoraQuestion[] {
  const pool = getQuestionsForConceptUniversal(conceptId).filter((q) => q.id !== excludeId);
  return shuffle(pool).slice(0, 2);
}

export function buildQuestionSet(level: HoraLevel, playerAge: number, preferredMode: HoraGameMode = 'auto'): HoraQuestion[] {
  const pool = getQuestionPool(level, playerAge, preferredMode);
  const count = getQuestionsPerSession(level, playerAge);
  return shuffle(pool).slice(0, Math.min(pool.length, count));
}

/** Build a test-mode set: all questions from the level pool, shuffled. */
export function buildTestQuestionSet(level: HoraLevel, playerAge: number, preferredMode: HoraGameMode = 'auto'): HoraQuestion[] {
  const pool = getQuestionPool(level, playerAge, preferredMode);
  return shuffle(pool);
}

export function buildTransferQuestion(source: HoraQuestion, playerAge: number, preferredMode: HoraGameMode = 'auto'): HoraQuestion {
  const pool = getQuestionPool(source.level, playerAge, preferredMode).filter((question) => question.id !== source.id);
  return pool[0] ?? source;
}
