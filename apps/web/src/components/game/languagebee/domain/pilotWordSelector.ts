import { A1_WORDS } from '../data/words/a1';
import type { LangWord } from '../types/languageBeeLanguage';
import { PILOT_CONFIG, type PilotLanguage } from './pilotConfig';

export function rotatePilotChoices<T>(choices: readonly T[], offset: number): T[] {
  if (choices.length === 0) return [];
  const normalizedOffset = Number.isFinite(offset)
    ? Math.max(0, Math.floor(offset)) % choices.length
    : 0;
  return [...choices.slice(normalizedOffset), ...choices.slice(0, normalizedOffset)];
}

export function getPilotWordPool(targetLanguage: PilotLanguage): LangWord[] {
  const allowedIds = new Set(PILOT_CONFIG.a1ConceptIds.map((id) => `${id}-${targetLanguage}`));
  const pool = A1_WORDS.filter((word) => allowedIds.has(word.id));
  if (pool.length !== PILOT_CONFIG.a1ConceptIds.length) {
    throw new Error(`Pilot A1 word pool is incomplete for ${targetLanguage}`);
  }
  return pool;
}

export function selectPilotSessionWords(
  targetLanguage: PilotLanguage,
  openMistakeWordIds: readonly string[],
  completedSessions: number,
): LangWord[] {
  const pool = getPilotWordPool(targetLanguage);
  if (pool.length === 0) return [];

  const byId = new Map(pool.map((word) => [word.id, word]));
  const selected: LangWord[] = [];
  const selectedIds = new Set<string>();

  for (const id of openMistakeWordIds) {
    const word = byId.get(id);
    if (word && !selectedIds.has(id)) {
      selected.push(word);
      selectedIds.add(id);
    }
  }

  const safeSessionCount = Number.isFinite(completedSessions)
    ? Math.max(0, Math.floor(completedSessions))
    : 0;
  const offset = (safeSessionCount * PILOT_CONFIG.sessionWordCount) % pool.length;
  const rotatedPool = rotatePilotChoices(pool, offset);

  for (const word of rotatedPool) {
    if (selected.length >= PILOT_CONFIG.sessionWordCount) break;
    if (!selectedIds.has(word.id)) {
      selected.push(word);
      selectedIds.add(word.id);
    }
  }

  return selected.slice(0, PILOT_CONFIG.sessionWordCount);
}

export function selectPilotDistractors(
  targetLanguage: PilotLanguage,
  wordId: string,
  count: number,
  offset: number,
): LangWord[] {
  const candidates = getPilotWordPool(targetLanguage).filter((word) => word.id !== wordId);
  if (candidates.length === 0) return [];
  const start = Number.isFinite(offset)
    ? Math.max(0, Math.floor(offset)) % candidates.length
    : 0;
  return rotatePilotChoices(candidates, start).slice(0, Math.max(0, Math.floor(count)));
}
