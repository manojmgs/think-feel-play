import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import type { GameSettings, Question } from '@/data/questions';
import type { GameModeId, DifficultyLevel } from '@/data/contentTemplates';
import type { PlayerStats, PlayerAnswer, SkillTotals } from '../domain/thinkFeelTypes';
import { createInitialPlayerStats, initialSkillTotals } from '../domain/thinkFeelDefaults';
import { defaultUnlockedLevels } from '../domain/unlockedLevelsRepository';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { GamePhaseShell } from '../ThinkFeelGameShell';
import { defaultGameSettings } from '@/data/questions';

interface ThinkFeelGameState {
  gamePhase: GamePhaseShell;
  setGamePhase: Dispatch<SetStateAction<GamePhaseShell>>;
  currentGameMode: GameModeId;
  setCurrentGameMode: Dispatch<SetStateAction<GameModeId>>;
  difficulty: DifficultyLevel;
  setDifficulty: Dispatch<SetStateAction<DifficultyLevel>>;
  gameSettings: GameSettings;
  setGameSettings: Dispatch<SetStateAction<GameSettings>>;
  isSinglePlayer: boolean;
  setIsSinglePlayer: Dispatch<SetStateAction<boolean>>;
  player1Name: string;
  setPlayer1Name: Dispatch<SetStateAction<string>>;
  player2Name: string;
  setPlayer2Name: Dispatch<SetStateAction<string>>;
  currentPlayer: 1 | 2;
  setCurrentPlayer: Dispatch<SetStateAction<1 | 2>>;
  questions: Question[];
  setQuestions: Dispatch<SetStateAction<Question[]>>;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>;
  player1Answers: PlayerAnswer[];
  setPlayer1Answers: Dispatch<SetStateAction<PlayerAnswer[]>>;
  player2Answers: PlayerAnswer[];
  setPlayer2Answers: Dispatch<SetStateAction<PlayerAnswer[]>>;
  skillTotals: SkillTotals;
  setSkillTotals: Dispatch<SetStateAction<SkillTotals>>;
  player1Stats: PlayerStats;
  setPlayer1Stats: Dispatch<SetStateAction<PlayerStats>>;
  player2Stats: PlayerStats;
  setPlayer2Stats: Dispatch<SetStateAction<PlayerStats>>;
  scenarioQuestions: ScenarioQuestion[];
  setScenarioQuestions: Dispatch<SetStateAction<ScenarioQuestion[]>>;
  currentScenarioIndex: number;
  setCurrentScenarioIndex: Dispatch<SetStateAction<number>>;
  consequenceQuestions: ConsequenceQuestion[];
  setConsequenceQuestions: Dispatch<SetStateAction<ConsequenceQuestion[]>>;
  currentConsequenceIndex: number;
  setCurrentConsequenceIndex: Dispatch<SetStateAction<number>>;
  setAbTestSessionId: Dispatch<SetStateAction<string | null>>;
  setGameStartTs: Dispatch<SetStateAction<number>>;
  showLanguagePicker: boolean;
  setShowLanguagePicker: Dispatch<SetStateAction<boolean>>;
  showReflectionGate: boolean;
  setShowReflectionGate: Dispatch<SetStateAction<boolean>>;
  feedback: unknown;
  sessionPaused: boolean;
  setSessionPaused: Dispatch<SetStateAction<boolean>>;
  sudokuScore: number;
  setSudokuScore: Dispatch<SetStateAction<number>>;
  sudokuCorrect: number;
  setSudokuCorrect: Dispatch<SetStateAction<number>>;
  sudokuTotal: number;
  setSudokuTotal: Dispatch<SetStateAction<number>>;
  unlockedLevels: Record<DifficultyLevel, boolean>;
}

/**
 * Holds all local UI state for the Think & Feel game shell.
 */
export function useThinkFeelGameState(): ThinkFeelGameState {
  const [gamePhase, setGamePhase] = useState<GamePhaseShell>('profile');
  const [currentGameMode, setCurrentGameMode] = useState<GameModeId>('think-feel');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [gameSettings, setGameSettings] = useState<GameSettings>(defaultGameSettings);
  const [isSinglePlayer, setIsSinglePlayer] = useState(true);
  const [player1Name, setPlayer1Name] = useState('Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [player1Answers, setPlayer1Answers] = useState<PlayerAnswer[]>([]);
  const [player2Answers, setPlayer2Answers] = useState<PlayerAnswer[]>([]);
  const [skillTotals, setSkillTotals] = useState<SkillTotals>({ ...initialSkillTotals });
  const [player1Stats, setPlayer1Stats] = useState<PlayerStats>(createInitialPlayerStats('Player 1'));
  const [player2Stats, setPlayer2Stats] = useState<PlayerStats>(createInitialPlayerStats('Player 2'));
  const [scenarioQuestions, setScenarioQuestions] = useState<ScenarioQuestion[]>([]);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [consequenceQuestions, setConsequenceQuestions] = useState<ConsequenceQuestion[]>([]);
  const [currentConsequenceIndex, setCurrentConsequenceIndex] = useState(0);
  const [, setAbTestSessionId] = useState<string | null>(null);
  const [, setGameStartTs] = useState(0);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showReflectionGate, setShowReflectionGate] = useState(false);
  const [feedback] = useState<unknown>(null);
  const [sessionPaused, setSessionPaused] = useState(false);
  const [sudokuScore, setSudokuScore] = useState(0);
  const [sudokuCorrect, setSudokuCorrect] = useState(0);
  const [sudokuTotal, setSudokuTotal] = useState(0);

  return {
    gamePhase,
    setGamePhase,
    currentGameMode,
    setCurrentGameMode,
    difficulty,
    setDifficulty,
    gameSettings,
    setGameSettings,
    isSinglePlayer,
    setIsSinglePlayer,
    player1Name,
    setPlayer1Name,
    player2Name,
    setPlayer2Name,
    currentPlayer,
    setCurrentPlayer,
    questions,
    setQuestions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    player1Answers,
    setPlayer1Answers,
    player2Answers,
    setPlayer2Answers,
    skillTotals,
    setSkillTotals,
    player1Stats,
    setPlayer1Stats,
    player2Stats,
    setPlayer2Stats,
    scenarioQuestions,
    setScenarioQuestions,
    currentScenarioIndex,
    setCurrentScenarioIndex,
    consequenceQuestions,
    setConsequenceQuestions,
    currentConsequenceIndex,
    setCurrentConsequenceIndex,
    setAbTestSessionId,
    setGameStartTs,
    showLanguagePicker,
    setShowLanguagePicker,
    showReflectionGate,
    setShowReflectionGate,
    feedback,
    sessionPaused,
    setSessionPaused,
    sudokuScore,
    setSudokuScore,
    sudokuCorrect,
    setSudokuCorrect,
    sudokuTotal,
    setSudokuTotal,
    unlockedLevels: useMemo(() => defaultUnlockedLevels, []),
  };
}

