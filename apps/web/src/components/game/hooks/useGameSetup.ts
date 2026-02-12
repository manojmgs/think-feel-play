import { useCallback } from 'react';

import type { DifficultyLevel, GameModeId } from '@/data/contentTemplates';
import { getStoredSettings, getStoredQuestions, type GameSettings, type Question } from '@/data/questions';
import { getStoredMultiLangQuestions, getLocalizedQuestion } from '@/data/multiLangQuestions';
import { selectQuestionsForRound } from '@/services/game/QuestionSelector';
import { GAME_CONFIG } from '@/config/gameConfig';
import { featureFlags } from '@/config/featureFlags';
import { loadDailyUsage, recordPlay, canPlayToday } from '@/lib/usageLimits';
import { canAccessDifficulty } from '@/lib/accessControl';
import { AnalyticsService } from '@/services/AnalyticsService';
import { ABTestingService } from '@/services/ABTestingService';
import ScenarioQuestionsAPI from '@/api/scenarioQuestions';
import ConsequenceQuestionsAPI from '@/api/consequenceQuestions';
import { toast } from 'sonner';
import { questionHistoryService } from '@/services/QuestionHistoryService';
import ApiClient from '@/services/api/ApiClient';

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { SupportedLanguage } from '@/contexts/LanguageContext';
import type { UserProfile } from '@/contexts/AuthContext';

export type UseGameSetupPhase =
  | 'difficulty'
  | 'playing'
  | 'consequence-playing'
  | 'scenario-playing'
  | 'sudoku-playing';

export interface PlayerStatsLike {
  name: string;
  score: number;
  correctAnswers: number;
  skills: Record<string, number>;
}

export interface SkillTotalsLike {
  emotion: number;
  logic: number;
  empathy: number;
  'problem-solving': number;
}

export interface UseGameSetupParams {
  user: { id: string; role: string; emailOrPhone?: string };
  language: SupportedLanguage;
  currentProfileId?: string;

  currentGameMode: GameModeId;
  isSinglePlayer: boolean;
  player1Name: string;
  player2Name: string;

  playGameStart: () => void;

  // setters
  setDifficulty: (diff: DifficultyLevel) => void;
  setGameSettings: (settings: GameSettings) => void;
  setQuestions: (questions: Question[]) => void;
  setCurrentQuestionIndex: (index: number) => void;
  setCurrentPlayer: (player: 1 | 2) => void;
  setPlayer1Answers: (answers: unknown[]) => void;
  setPlayer2Answers: (answers: unknown[]) => void;
  setSkillTotals: (totals: SkillTotalsLike) => void;
  setPlayer1Stats: (stats: PlayerStatsLike) => void;
  setPlayer2Stats: (stats: PlayerStatsLike) => void;

  setScenarioQuestionsState: (qs: ScenarioQuestion[]) => void;
  setCurrentScenarioIndex: (index: number) => void;

  setConsequenceQuestionsState: (qs: ConsequenceQuestion[]) => void;
  setCurrentConsequenceIndex: (index: number) => void;

  setAbTestSessionId: (id: string | null) => void;
  setGameStartTs: (ts: number) => void;

  setGamePhase: (phase: UseGameSetupPhase) => void;
}

export interface UseGameSetupReturn {
  handleSelectDifficulty: (diff: DifficultyLevel) => void;
}

export function useGameSetup(params: UseGameSetupParams): UseGameSetupReturn {
  const {
    user,
    language,
    currentProfileId,
    currentGameMode,
    isSinglePlayer,
    player1Name,
    player2Name,
    playGameStart,
    setDifficulty,
    setGameSettings,
    setQuestions,
    setCurrentQuestionIndex,
    setCurrentPlayer,
    setPlayer1Answers,
    setPlayer2Answers,
    setSkillTotals,
    setPlayer1Stats,
    setPlayer2Stats,
    setScenarioQuestionsState,
    setCurrentScenarioIndex,
    setConsequenceQuestionsState,
    setCurrentConsequenceIndex,
    setAbTestSessionId,
    setGameStartTs,
    setGamePhase,
  } = params;

  const handleSelectDifficulty = useCallback(
    async (diff: DifficultyLevel) => {
      // Safety guard: ensure user can actually access this difficulty
      // Map minimal user object to full UserProfile required by helpers
      const mapRoleToUserType = (role?: string): UserProfile['userType'] => {
        if (!role) return 'player';
        const r = role.toLowerCase();
        if (r.includes('teacher')) return 'teacher-admin';
        if (r.includes('parent')) return 'parent-admin';
        if (r.includes('college')) return 'college-admin';
        return 'player';
      };

      const typedUser: UserProfile = {
        id: (user && (user as any).id) || String(Math.random()).slice(2),
        role: (user && (user as any).role) as any || 'freePlayer',
        userType: mapRoleToUserType((user && (user as any).role) as string),
        emailOrPhone: (user && (user as any).emailOrPhone) || undefined,
      };

      if (!canAccessDifficulty(typedUser, diff)) {
        AnalyticsService.trackEvent('DIFFICULTY_ACCESS_VIOLATION', {
          userId: user?.id,
          details: { difficulty: diff, role: user.role },
        });
        setGamePhase('difficulty');
        return;
      }

      // Daily limits
      if (featureFlags.dailyLimit) {
        const usage = loadDailyUsage();

        if (!canPlayToday(typedUser, diff, usage)) {
          AnalyticsService.trackEvent('USAGE_LIMIT_REACHED', {
            userId: user?.id,
            details: {
              difficulty: diff,
              role: user.role,
              date: new Date().toISOString().split('T')[0],
            },
          });

          toast('🎉 You played a lot today!', {
            description:
              'You played a lot today in this level! Come back tomorrow or ask a grown-up to unlock more fun.',
            duration: 5000,
          });

          console.log(`[Limit] User ${user.id} (${user.role}) reached limit for ${diff}`);
          setGamePhase('difficulty');
          return;
        }

        recordPlay(typedUser, diff, usage);
      }

      setDifficulty(diff);

      // Logic Detectives uses ScenarioQuestions
      if (currentGameMode === 'logic-detectives') {
        // Map difficulty to appropriate ageBand (simplified - actual age filtering happens in question selection)
        const ageBand = diff === 'easy' ? '8-12' : '12-15';
        const studentAge = ageBand === '8-12' ? 10 : 14;

        // Get all available questions
        const allScenarioQs = ScenarioQuestionsAPI.list({ ageBand });

        // Use QuestionHistoryService to prevent repetition
        const studentId = currentProfileId || user?.id || 'guest';
        const scenarioQs = questionHistoryService.getNextQuestions(
          studentId,
          allScenarioQs,
          getStoredSettings().questionsPerRound,
          studentAge,
          'logic-detectives',
          diff
        );

        // Check pool health
        const poolStats = questionHistoryService.getPoolStats(
          studentId,
          allScenarioQs,
          studentAge,
          'logic-detectives',
          diff
        );

        if (!poolStats.poolHealthy) {
          console.warn(
            `⚠️ Scenario question pool low: ${poolStats.totalQuestions} total, ${poolStats.unseenQuestions} unseen`
          );
        }

        setScenarioQuestionsState(scenarioQs);
        setCurrentScenarioIndex(0);
        playGameStart();
        setGamePhase('scenario-playing');
        return;
      }

      if (currentGameMode === 'spanish-sudoku') {
        playGameStart();
        setGamePhase('sudoku-playing');
        return;
      }

      // Think & Feel setup
      const settings = getStoredSettings();
      setGameSettings(settings);

      const questionDifficulty = diff === 'expert' ? 'hard' : (diff as 'easy' | 'medium' | 'hard');
      const questionCount = isSinglePlayer ? settings.questionsPerRound : settings.questionsPerRound * 2;

      let gameQuestions: Question[];
      try {
        // Try backend prioritized selection first (requires profile)
        const studentId = currentProfileId || user?.id || null;
        if (studentId) {
          const res = await ApiClient.questions.forProfile(Number(studentId), { difficulty: questionDifficulty, limit: questionCount });
          if (res && res.data && Array.isArray(res.data.questions)) {
            const qlist = res.data.questions as Array<{
              id: number;
              question_data: Record<string, unknown>;
              translations?: Record<string, Record<string, unknown>>;
              skill_focus?: string;
              difficulty?: string;
              age_group?: string;
            }>;
            // Map translations/localization
            gameQuestions = qlist.map((q) => {
              // q.question_data contains scenario and options; translations may have language keys
              const localized = q.translations && q.translations[language]
                ? q.translations[language]
                : q.question_data;

              return {
                id: `custom-${q.id}`,
                story: localized.story || localized.scenario || localized.prompt || '',
                question: localized.question || localized.prompt || '',
                options: localized.options || localized.choices || [],
                skill: q.skill_focus || (localized.skill || 'emotion'),
                difficulty: q.difficulty || questionDifficulty,
                ageGroup: q.age_group || '5-7',
                translations: q.translations || {}
              } as unknown as Question;
            }).slice(0, questionCount);
          } else {
            // fallback to local storage selection when API returns unexpected shape
            throw new Error('Backend returned empty or invalid questions');
          }
        } else {
          throw new Error('No profile id');
        }
      } catch (e) {
        console.warn('Error fetching prioritized questions from backend, falling back to local pool', e);
        try {
          const multiLangSystem = getStoredMultiLangQuestions();
          const systemTF = multiLangSystem
            .filter((q) => !q.id.startsWith('logic-'))
            .map((q) => getLocalizedQuestion(q, language));

          const allStored = getStoredQuestions();
          const userTF = allStored.filter(
            (q) => q.skill !== 'logic' && q.id.startsWith(GAME_CONFIG.USER_ID_PREFIX)
          );

          const allTFCandidates = [...systemTF, ...userTF];
          gameQuestions = selectQuestionsForRound(
            allTFCandidates,
            questionDifficulty,
            (q) => q.skill !== 'logic',
            questionCount,
            language as SupportedLanguage | null
          );
        } catch (err2) {
          console.warn('Error loading questions, falling back to defaults', err2);
          const all = getStoredQuestions();
          const filtered = all.filter((q) => q.difficulty === questionDifficulty && q.skill !== 'logic');
          gameQuestions = filtered.sort(() => Math.random() - 0.5).slice(0, questionCount);
        }
      }

      setQuestions(gameQuestions);
      setCurrentQuestionIndex(0);
      setCurrentPlayer(1);
      setPlayer1Answers([]);
      setPlayer2Answers([]);

      // Skill totals for this round
      const totals: SkillTotalsLike = { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 };
      gameQuestions.slice(0, settings.questionsPerRound).forEach((q) => {
        const key = q.skill as keyof SkillTotalsLike;
        if (totals[key] != null) totals[key] += 1;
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

      // A/B session
      const sessionUserId = user?.id || currentProfileId || 'guest';
      const useConsequenceMode = featureFlags.consequenceBasedQuestions && currentGameMode === 'think-feel';

      const sessionId = ABTestingService.startSession('consequence-vs-mcq-v1', sessionUserId);
      setAbTestSessionId(sessionId);

      if (useConsequenceMode) {
        const ageGroupMap: Record<string, string> = {
          easy: '5-7',
          medium: '8-10',
          hard: '11-13',
          expert: '14-17',
        };

        const ageGroup = ageGroupMap[diff] || '5-7';
        const ageGroups = diff === 'easy' ? ['3-5', '5-7'] : [ageGroup];

        // Get age for anti-repetition logic
        const studentAge = ageGroup === '3-5' ? 4 :
                          ageGroup === '5-7' ? 6 :
                          ageGroup === '8-10' ? 9 :
                          ageGroup === '11-13' ? 12 : 15;

        let allConsequenceQs = ConsequenceQuestionsAPI.listLocalized(language, {
           ageGroup: ageGroups[0],
           difficulty: diff === 'expert' ? 'expert' : diff,
         });

         if (allConsequenceQs.length < settings.questionsPerRound && ageGroups.length > 1) {
           const additionalQs = ConsequenceQuestionsAPI.listLocalized(language, {
             ageGroup: ageGroups[1],
             difficulty: diff,
           });
           allConsequenceQs = [...allConsequenceQs, ...additionalQs];
         }

        // Use QuestionHistoryService to prevent repetition
        const studentId = currentProfileId || user?.id || 'guest';
        const consequenceQs = questionHistoryService.getNextQuestions(
          studentId,
          allConsequenceQs,
          settings.questionsPerRound,
          studentAge,
          'think-feel',
          diff
        );

        // Check pool health and warn if low
        const poolStats = questionHistoryService.getPoolStats(
          studentId,
          allConsequenceQs,
          studentAge,
          'think-feel',
          diff
        );

        if (!poolStats.poolHealthy) {
          console.warn(
            `⚠️ Question pool low: ${poolStats.totalQuestions} total, ${poolStats.unseenQuestions} unseen`
          );
        }

        if (consequenceQs.length > 0) {
          setConsequenceQuestionsState(consequenceQs);
          setCurrentConsequenceIndex(0);
          setGamePhase('consequence-playing');
        } else {
          setGamePhase('playing');
        }
      } else {
        setGamePhase('playing');
      }

      const startTs = Date.now();
      setGameStartTs(startTs);
      AnalyticsService.trackEvent('GAME_PLAY_START', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: { difficulty: diff, mode: currentGameMode, startTimestamp: startTs },
      });
    },
    [
      user,
      language,
      currentProfileId,
      currentGameMode,
      isSinglePlayer,
      player1Name,
      player2Name,
      playGameStart,
      setDifficulty,
      setGameSettings,
      setQuestions,
      setCurrentQuestionIndex,
      setCurrentPlayer,
      setPlayer1Answers,
      setPlayer2Answers,
      setSkillTotals,
      setPlayer1Stats,
      setPlayer2Stats,
      setScenarioQuestionsState,
      setCurrentScenarioIndex,
      setConsequenceQuestionsState,
      setCurrentConsequenceIndex,
      setAbTestSessionId,
      setGameStartTs,
      setGamePhase,
    ]
  );

  return { handleSelectDifficulty };
}
