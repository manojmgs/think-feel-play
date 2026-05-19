import { useCallback } from 'react';

import type { DifficultyLevel, GameModeId } from '@/data/contentTemplates';
import { getStoredSettings, getStoredQuestions, type GameSettings, type Question } from '@/data/questions';
import { getStoredMultiLangQuestions, getLocalizedQuestion } from '@/data/multiLangQuestions';
import { selectQuestionsForRound } from '@/services/game/QuestionSelector';
import { GAME_CONFIG } from '@/config/gameConfig';
import { featureFlags } from '@/config/featureFlags';
import { loadDailyUsage, recordPlay, canPlayToday } from '@/lib/usageLimits';
import { isLevelAllowed } from '@/components/game/think-feel/engine/ageBand';
import { AnalyticsService } from '@/services/AnalyticsService';
import { ABTestingService } from '@/services/ABTestingService';
import ScenarioQuestionsAPI from '@/api/scenarioQuestions';
import ConsequenceQuestionsAPI from '@/api/consequenceQuestions';
import { toast } from 'sonner';
import { questionHistoryService } from '@/services/QuestionHistoryService';
import ApiClient from '@/services/api/ApiClient';
import { getAgeBandFromAge, type AgeBand } from '@pequemente/config/ageBands';

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { SupportedLanguage } from '@/contexts/i18n';
import type { UserProfile } from '@/contexts/AuthCore';
import type { GamePhaseShell } from '../ThinkFeelGameShell';

/**
 * @deprecated UseGameSetupPhase is replaced by GamePhaseShell.
 * Kept as alias for backward compat during migration.
 */
export type UseGameSetupPhase = GamePhaseShell;

export interface PlayerStatsLike {
  name: string;
  /** @deprecated — scores violate Commandment #3 (no extrinsic rewards). Retained for legacy compat. */
  score: number;
  /** @deprecated — use qualityRank instead of correct/wrong. Retained for legacy compat. */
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
  /** Child's age from profile — drives age-band selection instead of difficulty picker */
  childAge?: number;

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

  setGamePhase: (phase: GamePhaseShell) => void;
}

export interface UseGameSetupReturn {
  handleSelectDifficulty: (diff: DifficultyLevel) => void;
  /** Start game using child's age band — no difficulty picker needed */
  handleStartByAge: () => void;
}

/**
 * Derive the correct DifficultyLevel from the child's age using AgeBandAdvisor logic.
 * This replaces the manual difficulty picker for child players.
 */
function getAgeBandDifficulty(age: number): DifficultyLevel {
  if (age <= 7) return 'easy';
  if (age <= 10) return 'medium';
  if (age <= 13) return 'hard';
  return 'expert';
}

/**
 * Get the age group string from numeric age for question filtering.
 */
function getAgeGroupFromAge(age: number): string {
  const band: AgeBand = getAgeBandFromAge(age);
  return band; // '3-5', '5-7', '8-10', '11-13', '14-17'
}

export function useGameSetup(params: UseGameSetupParams): UseGameSetupReturn {
  const {
    user,
    language,
    currentProfileId,
    childAge,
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

  /**
   * Core game setup logic — shared between handleSelectDifficulty and handleStartByAge.
   * Age-band driven: the child's profile age determines content, not a premium/hard gate.
   */
  const setupGame = useCallback(
    async (diff: DifficultyLevel) => {
      // Age-band safety: block levels that are above the child's cognitive readiness
      const playerAge = childAge ?? 8; // fallback to 8 (Young Thinkers) if age unknown
      if (!isLevelAllowed(diff, playerAge)) {
        AnalyticsService.trackEvent('AGE_BAND_GATE_BLOCKED', {
          userId: user?.id,
          details: { difficulty: diff, age: playerAge, ageBand: getAgeGroupFromAge(playerAge) },
        });
        toast('🌟 Let\'s try something just right for you!', {
          description: 'We picked content matched to your learning level.',
          duration: 3000,
        });
        // Downgrade to the highest allowed difficulty for this age
        diff = getAgeBandDifficulty(playerAge);
      }

      // Daily limits (role-based, not difficulty-premium gated)
      if (featureFlags.dailyLimit) {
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

          toast('🎉 You explored so much today!', {
            description:
              'You learned a lot today! Come back tomorrow for more adventures.',
            duration: 5000,
          });

          console.log(`[Limit] User ${user.id} (${user.role}) reached limit for ${diff}`);
          setGamePhase('mode-select');
          return;
        }

        recordPlay(typedUser, diff, usage);
      }

      setDifficulty(diff);

      // Age-band derived values
      const ageGroup = getAgeGroupFromAge(playerAge);
      const studentId = currentProfileId || user?.id || 'guest';

      // ── Logic Detectives: age-band driven scenario questions ──
      if (currentGameMode === 'logic-detectives') {
        const allScenarioQs = ScenarioQuestionsAPI.list({ ageBand: ageGroup });

        const scenarioQs = questionHistoryService.getNextQuestions(
          studentId,
          allScenarioQs,
          getStoredSettings().questionsPerRound,
          playerAge,
          'logic-detectives',
          diff
        );

        const poolStats = questionHistoryService.getPoolStats(
          studentId,
          allScenarioQs,
          playerAge,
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

      // ── Spanish Sudoku ──
      if (currentGameMode === 'spanish-sudoku') {
        playGameStart();
        setGamePhase('sudoku-playing');
        return;
      }

      // ── Think & Feel setup ──
      const settings = getStoredSettings();
      setGameSettings(settings);

      const questionDifficulty = diff === 'expert' ? 'hard' : (diff as 'easy' | 'medium' | 'hard');
      const questionCount = isSinglePlayer ? settings.questionsPerRound : settings.questionsPerRound * 2;

      let gameQuestions: Question[];
      try {
        if (studentId && studentId !== 'guest') {
          const loadQuestionsForProfile = ApiClient.questions.forProfile as unknown as (
            profileId: string,
            params?: { difficulty?: string; limit?: number }
          ) => Promise<{ data: { questions: unknown[] } | null; error: string | null; status: number }>;
          const res = await loadQuestionsForProfile(studentId, { difficulty: questionDifficulty, limit: questionCount });
          if (res && res.data && Array.isArray(res.data.questions)) {
            const qlist = res.data.questions as Array<{
              id: string;
              question_data: Record<string, unknown>;
              translations?: Record<string, Record<string, unknown>>;
              skill_focus?: string;
              difficulty?: string;
              age_group?: string;
            }>;
            gameQuestions = qlist.map((q) => {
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
                ageGroup: q.age_group || ageGroup,
                translations: q.translations || {}
              } as unknown as Question;
            }).slice(0, questionCount);
          } else {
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
        // Age-band driven — no hardcoded difficulty→ageGroup map
        const ageGroups = playerAge <= 5 ? ['3-5', '5-7'] : [ageGroup];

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

        const consequenceQs = questionHistoryService.getNextQuestions(
          studentId,
          allConsequenceQs,
          settings.questionsPerRound,
          playerAge,
          'think-feel',
          diff
        );

        const poolStats = questionHistoryService.getPoolStats(
          studentId,
          allConsequenceQs,
          playerAge,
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
        details: {
          difficulty: diff,
          mode: currentGameMode,
          ageBand: ageGroup,
          childAge: playerAge,
          startTimestamp: startTs,
        },
      });
    },
    [
      user,
      language,
      currentProfileId,
      childAge,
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

  /**
   * Legacy difficulty selector handler.
   * Still supported for teacher/admin overrides, but
   * enforces age-band gating instead of premium gating.
   */
  const handleSelectDifficulty = useCallback(
    (diff: DifficultyLevel) => {
      void setupGame(diff);
    },
    [setupGame]
  );

  /**
   * Age-band auto-start: derives difficulty from the child's profile age.
   * This is the architect-aligned path — no difficulty picker needed.
   */
  const handleStartByAge = useCallback(() => {
    const age = childAge ?? 8;
    const diff = getAgeBandDifficulty(age);
    void setupGame(diff);
  }, [childAge, setupGame]);

  return { handleSelectDifficulty, handleStartByAge };
}
