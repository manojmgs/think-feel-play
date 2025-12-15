import { useState, useCallback, useEffect } from 'react';
import WelcomeScreen from './WelcomeScreen';
import DifficultySelect from './DifficultySelect';
import QuestionCard from './QuestionCard';
import ScoreBoard from './ScoreBoard';
import GameResults from './GameResults';
import { getRandomQuestions, Question } from '@/data/questions';

type GamePhase = 'welcome' | 'difficulty' | 'playing' | 'results';

interface PlayerStats {
  name: string;
  score: number;
  correctAnswers: number;
  skills: {
    emotion: number;
    logic: number;
    empathy: number;
    'problem-solving': number;
  };
}

const QUESTIONS_PER_GAME = 5;
const TIME_LIMITS = {
  easy: 30,
  medium: 20,
  hard: 15,
};

const ThinkFeelGame = () => {
  const [gamePhase, setGamePhase] = useState<GamePhase>('welcome');
  const [player1Name, setPlayer1Name] = useState('Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [player1Stats, setPlayer1Stats] = useState<PlayerStats>({
    name: 'Player 1',
    score: 0,
    correctAnswers: 0,
    skills: { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
  });
  const [player2Stats, setPlayer2Stats] = useState<PlayerStats>({
    name: 'Player 2',
    score: 0,
    correctAnswers: 0,
    skills: { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
  });
  const [unlockedLevels, setUnlockedLevels] = useState({
    easy: true,
    medium: true,
    hard: true,
  });

  // Load unlocked levels from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('thinkfeel_unlocked');
    if (saved) {
      setUnlockedLevels(JSON.parse(saved));
    }
  }, []);

  // Save unlocked levels to localStorage
  const unlockLevel = useCallback((level: 'medium' | 'hard') => {
    setUnlockedLevels((prev) => {
      const updated = { ...prev, [level]: true };
      localStorage.setItem('thinkfeel_unlocked', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleStartGame = useCallback((p1: string, p2: string) => {
    setPlayer1Name(p1);
    setPlayer2Name(p2);
    setPlayer1Stats((prev) => ({ ...prev, name: p1 }));
    setPlayer2Stats((prev) => ({ ...prev, name: p2 }));
    setGamePhase('difficulty');
  }, []);

  const handleSelectDifficulty = useCallback((diff: 'easy' | 'medium' | 'hard') => {
    setDifficulty(diff);
    const gameQuestions = getRandomQuestions(diff, QUESTIONS_PER_GAME * 2);
    setQuestions(gameQuestions);
    setCurrentQuestionIndex(0);
    setCurrentPlayer(1);
    setPlayer1Stats({
      name: player1Name,
      score: 0,
      correctAnswers: 0,
      skills: { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
    });
    setPlayer2Stats({
      name: player2Name,
      score: 0,
      correctAnswers: 0,
      skills: { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
    });
    setGamePhase('playing');
  }, [player1Name, player2Name]);

  const handleAnswer = useCallback((correct: boolean, timeLeft: number) => {
    const question = questions[currentQuestionIndex];
    const basePoints = correct ? 100 : 0;
    const bonusPoints = correct ? Math.floor(timeLeft * 10) : 0;
    const totalPoints = basePoints + bonusPoints;

    const updateStats = (prev: PlayerStats): PlayerStats => ({
      ...prev,
      score: prev.score + totalPoints,
      correctAnswers: prev.correctAnswers + (correct ? 1 : 0),
      skills: {
        ...prev.skills,
        [question.skill]: prev.skills[question.skill] + (correct ? 1 : 0),
      },
    });

    if (currentPlayer === 1) {
      setPlayer1Stats(updateStats);
    } else {
      setPlayer2Stats(updateStats);
    }

    // Move to next question or switch player
    setTimeout(() => {
      if (currentPlayer === 1) {
        // Player 2's turn with same question
        setCurrentPlayer(2);
      } else {
        // Both players answered, move to next question
        if (currentQuestionIndex < QUESTIONS_PER_GAME - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
          setCurrentPlayer(1);
        } else {
          // Game over - check for level unlock
          if (difficulty === 'easy') {
            unlockLevel('medium');
          } else if (difficulty === 'medium') {
            unlockLevel('hard');
          }
          setGamePhase('results');
        }
      }
    }, 500);
  }, [currentPlayer, currentQuestionIndex, questions, difficulty, unlockLevel]);

  const handlePlayAgain = useCallback(() => {
    handleSelectDifficulty(difficulty);
  }, [difficulty, handleSelectDifficulty]);

  const handleChangeDifficulty = useCallback(() => {
    setGamePhase('difficulty');
  }, []);

  const handleGoHome = useCallback(() => {
    setGamePhase('welcome');
  }, []);

  return (
    <>
      {gamePhase === 'playing' && (
        <ScoreBoard
          player1Name={player1Name}
          player2Name={player2Name}
          player1Score={player1Stats.score}
          player2Score={player2Stats.score}
          currentRound={currentQuestionIndex + 1}
          totalRounds={QUESTIONS_PER_GAME}
        />
      )}

      <div className={gamePhase === 'playing' ? 'pt-24' : ''}>
        {gamePhase === 'welcome' && (
          <WelcomeScreen onStartGame={handleStartGame} />
        )}

        {gamePhase === 'difficulty' && (
          <DifficultySelect
            player1Name={player1Name}
            player2Name={player2Name}
            onSelectDifficulty={handleSelectDifficulty}
            unlockedLevels={unlockedLevels}
          />
        )}

        {gamePhase === 'playing' && questions.length > 0 && (
          <QuestionCard
            key={`${currentQuestionIndex}-${currentPlayer}`}
            question={questions[currentQuestionIndex]}
            currentPlayer={currentPlayer}
            playerName={currentPlayer === 1 ? player1Name : player2Name}
            timeLimit={TIME_LIMITS[difficulty]}
            onAnswer={handleAnswer}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={QUESTIONS_PER_GAME}
          />
        )}

        {gamePhase === 'results' && (
          <GameResults
            player1Stats={player1Stats}
            player2Stats={player2Stats}
            difficulty={difficulty}
            onPlayAgain={handlePlayAgain}
            onChangeDifficulty={handleChangeDifficulty}
            onGoHome={handleGoHome}
          />
        )}
      </div>
    </>
  );
};

export default ThinkFeelGame;
