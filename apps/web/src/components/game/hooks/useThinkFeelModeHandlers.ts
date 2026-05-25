import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { MIN_CORRECT_SCORE, SUDOKU_APPROX_DURATION_SEC } from '../domain/thinkFeelConstants';
import type { DifficultyLevel } from '@/data/contentTemplates';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { PlayerStats, SkillTotals } from '../domain/thinkFeelTypes';
import type { PuzzleReflectionResponse } from '../PuzzleCompletionReflection';
import type { GamePhaseShell } from '../ThinkFeelGameShell';
import type { UseSessionEngineSyncReturn } from '@/hooks/useSessionEngineSync';

type SessionSyncLike = Pick<UseSessionEngineSyncReturn, 'onAnswer'>;

interface SoundEffectsLike {
  playCorrect: () => void;
  playVictory: () => void;
}

interface SessionSaverLike {
  saveThinkFeelSession: (payload: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    difficulty: DifficultyLevel;
    skills: PlayerStats['skills'];
    skillTotals: { emotion: number; logic: number; empathy: number; 'problem-solving': number };
  }) => void;
  saveSudokuSession: (payload: {
    score: number;
    correctCells: number;
    totalCells: number;
    timeSeconds: number;
    difficulty: DifficultyLevel;
  }) => void;
}

interface UseThinkFeelModeHandlersProps {
  currentConsequenceIndex: number;
  consequenceQuestions: ConsequenceQuestion[];
  currentScenarioIndex: number;
  scenarioQuestions: ScenarioQuestion[];
  player1Stats: PlayerStats;
  skillTotals: SkillTotals;
  difficulty: DifficultyLevel;
  sound: SoundEffectsLike;
  sessionSync: SessionSyncLike;
  sessionSaver: SessionSaverLike;
  setPlayer1Stats: Dispatch<SetStateAction<PlayerStats>>;
  setCurrentConsequenceIndex: Dispatch<SetStateAction<number>>;
  setCurrentScenarioIndex: Dispatch<SetStateAction<number>>;
  setSudokuScore: Dispatch<SetStateAction<number>>;
  setSudokuCorrect: Dispatch<SetStateAction<number>>;
  setSudokuTotal: Dispatch<SetStateAction<number>>;
  setGamePhase: Dispatch<SetStateAction<GamePhaseShell>>;
}

interface UseThinkFeelModeHandlersResult {
  handleConsequenceComplete: (result: {
    questionId: string;
    choiceId: string;
    helpfulness: number;
    thinkingPattern: string;
    decisionTimeMs: number;
    helpful: boolean;
  }) => void;
  handleScenarioComplete: (result: unknown) => void;
  handleSudokuComplete: (score: number, correct: number, total: number) => void;
  handleSudokuReflectionComplete: (response: PuzzleReflectionResponse) => void;
  handleYogaComplete: () => void;
  handleClockComplete: (score: number) => void;
}

function buildConsequenceScore(decisionTimeMs: number): number {
  return Math.max(MIN_CORRECT_SCORE, 100 - Math.floor(decisionTimeMs / 1000));
}

/**
 * Encapsulates non-core Think & Feel mode completion handlers.
 */
export function useThinkFeelModeHandlers({
  currentConsequenceIndex,
  consequenceQuestions,
  currentScenarioIndex,
  scenarioQuestions,
  player1Stats,
  skillTotals,
  difficulty,
  sound,
  sessionSync,
  sessionSaver,
  setPlayer1Stats,
  setCurrentConsequenceIndex,
  setCurrentScenarioIndex,
  setSudokuScore,
  setSudokuCorrect,
  setSudokuTotal,
  setGamePhase,
}: UseThinkFeelModeHandlersProps): UseThinkFeelModeHandlersResult {
  const handleConsequenceComplete = useCallback((result: {
    questionId: string;
    choiceId: string;
    helpfulness: number;
    thinkingPattern: string;
    decisionTimeMs: number;
    helpful: boolean;
  }) => {
    void sessionSync.onAnswer({
      questionId: result.questionId,
      choiceId: result.choiceId,
      responseTimeMs: result.decisionTimeMs,
      hintsUsed: 0,
      optionsExamined: 4,
      interactionEvents: [],
      answerChanges: 0,
    });

    const scoreBonus = result.helpful ? buildConsequenceScore(result.decisionTimeMs) : 0;
    if (result.helpful) {
      sound.playCorrect();
      setPlayer1Stats((previousStats) => ({
        ...previousStats,
        score: previousStats.score + scoreBonus,
        correctAnswers: previousStats.correctAnswers + 1,
        skills: {
          ...previousStats.skills,
          empathy: (previousStats.skills.empathy || 0) + 1,
        },
      }));
    }

    if (currentConsequenceIndex < consequenceQuestions.length - 1) {
      setCurrentConsequenceIndex((previousIndex) => previousIndex + 1);
      return;
    }

    sound.playVictory();
    sessionSaver.saveThinkFeelSession({
      score: player1Stats.score + scoreBonus,
      correctAnswers: player1Stats.correctAnswers + (result.helpful ? 1 : 0),
      totalQuestions: consequenceQuestions.length,
      difficulty,
      skills: {
        emotion: 0,
        logic: 0,
        empathy: (player1Stats.skills.empathy || 0) + (result.helpful ? 1 : 0),
        'problem-solving': 0,
      },
      skillTotals: {
        emotion: 0,
        logic: 0,
        empathy: consequenceQuestions.length,
        'problem-solving': 0,
      },
    });
    setGamePhase('results');
  }, [
    consequenceQuestions.length,
    currentConsequenceIndex,
    difficulty,
    player1Stats,
    sessionSaver,
    sessionSync,
    setCurrentConsequenceIndex,
    setGamePhase,
    setPlayer1Stats,
    sound,
  ]);

  const handleScenarioComplete = useCallback((_result: unknown) => {
    if (currentScenarioIndex < scenarioQuestions.length - 1) {
      setCurrentScenarioIndex((previousIndex) => previousIndex + 1);
      return;
    }

    sound.playVictory();
    sessionSaver.saveThinkFeelSession({
      score: player1Stats.score,
      correctAnswers: player1Stats.correctAnswers,
      totalQuestions: scenarioQuestions.length,
      difficulty,
      skills: player1Stats.skills,
      skillTotals,
    });
    setGamePhase('results');
  }, [
    currentScenarioIndex,
    difficulty,
    player1Stats,
    scenarioQuestions.length,
    sessionSaver,
    skillTotals,
    setCurrentScenarioIndex,
    setGamePhase,
    sound,
  ]);

  const handleSudokuComplete = useCallback((score: number, correct: number, total: number) => {
    setSudokuScore(score);
    setSudokuCorrect(correct);
    setSudokuTotal(total);
    sound.playVictory();
    setGamePhase('sudoku-reflection');
    sessionSaver.saveSudokuSession({
      score,
      correctCells: correct,
      totalCells: total,
      timeSeconds: SUDOKU_APPROX_DURATION_SEC,
      difficulty,
    });
  }, [difficulty, sessionSaver, setGamePhase, setSudokuCorrect, setSudokuScore, setSudokuTotal, sound]);

  const handleSudokuReflectionComplete = useCallback((_: PuzzleReflectionResponse) => {
    setGamePhase('sudoku-results');
  }, [setGamePhase]);

  const handleYogaComplete = useCallback(() => {
    sound.playVictory();
    setGamePhase('mode-select');
  }, [setGamePhase, sound]);

  const handleClockComplete = useCallback((_: number) => {
    sound.playVictory();
    setGamePhase('mode-select');
  }, [setGamePhase, sound]);

  return {
    handleConsequenceComplete,
    handleScenarioComplete,
    handleSudokuComplete,
    handleSudokuReflectionComplete,
    handleYogaComplete,
    handleClockComplete,
  };
}

