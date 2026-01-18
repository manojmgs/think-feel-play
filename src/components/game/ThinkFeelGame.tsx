import { useState, useCallback, useEffect } from 'react';
import WelcomeScreen from './WelcomeScreen';
import QuestionCard from './QuestionCard';
import ScoreBoard from './ScoreBoard';
import GameResults from './GameResults';
import RoundReview from './RoundReview';
import PlayerProfile from './PlayerProfile';
import Leaderboard from './Leaderboard';
import SkillAnalysis from './SkillAnalysis';
import GameModeSelect from './GameModeSelect';
import UnifiedDifficultySelect from './UnifiedDifficultySelect';
import SudokuGame from './SudokuGame';
import SudokuResults from './SudokuResults';
import LegoCategorySelect from './lego/LegoCategorySelect';
import LegoGameList from './lego/LegoGameList';
import LegoBuilder from './lego/LegoBuilder';
import ClockQuest from './clock-quest/ClockQuestV2';
import LanguageSelector from './LanguageSelector';
import YogaGame from './YogaGame';
import ContactWall from './ContactWall';
import AdminLogin from '../admin/AdminLogin';
import AdminPanel from '../admin/AdminPanel';
import ReflectionGate, { ReflectionResponse } from './ReflectionGate'; // Phase 2: Reflection Gates
import ConsequenceCard from './ConsequenceCard'; // Phase 3: Consequence-Based Questions
import { getConsequenceQuestions, consequenceQuestions } from '@/data/consequenceQuestions';
import { ConsequenceQuestion } from '@/types/consequence';
import { ThinkingPatternService } from '@/services/ThinkingPatternService'; // Phase 4: Pattern Tracking
import { getLocalizedConsequenceQuestions } from '@/services/LocalizedConsequenceService'; // Phase 6: Multi-language
import { ABTestingService } from '@/services/ABTestingService'; // Phase 7: A/B Testing
import ParentInsightsCard from './ParentInsightsCard'; // Phase 7: Parent Dashboard
import { UserMenu, AuthModal } from '../auth';
import { getRandomQuestions, getStoredSettings, Question, GameSettings, getStoredQuestions } from '@/data/questions';
import { GameModeId, DifficultyLevel, thinkFeelTimeLimits } from '@/data/contentTemplates';
import { LegoCategory, LegoGame } from '@/data/legoContent';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { usePlayerProfile, PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Globe } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCloudSyncOptional } from '@/contexts/CloudSyncContext';
import { AnalyticsService } from '@/services/AnalyticsService'; // Import Analytics
import { canAccessDifficulty } from '@/lib/accessControl';
import { featureFlags } from '@/config/featureFlags';
import { canPlayToday, recordPlay, loadDailyUsage } from '@/lib/usageLimits';
import { toast } from 'sonner';

// Added imports for multi-lang questions
import { getStoredMultiLangQuestions, getLocalizedQuestion } from '@/data/multiLangQuestions';
import { logicQuestions } from '@/data/games/logicQuestions';
import { selectQuestionsForRound } from '@/services/game/QuestionSelector';
import { GAME_CONFIG } from '@/config/gameConfig';
import { useSuccessFeedback } from '@/hooks/useSuccessFeedback';
import SuccessAnimation from './SuccessAnimation';
import TowerHanoiRoute from './tower-hanoi/TowerHanoiRoute';
import { SantaDeliveryRoute } from './santa-delivery';

type GamePhase =
  | 'profile' 
  | 'mode-select'
  | 'welcome' 
  | 'difficulty' 
  | 'playing' 
  | 'consequence-playing' // Phase 3: Consequence-based questions
  | 'review'
  | 'results' 
  | 'leaderboard' 
  | 'skills' 
  | 'admin-login' 
  | 'admin'
  | 'sudoku-playing'
  | 'sudoku-results'
  | 'lego-category'
  | 'lego-games'
  | 'lego-playing'
  | 'yoga-playing'
  | 'clock-playing'
  | 'hanoi'
  | 'santa-delivery';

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
  const { isLanguageSelected, language, setLanguage } = useLanguage();
  const { user, loginWithEmailOrPhone } = useAuth(); // Get user from auth
  const cloudSync = useCloudSyncOptional(); // Cloud sync for progress
  const { feedback, triggerFeedback, clearFeedback } = useSuccessFeedback();

  // State
  const [gamePhase, setGamePhase] = useState<GamePhase>('profile');
  const [currentGameMode, setCurrentGameMode] = useState<GameModeId>('think-feel');
  const [isSinglePlayer, setIsSinglePlayer] = useState(false);
  const [player1Name, setPlayer1Name] = useState('Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [gameSettings, setGameSettings] = useState<GameSettings>(getStoredSettings());
  const [player1Answers, setPlayer1Answers] = useState<PlayerAnswer[]>([]);
  const [, setPlayer2Answers] = useState<PlayerAnswer[]>([]);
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
  const [unlockedLevels, setUnlockedLevels] = useState<Record<DifficultyLevel, boolean>>({
    easy: true,
    medium: true,
    hard: true,
    expert: true,
  });

  // Sudoku state
  const [sudokuScore, setSudokuScore] = useState(0);
  const [sudokuCorrect, setSudokuCorrect] = useState(0);
  const [sudokuTotal, setSudokuTotal] = useState(0);

  // Logic Detectives state
  const [logicStreak, setLogicStreak] = useState(0);

  // PHASE 2: Reflection Gate State (per MASTER_DESIGN_FRAMEWORK)
  // "Use reflection gates after 2-3 failed attempts"
  const [consecutiveUnhelpful, setConsecutiveUnhelpful] = useState(0);
  const [showReflectionGate, setShowReflectionGate] = useState(false);
  const [pendingQuestionAdvance, setPendingQuestionAdvance] = useState<{
    correct: boolean;
    timeLeft: number;
    selectedIndex: number | null;
  } | null>(null);

  // PHASE 3: Consequence-Based Questions State
  const [consequenceQuestionsState, setConsequenceQuestionsState] = useState<ConsequenceQuestion[]>([]);
  const [currentConsequenceIndex, setCurrentConsequenceIndex] = useState(0);

  // PHASE 7: A/B Testing State
  const [abTestSessionId, setAbTestSessionId] = useState<string | null>(null);

  // LEGO state
  const [selectedLegoCategory, setSelectedLegoCategory] = useState<LegoCategory | null>(null);
  const [selectedLegoGame, setSelectedLegoGame] = useState<LegoGame | null>(null);
  
  const [gameStartTs, setGameStartTs] = useState<number | null>(null);
  const { enabled: soundEnabled, toggleSound, playGameStart, playVictory } = useSoundEffects();
  const {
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
    // TODO: [Security] Guard this flow with featureFlags.adminIsolation and server-side role check
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      setGamePhase('admin-login');
    }
  }, []);

  // Reload settings when returning from admin
  useEffect(() => {
    if (gamePhase === 'mode-select') {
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
  const unlockLevel = useCallback((level: DifficultyLevel) => {
    setUnlockedLevels((prev) => {
      const updated = { ...prev, [level]: true };
      localStorage.setItem('thinkfeel_unlocked', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleProfileSelect = useCallback((profile: PlayerProfileType) => {
    selectProfile(profile);
    setPlayer1Name(profile.name);
    setPlayer1Stats(prev => ({ ...prev, name: profile.name }));
    setGamePhase('mode-select');
  }, [selectProfile]);

  const handleCreateProfile = useCallback((name: string, avatar: string) => {
    const profile = createProfile(name, avatar);
    setPlayer1Name(profile.name);
    setPlayer1Stats(prev => ({ ...prev, name: profile.name }));
    setGamePhase('mode-select');
  }, [createProfile]);

  const handleContinueAsGuest = useCallback(() => {
    const guestName = 'Guest';
    setPlayer1Name(guestName);
    setPlayer1Stats(prev => ({ ...prev, name: guestName }));
    setGamePhase('mode-select');
  }, []);

  const handleSelectGameMode = useCallback((mode: GameModeId) => {
    setCurrentGameMode(mode);
    if (mode === 'think-feel') {
      setGamePhase('welcome');
    } else if (mode === 'lego') {
      setGamePhase('lego-category');
    } else if (mode === 'logic-detectives') {
      setIsSinglePlayer(true);
      setGamePhase('difficulty');
    } else if (mode === 'tower-hanoi') {
      setGamePhase('hanoi');
    } else if (mode === 'santa-delivery') {
      setGamePhase('santa-delivery');
    } else if (mode === 'yoga-kids') {
      setGamePhase('yoga-playing');
    } else if (mode === 'clock-quest') {
      setGamePhase('clock-playing');
    } else {
      setIsSinglePlayer(true);
      setGamePhase('difficulty');
    }
  }, []);

  // LEGO handlers
  const handleSelectLegoCategory = useCallback((category: LegoCategory) => {
    setSelectedLegoCategory(category);
    setGamePhase('lego-games');
  }, []);

  const handleSelectLegoGame = useCallback((game: LegoGame) => {
    setSelectedLegoGame(game);
    setGamePhase('lego-playing');
  }, []);

  const handleStartGame = useCallback((p1: string, p2: string | null, singlePlayer: boolean) => {
    setIsSinglePlayer(singlePlayer);
    setPlayer1Name(p1);
    setPlayer2Name(p2 || 'Player 2');
    setPlayer1Stats((prev) => ({ ...prev, name: p1 }));
    setPlayer2Stats((prev) => ({ ...prev, name: p2 || 'Player 2' }));
    setGamePhase('difficulty');

    // TRACK GAME START
    AnalyticsService.trackEvent('GAME_SETUP_START', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: { p1, p2, singlePlayer }
    });
  }, [user]); // Add user to dependency

  const handleSelectDifficulty = useCallback((diff: DifficultyLevel) => {
    // Safety guard: ensure user can actually access this difficulty
    // This catches programmatic calls or bypassed UI controls
    if (!canAccessDifficulty(user, diff)) {
        AnalyticsService.trackEvent('DIFFICULTY_ACCESS_VIOLATION', {
            userId: user?.id,
            details: { // Wrap in details object
                difficulty: diff,
                role: user.role
            }
        });
        // Stay on difficulty screen (or refresh it) - effectively blocking the game start
        setGamePhase('difficulty');
        return;
    }

    // Step 4: Daily Limits Check
    if (featureFlags.dailyLimit) {
      const usage = loadDailyUsage();
      if (!canPlayToday(user, diff, usage)) {
        AnalyticsService.trackEvent('USAGE_LIMIT_REACHED', {
          userId: user?.id,
          details: {
            difficulty: diff,
            role: user.role,
            date: new Date().toISOString().split('T')[0]
          }
        });

        // Child-friendly Toast
        toast("🎉 You played a lot today!", {
          description: "You played a lot today in this level! Come back tomorrow or ask a grown-up to unlock more fun.",
          duration: 5000,
        });

        // Parent/Admin Console Log (Optional internal note)
        console.log(`[Limit] User ${user.id} (${user.role}) reached limit for ${diff}`);

        // Stop game start
        setGamePhase('difficulty');
        return;
      }

      // If allowed, record the play
      recordPlay(user, diff, usage);
    }

    setDifficulty(diff);
    
    if (currentGameMode === 'spanish-sudoku') {
      playGameStart();
      setGamePhase('sudoku-playing');
      return;
    }

    // Think & Feel game setup
    const settings = getStoredSettings();
    setGameSettings(settings);
    
    // Map new difficulty levels to old ones for question fetching
    const questionDifficulty = diff === 'expert' ? 'hard' : diff as 'easy' | 'medium' | 'hard';
    const questionCount = isSinglePlayer ? settings.questionsPerRound : settings.questionsPerRound * 2;

    // Prefer multi-language questions if available
    let gameQuestions: Question[];
    try {
      if (currentGameMode === 'logic-detectives') {
        // Logic Detectives Mode
        // 1. Get all available logic questions (System + User)
        // System: logicQuestions (MultiLang)
        // User: getStoredQuestions() (SingleLang) -> We need to be careful here.
        // The previous implementation mixed types.
        // Let's standardize: Convert everything to localized `Question` objects first, then select.

        // System Logic Questions (Localized)
        const systemLogic = logicQuestions.map(q => getLocalizedQuestion(q, language));

        // User Logic Questions (Already Localized/Single)
        // We filter stored questions for 'logic' skill and ensure they are user-created (custom ID)
        const allStored = getStoredQuestions(); // This now returns System+User from repo, but we want to be explicit
        // Actually repo returns merged. But `logicQuestions` file is separate.
        // Let's get ONLY user questions from storage to avoid duplication if repo merges defaultQuestions.
        // `getStoredQuestions` returns `defaultQuestions` + `userQuestions`.
        // `defaultQuestions` are Think & Feel mostly.

        const userLogic = allStored.filter(q =>
            q.skill === 'logic' &&
            q.id.startsWith(GAME_CONFIG.USER_ID_PREFIX)
        );

        // Combine for selection pool
        const allLogicCandidates = [...systemLogic, ...userLogic];

        // Use Selector
        gameQuestions = selectQuestionsForRound(
            allLogicCandidates,
            questionDifficulty,
            (q) => q.skill === 'logic', // Redundant filter but safe
            questionCount,
            language
        );

        setLogicStreak(0);
      } else {
        // Think & Feel Mode
        // System: getStoredMultiLangQuestions() (which returns sample/system ones)
        // User: getStoredQuestions() (SingleLang)

        const multiLangSystem = getStoredMultiLangQuestions();
        // Filter out logic questions from multi-lang system set
        const systemTF = multiLangSystem
            .filter(q => !q.id.startsWith('logic-'))
            .map(q => getLocalizedQuestion(q, language));

        const allStored = getStoredQuestions();
        const userTF = allStored.filter(q =>
            q.skill !== 'logic' &&
            q.id.startsWith(GAME_CONFIG.USER_ID_PREFIX)
        );

        const allTFCandidates = [...systemTF, ...userTF];

        gameQuestions = selectQuestionsForRound(
            allTFCandidates,
            questionDifficulty,
            (q) => q.skill !== 'logic',
            questionCount,
            language
        );
      }
    } catch (e) {
      // Fallback to existing questions on any error
      console.warn('Error loading questions, falling back to defaults', e);

      // Improved fallback that respects game mode
      const all = getStoredQuestions();
      const filtered = all.filter(q => {
          const diffMatch = q.difficulty === questionDifficulty;
          const skillMatch = currentGameMode === 'logic-detectives' ? q.skill === 'logic' : q.skill !== 'logic';
          return diffMatch && skillMatch;
      });

      gameQuestions = filtered.sort(() => Math.random() - 0.5).slice(0, questionCount);
    }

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

    // PHASE 7: A/B Testing - Determine if user should see consequence mode
    const userId = user?.id || currentProfile?.id || 'guest';
    const useConsequenceMode = featureFlags.consequenceBasedQuestions &&
      currentGameMode === 'think-feel' &&
      ABTestingService.shouldUseConsequenceMode(userId);

    // Start A/B test session
    const sessionId = ABTestingService.startSession('consequence-vs-mcq-v1', userId);
    setAbTestSessionId(sessionId);

    // PHASE 3: Check if consequence-based questions should be used
    // Per MASTER_DESIGN_FRAMEWORK: "Decisions must have visible consequences, not right/wrong labels"
    if (useConsequenceMode) {
      // Get consequence-based questions for this difficulty
      // PHASE 6: Use localized questions based on current language
      // PHASE 7: Extended age groups - map difficulty to age group
      const ageGroupMap: Record<string, string> = {
        'easy': '5-7',      // Also includes some 3-5 content
        'medium': '8-10',
        'hard': '11-13',
        'expert': '14-17',  // New! Expert maps to teen content
      };
      const ageGroup = ageGroupMap[diff] || '5-7';

      // For easy difficulty, also include 3-5 questions (simpler content)
      const ageGroups = diff === 'easy' ? ['3-5', '5-7'] : [ageGroup];

      // Get questions for applicable age groups
      let consequenceQs = getLocalizedConsequenceQuestions(language, {
        ageGroup: ageGroups[0], // Primary age group
        difficulty: diff === 'expert' ? 'expert' : diff,
        count: settings.questionsPerRound,
      });

      // If not enough questions, try secondary age group
      if (consequenceQs.length < settings.questionsPerRound && ageGroups.length > 1) {
        const additionalQs = getLocalizedConsequenceQuestions(language, {
          ageGroup: ageGroups[1],
          difficulty: diff,
          count: settings.questionsPerRound - consequenceQs.length,
        });
        consequenceQs = [...consequenceQs, ...additionalQs];
      }

      if (consequenceQs.length > 0) {
        setConsequenceQuestionsState(consequenceQs);
        setCurrentConsequenceIndex(0);
        setGamePhase('consequence-playing');
      } else {
        // Fallback to regular MCQ if no consequence questions available
        setGamePhase('playing');
      }
    } else {
      setGamePhase('playing');
    }

    // Record precise start timestamp and TRACK GAME PLAY START
    const startTs = Date.now();
    setGameStartTs(startTs);
    AnalyticsService.trackEvent('GAME_PLAY_START', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: { difficulty: diff, mode: currentGameMode, startTimestamp: startTs }
    });
  }, [currentGameMode, player1Name, player2Name, isSinglePlayer, playGameStart, language, user]); // Add user

  const handleAnswer = useCallback((correct: boolean, timeLeft: number, selectedIndex: number | null) => {
    const question = questions[currentQuestionIndex];

    // PHASE 2: Track consecutive unhelpful choices for Reflection Gate
    // Per MASTER_DESIGN_FRAMEWORK: "Use reflection gates after 2-3 failed attempts"
    if (!correct) {
      const newCount = consecutiveUnhelpful + 1;
      setConsecutiveUnhelpful(newCount);

      // Trigger reflection gate after 3 consecutive unhelpful choices
      const threshold = difficulty === 'hard' || difficulty === 'expert' ? 2 : 3;

      if (newCount >= threshold && (currentGameMode === 'think-feel' || currentGameMode === 'logic-detectives')) {
        setPendingQuestionAdvance({ correct, timeLeft, selectedIndex });
        setShowReflectionGate(true);

        AnalyticsService.trackEvent('REFLECTION_GATE_TRIGGERED', {
          userId: user?.id,
          details: { consecutiveUnhelpful: newCount, questionIndex: currentQuestionIndex, difficulty, gameMode: currentGameMode }
        });

        return; // Don't advance question yet - wait for reflection
      }
    } else {
      setConsecutiveUnhelpful(0); // Reset counter on helpful choice
    }

    // NEW: Trigger Success Feedback
    if (correct) {
       // Logic Detectives Streak Tracking
       let streak = 0;
       if (currentGameMode === 'logic-detectives') {
           streak = logicStreak + 1;
       } else {
           // For Think & Feel - simplistic streak or based on recent history
           // For now, let's treat every 3rd correct as a streak moment
           const correctCount = (currentPlayer === 1 ? player1Stats.correctAnswers : player2Stats.correctAnswers) + 1;
           streak = correctCount;
       }

       if (streak > 0 && streak % 3 === 0) {
           triggerFeedback('correct_streak');
       } else {
           triggerFeedback('correct_subtle');
       }
    } else {
        triggerFeedback('incorrect');
    }

    const basePoints = correct ? 100 : 0;
    let bonusPoints = correct ? Math.floor(timeLeft * 10) : 0;

    // Logic Detectives Streak Bonus
    if (currentGameMode === 'logic-detectives') {
      if (correct) {
        const newStreak = logicStreak + 1;
        setLogicStreak(newStreak);
        // Bonus for streaks: +10 for 2 in a row, +20 for 3, etc.
        if (newStreak > 1) {
          bonusPoints += (newStreak - 1) * 10;
        }
      } else {
        setLogicStreak(0);
      }
    }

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
          } else if (difficulty === 'hard') {
            unlockLevel('expert');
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
            } else if (difficulty === 'hard') {
              unlockLevel('expert');
            }
            setGamePhase('review');
          }
        }
      }
    }, 500);
  }, [currentPlayer, currentQuestionIndex, questions, difficulty, unlockLevel, isSinglePlayer, gameSettings.questionsPerRound, currentGameMode, logicStreak, consecutiveUnhelpful, user]);

  // PHASE 2: Handle reflection gate completion
  const handleReflectionComplete = useCallback((response: ReflectionResponse) => {
    AnalyticsService.trackEvent('REFLECTION_COMPLETED', {
      userId: user?.id,
      details: {
        noticeOption: response.noticeOption,
        changeStrategy: response.changeStrategy,
        reflectionTimeMs: response.reflectionTimeMs,
        meaningfulEngagement: response.meaningfulEngagement,
      }
    });

    // Reset consecutive counter and hide gate
    setConsecutiveUnhelpful(0);
    setShowReflectionGate(false);

    // Continue with the pending question advance
    if (pendingQuestionAdvance) {
      const question = questions[currentQuestionIndex];

      // Simplified: just trigger feedback and advance
      triggerFeedback('incorrect');

      const newAnswer: PlayerAnswer = {
        questionIndex: currentQuestionIndex,
        selectedOptionIndex: pendingQuestionAdvance.selectedIndex,
        correct: pendingQuestionAdvance.correct,
        timeLeft: pendingQuestionAdvance.timeLeft,
      };

      if (currentPlayer === 1) {
        setPlayer1Answers(prev => [...prev, newAnswer]);
      } else {
        setPlayer2Answers(prev => [...prev, newAnswer]);
      }

      // Advance to next question
      setTimeout(() => {
        if (currentQuestionIndex < gameSettings.questionsPerRound - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
        } else {
          setGamePhase('review');
        }
      }, 300);

      setPendingQuestionAdvance(null);
    }
  }, [user, pendingQuestionAdvance, questions, currentQuestionIndex, currentPlayer, gameSettings.questionsPerRound, triggerFeedback]);

  const handleContinueFromReview = useCallback(() => {
    playVictory();
    
    // Save game session if player has a profile
    if (currentProfile) {
      saveGameSession({
        playerId: currentProfile.id,
        playerName: currentProfile.name,
        difficulty: difficulty as 'easy' | 'medium' | 'hard',
        score: player1Stats.score,
        correctAnswers: player1Stats.correctAnswers,
        totalQuestions: gameSettings.questionsPerRound,
        skills: player1Stats.skills,
        skillTotals,
      });
    }
    
    // TRACK GAME COMPLETE
    const endTs = Date.now();
    let timeSpentSeconds: number | null = null;
    if (gameStartTs) {
      timeSpentSeconds = Math.round((endTs - gameStartTs) / 1000);
    }
    AnalyticsService.trackEvent('GAME_COMPLETE', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: {
            score: player1Stats.score,
            correct: player1Stats.correctAnswers,
            timeSpentSeconds,
            startTimestamp: gameStartTs,
            endTimestamp: endTs
        }
    });

    // Trigger cloud sync after game completion (debounced)
    cloudSync?.pushAfterGame();

    setGamePhase('results');
  }, [playVictory, currentProfile, saveGameSession, difficulty, player1Stats, gameSettings.questionsPerRound, skillTotals, user, gameStartTs, cloudSync]); // Add cloudSync

  // PHASE 3: Handle consequence question completion
  const handleConsequenceComplete = useCallback((result: {
    questionId: string;
    choiceId: string;
    helpfulness: number;
    thinkingPattern: string;
    decisionTimeMs: number;
    helpful: boolean;
  }) => {
    const currentQ = consequenceQuestionsState[currentConsequenceIndex];

    // Update stats based on helpfulness
    const isHelpful = result.helpful;
    setPlayer1Stats(prev => ({
      ...prev,
      correctAnswers: prev.correctAnswers + (isHelpful ? 1 : 0),
      skills: {
        ...prev.skills,
        [currentQ.skill]: prev.skills[currentQ.skill] + (isHelpful ? 1 : 0),
      },
    }));

    // PHASE 4: Record thinking session for pattern tracking
    const userId = user?.id || currentProfile?.id || 'guest';
    ThinkingPatternService.recordSession(userId, {
      questionId: result.questionId,
      decisionTimeMs: result.decisionTimeMs,
      helpfulness: result.helpfulness,
      thinkingPattern: result.thinkingPattern,
      reflectionEngaged: difficulty !== 'easy', // Reflection shown for medium+
      strategyChanged: false, // TODO: Track if they changed their initial selection
    });

    // Track analytics
    AnalyticsService.trackEvent('CONSEQUENCE_CHOICE_MADE', {
      userId: user?.id,
      details: {
        questionId: result.questionId,
        choiceId: result.choiceId,
        helpfulness: result.helpfulness,
        thinkingPattern: result.thinkingPattern,
        decisionTimeMs: result.decisionTimeMs,
        skill: currentQ.skill,
      }
    });

    // PHASE 7: A/B Test tracking
    if (abTestSessionId) {
      ABTestingService.recordQuestionInteraction(abTestSessionId, {
        started: true,
        completed: true,
        reflectionEngaged: difficulty !== 'easy',
        wasHelpful: isHelpful,
      });
    }

    // Move to next question or finish
    if (currentConsequenceIndex < consequenceQuestionsState.length - 1) {
      setCurrentConsequenceIndex(prev => prev + 1);
    } else {
      // Game complete - go to results
      // End A/B test session
      if (abTestSessionId) {
        ABTestingService.endSession(abTestSessionId);
      }
      playVictory();
      setGamePhase('results');
    }
  }, [consequenceQuestionsState, currentConsequenceIndex, user, playVictory, currentProfile, difficulty, abTestSessionId]);

  const handleSudokuComplete = useCallback((score: number, correct: number, total: number) => {
    setSudokuScore(score);
    setSudokuCorrect(correct);
    setSudokuTotal(total);
    // Trigger cloud sync after Sudoku completion
    cloudSync?.pushAfterGame();
    setGamePhase('sudoku-results');
  }, [cloudSync]);

  const handlePlayAgain = useCallback(() => {
    handleSelectDifficulty(difficulty);
  }, [difficulty, handleSelectDifficulty]);

  const handleChangeDifficulty = useCallback(() => {
    setGamePhase('difficulty');
  }, []);

  const handleGoHome = useCallback(() => {
    setGamePhase('mode-select');
  }, []);

  const handleBackToModeSelect = useCallback(() => {
    setGamePhase('mode-select');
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
    setGamePhase('mode-select');
  }, []);

  const handleAdminBack = useCallback(() => {
    window.history.replaceState({}, '', window.location.pathname);
    setGamePhase('mode-select');
  }, []);

  // Add Yoga completion handler
  const handleYogaComplete = useCallback(() => {
    // Maybe track simple completion analytics
    AnalyticsService.trackEvent('GAME_COMPLETE', {
        userId: user?.id,
        details: { mode: 'yoga-kids' }
    });
    // Trigger cloud sync
    cloudSync?.pushAfterGame();
    setGamePhase('mode-select'); // Go back to start
  }, [user, cloudSync]);

  // Add Clock Quest completion handler
  const handleClockComplete = useCallback((score: number) => {
    AnalyticsService.trackEvent('GAME_COMPLETE', {
        userId: user?.id,
        details: { mode: 'clock-quest', score }
    });
    // Trigger cloud sync
    cloudSync?.pushAfterGame();
    setGamePhase('mode-select');
  }, [user, cloudSync]);

  // Get time limit based on difficulty
  const getTimeLimit = () => {
    if (currentGameMode === 'think-feel') {
      return thinkFeelTimeLimits[difficulty];
    }
    return gameSettings.timeLimits[difficulty as 'easy' | 'medium' | 'hard'] || 30;
  };

  // Sound toggle button component
  const SoundToggle = () => (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSound}
      className="fixed top-4 right-4 z-50 rounded-full bg-background/80 backdrop-blur-sm shadow-md min-h-[48px] min-w-[48px]"
      title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
    >
      {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
    </Button>
  );

  // Language toggle button component
  const LanguageToggle = () => {
    // Hide language toggle during active gameplay phases to reduce clutter
    if (['playing', 'lego-playing', 'sudoku-playing', 'yoga-playing', 'clock-playing', 'hanoi', 'santa-delivery'].includes(gamePhase)) return null;

    return (
      <div className="fixed top-4 right-4 z-50 flex gap-2 items-center">
        <UserMenu />
        <Button
          variant="outline"
          size="icon"
          className="rounded-full bg-background/80 backdrop-blur-sm shadow-sm border-2 border-primary/20 hover:border-primary"
          onClick={() => setLanguage(null)} // This triggers the language selector overlay
        >
          <Globe className="h-5 w-5 text-primary" />
        </Button>
      </div>
    );
  };

  // Quit Game button component
  const QuitGameButton = () => {
    return null;
  };

  // Show language selector first if not selected
  if (!isLanguageSelected) {
    return <LanguageSelector />;
  }

  // --- FORCE CONTACT STEP ---
  // If language is selected but we don't have contact info (and not trying to be admin), block with ContactWall
  if (!user.emailOrPhone && gamePhase !== 'admin-login' && gamePhase !== 'admin') {
     return <ContactWall />;
  }

  // Admin screens
  if (gamePhase === 'admin-login') {
    return (
      <AdminLogin
        onLogin={handleAdminLogin}
        onBack={() => setGamePhase('profile')} // Changed 'start' to 'profile' as 'start' is not a valid GamePhase
      />
    );
  }

  if (gamePhase === 'admin') {
    return <AdminPanel onLogout={handleAdminLogout} />;
  }

  return (
    <>
      <SoundToggle />
      <LanguageToggle />
      <QuitGameButton />

      {gamePhase === 'playing' && (
        <ScoreBoard
          player1Name={player1Name}
          player2Name={player2Name}
          player1Score={player1Stats.score}
          player2Score={player2Stats.score}
          currentRound={currentQuestionIndex + 1}
          totalRounds={gameSettings.questionsPerRound}
          isSinglePlayer={isSinglePlayer}
          player1Skills={player1Stats.skills}
          player2Skills={player2Stats.skills}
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
            onBack={() => setLanguage(null)}
          />
        )}

        {gamePhase === 'mode-select' && (
          <GameModeSelect
            playerName={currentProfile?.name || player1Name}
            playerAvatar={currentProfile?.avatar}
            onSelectMode={handleSelectGameMode}
            onSwitchProfile={() => setGamePhase('profile')}
            onShowLeaderboard={handleShowLeaderboard}
            onShowSkills={currentProfile ? handleShowSkills : undefined}
            onAdminAccess={() => setGamePhase('admin-login')}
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
          <UnifiedDifficultySelect
            gameMode={currentGameMode}
            playerName={player1Name}
            player2Name={player2Name}
            isSinglePlayer={isSinglePlayer}
            onSelectDifficulty={handleSelectDifficulty}
            onBack={handleBackToModeSelect}
            unlockedLevels={unlockedLevels}
          />
        )}

        {gamePhase === 'playing' && questions.length > 0 && questions[currentQuestionIndex] && (
          <>
            <SuccessAnimation feedback={feedback} />
            <QuestionCard
              key={`${currentQuestionIndex}-${currentPlayer}`}
              question={questions[currentQuestionIndex]}
              currentPlayer={currentPlayer}
              playerName={currentPlayer === 1 ? player1Name : player2Name}
              timeLimit={getTimeLimit()}
              onAnswer={handleAnswer}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={gameSettings.questionsPerRound}
              onQuit={handleGoHome}
              ageGroup={
                // Map difficulty to age group for age-appropriate timer
                // Per MASTER_DESIGN_FRAMEWORK: young children should NOT see timer pressure
                difficulty === 'easy' ? '5-7' :
                difficulty === 'medium' ? '8-10' :
                difficulty === 'hard' ? '11-13' : '14-17'
              }
            />

            {/* PHASE 2: Reflection Gate - triggers after consecutive unhelpful choices */}
            {showReflectionGate && (
              <ReflectionGate
                recentChoices={[]} // TODO: Pass actual recent choices for display
                onContinue={handleReflectionComplete}
                playerName={currentPlayer === 1 ? player1Name : player2Name}
                currentSkill={questions[currentQuestionIndex]?.skill}
              />
            )}
          </>
        )}

        {/* PHASE 3: Consequence-Based Questions - per MASTER_DESIGN_FRAMEWORK */}
        {gamePhase === 'consequence-playing' && consequenceQuestionsState.length > 0 && (
          <div className="pt-8">
            {/* Progress indicator */}
            <div className="max-w-2xl mx-auto px-4 mb-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                <span className="font-medium">{player1Name}</span>
                <span>
                  {currentConsequenceIndex + 1} / {consequenceQuestionsState.length}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300 rounded-full"
                  style={{ width: `${((currentConsequenceIndex + 1) / consequenceQuestionsState.length) * 100}%` }}
                />
              </div>
            </div>

            <ConsequenceCard
              key={consequenceQuestionsState[currentConsequenceIndex].id}
              question={consequenceQuestionsState[currentConsequenceIndex]}
              onComplete={handleConsequenceComplete}
              onQuit={handleGoHome}
              showReflection={difficulty !== 'easy'} // Show reflection for ages 8+
            />
          </div>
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
          <div className="space-y-6">
            <GameResults
              player1Stats={player1Stats}
              player2Stats={player2Stats}
              difficulty={difficulty as 'easy' | 'medium' | 'hard'}
              onPlayAgain={handlePlayAgain}
              onChangeDifficulty={handleChangeDifficulty}
              onGoHome={handleGoHome}
              isSinglePlayer={isSinglePlayer}
            />

            {/* Phase 7: Parent Insights Card - Shows thinking patterns */}
            {isSinglePlayer && (currentProfile?.id || user?.id) && (
              <div className="max-w-2xl mx-auto px-4 pb-8">
                <ParentInsightsCard
                  userId={currentProfile?.id || user?.id || 'guest'}
                  playerName={player1Name}
                />
              </div>
            )}
          </div>
        )}

        {gamePhase === 'sudoku-playing' && (
          <SudokuGame
            difficulty={difficulty}
            // playerName={player1Name}
            onComplete={handleSudokuComplete}
            onQuit={handleGoHome}
          />
        )}

        {gamePhase === 'sudoku-results' && (
          <SudokuResults
            playerName={player1Name}
            score={sudokuScore}
            correctAnswers={sudokuCorrect}
            totalCells={sudokuTotal}
            difficulty={difficulty}
            onPlayAgain={handlePlayAgain}
            onChangeDifficulty={handleChangeDifficulty}
            onGoHome={handleGoHome}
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

        {/* LEGO Module */}
        {gamePhase === 'lego-category' && (
          <LegoCategorySelect
            onSelectCategory={handleSelectLegoCategory}
            onBack={handleGoHome}
          />
        )}

        {gamePhase === 'lego-games' && selectedLegoCategory && (
          <LegoGameList
            category={selectedLegoCategory}
            onSelectGame={handleSelectLegoGame}
            onBack={() => setGamePhase('lego-category')}
          />
        )}

        {gamePhase === 'lego-playing' && selectedLegoGame && (
          <LegoBuilder
            game={selectedLegoGame}
            onComplete={() => {
              cloudSync?.pushAfterGame();
              setGamePhase('lego-games');
            }}
            onQuit={() => setGamePhase('lego-games')}
          />
        )}

        {gamePhase === 'yoga-playing' && (
          <YogaGame
             onComplete={handleYogaComplete}
             onQuit={() => setGamePhase('mode-select')}
          />
        )}

        {gamePhase === 'clock-playing' && (
          <ClockQuest
            playerName={currentProfile?.name || player1Name}
            onQuit={() => setGamePhase('mode-select')}
            onComplete={handleClockComplete}
          />
        )}

        {gamePhase === 'hanoi' && (
          <TowerHanoiRoute onBackToModes={() => setGamePhase('mode-select')} />
        )}

        {gamePhase === 'santa-delivery' && (
          <SantaDeliveryRoute onBackToModes={() => setGamePhase('mode-select')} />
        )}
      </div>
    </>
  );
};

export default ThinkFeelGame;
