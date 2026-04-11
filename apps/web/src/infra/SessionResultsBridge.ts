/**
 * Session Results Bridge — Temporary Shim (Phase 2)
 *
 * Converts SessionSummary (from @pequemente/pedagogy) to UnifiedGameSession
 * (legacy format used by Parent Dashboard).
 *
 * This bridge ensures the Parent Dashboard continues working during the
 * Phase 3 game-by-game migration. Will be DELETED in Phase 4 when the
 * dashboard reads from the analytics pipeline instead.
 *
 * @deprecated Will be removed in Phase 4. Do not build new features on this.
 */

import type { SessionSummary } from '@pequemente/pedagogy';
import {
  UnifiedSessionService,
  type GameCategory,
  type SkillCategory,
  type SaveSessionInput,
} from '@/services/game/UnifiedSessionService';

// ── Module → Game mapping ──

const MODULE_TO_GAME: Record<string, { gameName: string; gameCategory: GameCategory }> = {
  'think-feel': { gameName: 'Think & Feel', gameCategory: 'eq' },
  'logic-detectives': { gameName: 'Logic Detectives', gameCategory: 'logic' },
  'tower-hanoi': { gameName: 'Tower of Hanoi', gameCategory: 'logic' },
  'sudoku': { gameName: 'Sudoku', gameCategory: 'logic' },
  'yoga-kids': { gameName: 'Yoga Champs', gameCategory: 'physical' },
  'lego': { gameName: 'LEGO Builder', gameCategory: 'creativity' },
  'clock-quest': { gameName: 'Clock Quest', gameCategory: 'logic' },
  'languagebee-flashcard': { gameName: 'Flashcard Challenge', gameCategory: 'language' },
  'languagebee-meaning-to-word': { gameName: 'Word Match', gameCategory: 'language' },
  'languagebee-sentence-to-word': { gameName: 'Sentence Builder', gameCategory: 'language' },
  'languagebee-pronunciation': { gameName: 'Say It Right', gameCategory: 'language' },
};

// ── SubSkill → legacy SkillCategory mapping ──

const SUBSKILL_TO_CATEGORY: Record<string, SkillCategory> = {
  'eq.emotion-awareness': 'emotion-awareness',
  'eq.empathy': 'empathy',
  'eq.self-regulation': 'self-regulation',
  'logic.reasoning': 'cause-effect',
  'logic.problem-solving': 'problem-solving',
  'logic.cause-effect': 'cause-effect',
  'logic.critical-thinking': 'problem-solving',
  'logic.math': 'pattern-recognition',
};

/**
 * Convert a SessionSummary to the legacy UnifiedGameSession format
 * and save it so the Parent Dashboard can still read it.
 *
 * Call this after endSession() during the migration period.
 */
export function bridgeSessionToLegacy(summary: SessionSummary): void {
  const gameInfo = MODULE_TO_GAME[summary.moduleId] ?? {
    gameName: summary.moduleId,
    gameCategory: 'eq' as GameCategory,
  };

  const skillsPracticed: SkillCategory[] = summary.skills.covered
    .map((s) => SUBSKILL_TO_CATEGORY[s])
    .filter(Boolean) as SkillCategory[];

  // Ensure at least one skill
  if (skillsPracticed.length === 0) {
    skillsPracticed.push('emotion-awareness');
  }

  const difficulty = (['easy', 'medium', 'hard'] as const).includes(
    summary.performance.highestDifficulty as 'easy' | 'medium' | 'hard',
  )
    ? (summary.performance.highestDifficulty as 'easy' | 'medium' | 'hard')
    : 'easy';

  const input: SaveSessionInput = {
    profileId: summary.profileId,
    gameId: summary.moduleId,
    gameName: gameInfo.gameName,
    gameCategory: gameInfo.gameCategory,
    startedAt: new Date(summary.completedAt - summary.duration.totalMs).toISOString(),
    completedAt: new Date(summary.completedAt).toISOString(),
    durationSeconds: Math.round(summary.duration.totalMs / 1000),
    score: Math.round(summary.performance.accuracy * 100),
    scoreType: 'percentage',
    correctAnswers: summary.performance.correctAnswers,
    totalQuestions: summary.performance.totalQuestions,
    skillsPracticed,
    subSkillIdsPracticed: [...summary.skills.covered],
    difficulty,
  };

  UnifiedSessionService.saveSession(input);
}

