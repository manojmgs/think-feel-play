import { useState, useCallback, useEffect } from 'react';
import WelcomeScreen from './WelcomeScreen';
import DifficultySelect from './DifficultySelect';
import QuestionCard from './QuestionCard';
import ScoreBoard from './ScoreBoard';
import GameResults from './GameResults';
import RoundReview from './RoundReview';
import PlayerProfile from './PlayerProfile';
import Leaderboard from './Leaderboard';
import SkillAnalysis from './SkillAnalysis';
import AdminLogin from '../admin/AdminLogin';
import AdminPanel from '../admin/AdminPanel';
import { getRandomQuestions, getStoredSettings, Question, GameSettings } from '@/data/questions';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { usePlayerProfile, PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX } from 'lucide-react';

type GamePhase = 'profile' | 'welcome' | 'difficulty' | 'playing' | 'review' | 'results' | 'leaderboard' | 'skills' | 'admin-login' | 'admin';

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

interface PlayerAnswer {
  questionIndex: number;
  selectedOptionIndex: number | null;
  correct: boolean;
  timeLeft: number;
}

interface SkillTotals {
  emotion: number;
  logic: number;
  empathy: number;
  'problem-solving': number;
}

const ThinkFeelGame = () => {
  const [gamePhase, setGamePhase] = useState<GamePhase>('profile');
  const [isSinglePlayer, setIsSinglePlayer] = useState(false);
  const [player1Name, setPlayer1Name] = useState('Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [gameSettings, setGameSettings] = useState<GameSettings>(getStoredSettings());
  const [player1Answers, setPlayer1Answers] = useState<PlayerAnswer[]>([]);
  const [player2Answers, setPlayer2Answers] = useState<PlayerAnswer[]>([]);
  const [skillTotals, setSkillTotals] = useState<SkillTotals>({ emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 });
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
  
  const { enabled: soundEnabled, toggleSound, playGameStart, playVictory } = useSoundEffects();
  const {
    profiles,
    currentProfile,
    avatars,
    createProfile,
    selectProfile,
    saveGameSession,
    getLeaderboard,
    getSkillAnalysis,
    getDeviceProfiles,
  } = usePlayerProfile();

  // Check for admin URL parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      setGamePhase('admin-login');
    }
  }, []);

  // Reload settings when returning from admin
  useEffect(() => {
    if (gamePhase === 'welcome') {
      setGameSettings(getStoredSettings());
    }
  }, [gamePhase]);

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

  const handleProfileSelect = useCallback((profile: PlayerProfileType) => {
    selectProfile(profile);
    setPlayer1Name(profile.name);
    setGamePhase('welcome');
  }, [selectProfile]);

  const handleCreateProfile = useCallback((name: string, avatar: string) => {
    const profile = createProfile(name, avatar);
    setPlayer1Name(profile.name);
    setGamePhase('welcome');
  }, [createProfile]);

  const handleContinueAsGuest = useCallback(() => {
    setPlayer1Name('Guest');
    setGamePhase('welcome');
  }, []);

  const handleStartGame = useCallback((p1: string, p2: string | null, singlePlayer: boolean) => {
    setIsSinglePlayer(singlePlayer);
    setPlayer1Name(p1);
    setPlayer2Name(p2 || 'Player 2');
    setPlayer1Stats((prev) => ({ ...prev, name: p1 }));
    setPlayer2Stats((prev) => ({ ...prev, name: p2 || 'Player 2' }));
    setGamePhase('difficulty');
  }, []);

  const handleSelectDifficulty = useCallback((diff: 'easy' | 'medium' | 'hard') => {
    const settings = getStoredSettings();
    setGameSettings(settings);
    setDifficulty(diff);
    const questionCount = isSinglePlayer ? settings.questionsPerRound : settings.questionsPerRound * 2;
    const gameQuestions = getRandomQuestions(diff, questionCount);
    setQuestions(gameQuestions);
    setCurrentQuestionIndex(0);
    setCurrentPlayer(1);
    setPlayer1Answers([]);
    setPlayer2Answers([]);
    
    // Calculate skill totals for this round
    const totals: SkillTotals = { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 };
    gameQuestions.slice(0, settings.questionsPerRound).forEach(q => {
      totals[q.skill]++;
    });
    setSkillTotals(totals);
    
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
    playGameStart();
    setGamePhase('playing');
  }, [player1Name, player2Name, isSinglePlayer, playGameStart]);

  const handleAnswer = useCallback((correct: boolean, timeLeft: number, selectedIndex: number | null) => {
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

    const newAnswer: PlayerAnswer = {
      questionIndex: currentQuestionIndex,
      selectedOptionIndex: selectedIndex,
      correct,
      timeLeft,
    };

    if (currentPlayer === 1) {
      setPlayer1Stats(updateStats);
      setPlayer1Answers(prev => [...prev, newAnswer]);
    } else {
      setPlayer2Stats(updateStats);
      setPlayer2Answers(prev => [...prev, newAnswer]);
    }

    // Move to next question or switch player
    setTimeout(() => {
      if (isSinglePlayer) {
        // Single player - just move to next question
        if (currentQuestionIndex < gameSettings.questionsPerRound - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
        } else {
          // Game over - show review
          if (difficulty === 'easy') {
            unlockLevel('medium');
          } else if (difficulty === 'medium') {
            unlockLevel('hard');
          }
          setGamePhase('review');
        }
      } else {
        // Two player mode
        if (currentPlayer === 1) {
          // Player 2's turn with same question
          setCurrentPlayer(2);
        } else {
          // Both players answered, move to next question
          if (currentQuestionIndex < gameSettings.questionsPerRound - 1) {
            setCurrentQuestionIndex((prev) => prev + 1);
            setCurrentPlayer(1);
          } else {
            // Game over - check for level unlock
            if (difficulty === 'easy') {
              unlockLevel('medium');
            } else if (difficulty === 'medium') {
              unlockLevel('hard');
            }
            setGamePhase('review');
          }
        }
      }
    }, 500);
  }, [currentPlayer, currentQuestionIndex, questions, difficulty, unlockLevel, isSinglePlayer, gameSettings.questionsPerRound]);

  const handleContinueFromReview = useCallback(() => {
    playVictory();
    
    // Save game session if player has a profile
    if (currentProfile) {
      saveGameSession({
        playerId: currentProfile.id,
        playerName: currentProfile.name,
        difficulty,
        score: player1Stats.score,
        correctAnswers: player1Stats.correctAnswers,
        totalQuestions: gameSettings.questionsPerRound,
        skills: player1Stats.skills,
        skillTotals,
      });
    }
    
    setGamePhase('results');
  }, [playVictory, currentProfile, saveGameSession, difficulty, player1Stats, gameSettings.questionsPerRound, skillTotals]);

  const handlePlayAgain = useCallback(() => {
    handleSelectDifficulty(difficulty);
  }, [difficulty, handleSelectDifficulty]);

  const handleChangeDifficulty = useCallback(() => {
    setGamePhase('difficulty');
  }, []);

  const handleGoHome = useCallback(() => {
    setGamePhase('welcome');
  }, []);

  const handleShowLeaderboard = useCallback(() => {
    setGamePhase('leaderboard');
  }, []);

  const handleShowSkills = useCallback(() => {
    setGamePhase('skills');
  }, []);

  const handleAdminLogin = useCallback(() => {
    setGamePhase('admin');
  }, []);

  const handleAdminLogout = useCallback(() => {
    // Remove admin param from URL
    window.history.replaceState({}, '', window.location.pathname);
    setGamePhase('welcome');
  }, []);

  const handleAdminBack = useCallback(() => {
    window.history.replaceState({}, '', window.location.pathname);
    setGamePhase('welcome');
  }, []);

  // Sound toggle button component
  const SoundToggle = () => (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSound}
      className="fixed top-4 right-4 z-50 rounded-full bg-background/80 backdrop-blur-sm shadow-md"
      title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
    >
      {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
    </Button>
  );

  // Admin screens
  if (gamePhase === 'admin-login') {
    return <AdminLogin onLogin={handleAdminLogin} onBack={handleAdminBack} />;
  }

  if (gamePhase === 'admin') {
    return <AdminPanel onLogout={handleAdminLogout} />;
  }

  return (
    <>
      <SoundToggle />
      
      {gamePhase === 'playing' && (
        <ScoreBoard
          player1Name={player1Name}
          player2Name={player2Name}
          player1Score={player1Stats.score}
          player2Score={player2Stats.score}
          currentRound={currentQuestionIndex + 1}
          totalRounds={gameSettings.questionsPerRound}
          isSinglePlayer={isSinglePlayer}
        />
      )}

      <div className={gamePhase === 'playing' ? 'pt-24' : ''}>
        {gamePhase === 'profile' && (
          <PlayerProfile
            profiles={getDeviceProfiles()}
            avatars={avatars}
            onCreateProfile={handleCreateProfile}
            onSelectProfile={handleProfileSelect}
            onContinueAsGuest={handleContinueAsGuest}
          />
        )}

        {gamePhase === 'welcome' && (
          <WelcomeScreen 
            onStartGame={handleStartGame} 
            multiplayerEnabled={gameSettings.multiplayerEnabled}
            playerName={currentProfile?.name || player1Name}
            playerAvatar={currentProfile?.avatar}
            onShowLeaderboard={handleShowLeaderboard}
            onShowSkills={currentProfile ? handleShowSkills : undefined}
            onSwitchProfile={() => setGamePhase('profile')}
          />
        )}

        {gamePhase === 'difficulty' && (
          <DifficultySelect
            player1Name={player1Name}
            player2Name={player2Name}
            isSinglePlayer={isSinglePlayer}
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
            timeLimit={gameSettings.timeLimits[difficulty]}
            onAnswer={handleAnswer}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={gameSettings.questionsPerRound}
          />
        )}

        {gamePhase === 'review' && (
          <RoundReview
            questions={questions.slice(0, gameSettings.questionsPerRound)}
            playerAnswers={player1Answers}
            playerName={player1Name}
            onContinue={handleContinueFromReview}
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
            isSinglePlayer={isSinglePlayer}
          />
        )}

        {gamePhase === 'leaderboard' && (
          <Leaderboard
            leaderboard={getLeaderboard()}
            currentPlayerId={currentProfile?.id}
            onClose={handleGoHome}
            getLeaderboard={getLeaderboard}
          />
        )}

        {gamePhase === 'skills' && currentProfile && (
          <SkillAnalysis
            playerName={currentProfile.name}
            data={getSkillAnalysis(currentProfile.id)}
            onClose={handleGoHome}
          />
        )}
      </div>
    </>
  );
};

export default ThinkFeelGame;
