// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * LanguageBee Main Container — Multi-Language + CEFR
 *
 * Additions over original:
 * 1. Multi-language state (multiLangProgressRepository)
 * 2. Passes sessionKey (language + CEFR) to every game component
 * 3. Records language-aware session results + level-up detection
 * 4. Language onboarding on first launch
 * 5. All game names via tUI() — never hardcoded English
 *
 * Non-breaking: existing UnifiedSessionService, ReflectionGate, unlock
 * logic are unchanged. New language props are additive.
 */

import { useState, useCallback, useMemo, useEffect } from 'react';
import { TodayWithBeeHome } from './home-v2/TodayWithBeeHome';
import { HomeTabBar, type HomeTab } from './home-v2/HomeTabBar';
import { MistakeMapHome, type MistakeMapQueueItem } from './home-v2/MistakeMapHome';
import { PlacementCheck } from './PlacementCheck';
import { FlashcardGame } from './FlashcardGame';
import { SentenceToWordGame } from './SentenceToWordGame';
import { PronunciationGame } from './PronunciationGame';
import { EmotionMatchingGame } from './EmotionMatchingGame';
import { MeaningToWordGame } from './MeaningToWordGame';
import { WordChallengeGame } from './WordChallengeGame';
import { BeeCafeGame } from './BeeCafeGame';
import { GrammarGame } from './GrammarGame';
import { LanguageBeeResults } from './LanguageBeeResults';
import { BrowserLocalStorageAdapter } from '@/components/game/infra/storage/browserLocalStorageAdapter';
import {
  loadLanguageBeeUnlockState,
  recordSessionResultAndMaybeUnlock,
  getHighestUnlockedBand,
} from './domain/languageBeeUnlockRepository';
import {
  loadProgressState,
  recordGameSession,
  getBestAccuracyByGameType,
  type LanguageBeeProgressState,
} from './domain/languageBeeProgressRepository';
import {
  loadMultiLangState,
  defaultMultiLangState,
  switchActiveLanguage,
  setSupportLanguage,
  recordLangSession,
  applyPlacement,
  type MultiLangProgressState,
} from './domain/multiLangProgressRepository';
import { shouldOfferPlacement } from './engine/placement';
import { shouldOfferBrainBreak } from './engine/brainBreak';
import { RegulationAnchor } from '@/components/game/regulation/RegulationAnchor';
import { resolvePracticeMode, shouldRecordAdaptiveProgress } from './engine/practiceFocus';
import { brainSkillForGameType } from './engine/brainSkill';
import { buildReviewWords, type LanguageBeeReviewWord } from './engine/reviewWords';
import { recordSessionMistakes, applyRepairAttempt, getOpenMistakes } from './domain/mistakeRepository';
import { selectGardenPlants, routeToWorld, buildMistakeMap, buildRevisionQueue, gardenPlantCap } from './engine/mistakes';
import { resolveConceptLabel } from './domain/conceptLabel';
import { SessionEndGarden, type GardenPlant } from './SessionEndGarden';
import { offlineKv } from '@/services/storage/offlineDb';
import { UnifiedSessionService, createLanguageBeeSession, getCurrentProfileId } from '@/services/game/UnifiedSessionService';
import { ReflectionStep } from './ReflectionStep';
import { shouldReflect, type ReflectionResult } from './engine/reflection';
import { saveReflection } from './domain/reflectionRepository';
import { captureLanguageBeeReflection } from './domain/captureLanguageBeeReflection';
import { getReflectionService } from '@/services/reflection/reflectionService';
import { getDeviceId } from '@/hooks/profile/utils';
import { persistThenReflect } from '@/components/game/reflection/reflectAfterPersist';

import type { AgeBand, LanguageGameType, LanguageGameResults } from '@pequemente/shared/types/languagebee';
import type { TargetLanguage, CEFRLevel, LanguageSessionKey, SupportLanguage } from './types/languageBeeLanguage';
import type { MistakeEvent } from './types/mistakes';
import { tUI } from './i18n/i18n';
import { resolveLanguageBeeUiLanguage } from './i18n/sessionLanguage';
import { getPilotStoryId, PILOT_CONFIG } from './domain/pilotConfig';

type Screen = 'home' | 'game' | 'brain-break' | 'results' | 'garden' | 'mistake-map';

function getCompletedPilotCafeSessionCount(profileId: string): number {
  return UnifiedSessionService
    .getSessionsForProfile(getCurrentProfileId(profileId))
    .filter((session) => session.gameId === 'languagebee-bee-cafe').length;
}

interface LanguageBeeProps {
  profileId: string;
  childName: string;
  ageBand: AgeBand;
  onExit: () => void;
  /** UI language for labels (default: 'en') */
  uiLang?: string;
}

export function LanguageBee({
  profileId,
  childName,
  ageBand,
  onExit,
  uiLang = 'en',
}: LanguageBeeProps) {
  const normalizedUiLang = resolveLanguageBeeUiLanguage(uiLang);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedGame, setSelectedGame] = useState<LanguageGameType | null>(null);
  const [gameResults, setGameResults] = useState<LanguageGameResults | null>(null);
  const [reviewWords, setReviewWords] = useState<LanguageBeeReviewWord[]>([]);
  const [showReflectionGate, setShowReflectionGate] = useState(false);
  const [focusedCefrLevel, setFocusedCefrLevel] = useState<CEFRLevel | null>(null);
  const [reflectionContext, setReflectionContext] = useState<{
    sessionId?: string;
    language: TargetLanguage;
    cefrLevel: CEFRLevel;
  } | null>(null);

  // ── Mistake Garden (Phase 3) ───────────────────────────────────────────────
  // Open plants for the active language, the plant currently being repaired, and
  // the word that just bloomed (for a gentle celebration line).
  const [gardenPlants, setGardenPlants] = useState<MistakeEvent[]>([]);
  const [repairTarget, setRepairTarget] = useState<{
    eventId: string;
    conceptId: string;
    origin: Extract<Screen, 'garden' | 'mistake-map'>;
  } | null>(null);
  const [bloomedWord, setBloomedWord] = useState<string | null>(null);

  const storage = useMemo(() => new BrowserLocalStorageAdapter(), []);

  // Canonical reflection facade: UI talks ONLY to the service — never IndexedDB,
  // consent, or purge mechanics. Free-text reflection is filed here (Phase A).
  const reflectionService = useMemo(() => getReflectionService(), []);

  // ── Original progress state (unchanged) ────────────────────────────────────
  const [progressData, setProgressData] = useState<LanguageBeeProgressState>(() =>
    loadProgressState(storage, profileId),
  );
  const [bestAccuracyByGame, setBestAccuracyByGame] = useState(() =>
    getBestAccuracyByGameType(storage, profileId),
  );
  const [unlockState, setUnlockState] = useState(() =>
    loadLanguageBeeUnlockState(storage, profileId),
  );
  const highestUnlockedAgeBand = getHighestUnlockedBand(unlockState);

  // ── NEW: Multi-language state ───────────────────────────────────────────────
  const [multiLangState, setMultiLangState] = useState<MultiLangProgressState>(() => {
    const loaded = loadMultiLangState(storage, profileId);
    return loaded ?? defaultMultiLangState(profileId, 'es');
  });

  const activeLanguage = multiLangState.activeLanguage;
  const isFirstLaunch = multiLangState.startedLanguages.length === 0
    || !loadMultiLangState(storage, profileId);

  // ── Mistake Garden: hydrate open plants for the active language ─────────────
  // The "Grow" home tab and the session-end garden both read these. Loaded
  // offline-first from the same IndexedDB the session writes; a failed read just
  // leaves the tab empty until next time (never blocks the home).
  useEffect(() => {
    let cancelled = false;
    void getOpenMistakes(offlineKv, profileId, activeLanguage)
      .then(open => { if (!cancelled) setGardenPlants(open); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [profileId, activeLanguage]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleSelectGame = (gameType: LanguageGameType) => {
    setSelectedGame(gameType);
    setCurrentScreen('game');
  };

  const handleLanguageChange = useCallback((language: TargetLanguage) => {
    const next = switchActiveLanguage(storage, multiLangState, language);
    setFocusedCefrLevel(null);
    setMultiLangState(next);
  }, [storage, multiLangState]);

  /**
   * Change the SUPPORT language (help/comfort).
   * This is wired to the main language switcher badge.
   * Never changes the target language.
   */
  const handleSupportLanguageChange = useCallback((language: SupportLanguage) => {
    const next = setSupportLanguage(storage, multiLangState, language);
    setMultiLangState(next);
  }, [storage, multiLangState]);

  // Placement uses the same global C1 ceiling across all age bands.
  const handlePlacementComplete = useCallback((startLevel: CEFRLevel) => {
    setFocusedCefrLevel(null);
    setMultiLangState(applyPlacement(storage, multiLangState, activeLanguage, startLevel));
  }, [storage, multiLangState, activeLanguage]);

  const handlePlacementSkip = useCallback(() => {
    setFocusedCefrLevel(null);
    setMultiLangState(applyPlacement(storage, multiLangState, activeLanguage, 'A1'));
  }, [storage, multiLangState, activeLanguage]);

  const getGameName = useCallback((gameType: LanguageGameType): string => {
    // Game names use English for UnifiedSessionService (internal tracking)
    const names: Record<LanguageGameType, string> = {
      flashcard: 'Word Match',
      'meaning-to-word': 'Word Recall',
      'sentence-to-word': 'Fill the Blank',
      pronunciation: 'Speak & Learn',
      'emotion-matching': 'Emotion Match',
      'mixed-practice': 'Word Challenge',
      'timed-practice': 'Timed Practice',
      'rewrite-tone': 'Rewrite & Tone',
      'argument-debate': 'Argument & Debate',
      'sentence-builder': 'Sentence Builder',
      'bee-cafe': 'Bee Café',
    };
    return names[gameType] || 'Language Game';
  }, []);

  const handleReflectionComplete = useCallback((result: ReflectionResult) => {
    // Free-text reflection (11+) → canonical ReflectionService → consent guard →
    // IndexedDB. Fire-and-forget: never blocks the child, failures are ignored,
    // learner text is NEVER logged. No-ops for tap-only modes / skips / empty.
    void captureLanguageBeeReflection(
      reflectionService,
      { profileId: getCurrentProfileId(profileId), deviceId: getDeviceId(), ageBand },
      result,
    );
    // Metadata-only dashboard truth (free text is stripped on write). Tap-option
    // ids / engagement / timing remain local for parent "reflection moments".
    saveReflection(storage, getCurrentProfileId(profileId), result);
    // Mark the originating session so the dashboard can show a "🧠 Reflected" badge.
    if (result.sessionId) {
      UnifiedSessionService.markSessionReflected(result.sessionId, result.engaged);
    }
    setShowReflectionGate(false);
    setReflectionContext(null);
  }, [storage, profileId, ageBand, reflectionService]);

  const handleGameComplete = useCallback((results: LanguageGameResults) => {
    setGameResults(results);
    // Emotional-Safety (Pillar 8 / §19): after a genuinely hard stretch, offer a
    // shame-free breathing buddy BEFORE results — never framed around failure.
    const struggled = shouldOfferBrainBreak(results.questionResults.map(r => r.qualityRank));
    setCurrentScreen(struggled ? 'brain-break' : 'results');

    // ── Original progress tracking (unchanged) ──────────────────────────────
    const newProgress = recordGameSession(storage, profileId, results);
    setProgressData(newProgress);
    setBestAccuracyByGame(getBestAccuracyByGameType(storage, profileId));
    setUnlockState(prev =>
      recordSessionResultAndMaybeUnlock(storage, prev, {
        playedBand: ageBand,
        gameType: results.gameType,
        accuracyPercent: results.accuracyPercent,
      }),
    );

    // ── NEW: Language + CEFR progress tracking ──────────────────────────────
    const activeLangProgress = multiLangState.languageProgress[activeLanguage];
    const currentCEFRLevel = activeLangProgress?.currentLevel ?? 'A1';
    const practicedCEFRLevel = focusedCefrLevel ?? currentCEFRLevel;
    const recordAdaptive = shouldRecordAdaptiveProgress(currentCEFRLevel, practicedCEFRLevel);
    const practiceMode = resolvePracticeMode(currentCEFRLevel, focusedCefrLevel);
    const wordsToRevisit = buildReviewWords(
      results,
      activeLanguage,
      practicedCEFRLevel,
      ageBand,
      multiLangState.supportLanguage ?? 'en',
    );
    setReviewWords(wordsToRevisit);

    // qualityRank=0 count = correct answers (MODULE_BIBLE §7)
    const wordsCorrect = results.questionResults.filter(
      r => r.qualityRank === 0
    ).length;

    const { state: nextMultiLang, leveledUp, leveledDown, newLevel } = recordAdaptive
      ? recordLangSession(storage, multiLangState, {
          language: activeLanguage,
          cefrLevel: practicedCEFRLevel,
          ageBand,
          wordsCorrect,
          accuracyPercent: results.accuracyPercent,
        })
      : {
          state: multiLangState,
          leveledUp: false,
          leveledDown: false,
          newLevel: currentCEFRLevel,
        };

    setMultiLangState(nextMultiLang);
    // ── Mistake Garden: plant this session's weak attempts (offline-first) ───
    // Persisted to the same IndexedDB the home reads, so "plants to tend" and the
    // session-end garden reflect real misses. Never blocks gameplay (§4) — a
    // failed write just leaves the plant unrecorded until next time.
    void recordSessionMistakes(offlineKv, {
      profileId,
      sessionId: results.sessionId,
      gameFormat: results.gameType,
      targetLanguage: activeLanguage,
      attempts: results.questionResults.map(r => ({
        conceptId: r.wordId,
        qualityRank: r.qualityRank,
        mistakeType: r.mistakeType,
      })),
    })
      .then(all => setGardenPlants(all.filter(e => !e.repaired)))
      .catch(() => undefined);

    void persistThenReflect({
      persist: () => {
        const gameName = getGameName(results.gameType);
        const unifiedProfileId = getCurrentProfileId(profileId);
        const sessionInput = createLanguageBeeSession(unifiedProfileId, {
          gameType: results.gameType,
          gameName,
          totalQuestions: results.totalQuestions,
          correctAnswers: results.correctAnswers,
          accuracyPercent: results.accuracyPercent,
          totalTimeSpent: results.totalTimeSpent,
          // Parent-dashboard visibility: what language + level the child practised.
          language: activeLanguage,
          supportLanguage: multiLangState.supportLanguage,
          cefrLevel: practicedCEFRLevel,
          practicedCefrLevel: practicedCEFRLevel,
          adaptiveCefrLevel: currentCEFRLevel,
          practiceMode,
          newCefrLevel: recordAdaptive ? newLevel : practicedCEFRLevel,
          reviewWords: wordsToRevisit,
          leveledUp,
          leveledDown,
          // Canonical brain skill (grammar games surface a "Grammar" badge on the dashboard).
          brainSkill: brainSkillForGameType(results.gameType),
        });
        return UnifiedSessionService.saveSession(sessionInput);
      },
      openReflection: (session) => {
        // Option A trigger policy: reflect at an age-appropriate cadence, not
        // every session for older children. Reflection never blocks the flow.
        const reflect = shouldReflect({
          ageBand,
          completedSessionCount: newProgress.totalSessions,
        });
        if (!reflect) return;
        setReflectionContext({
          sessionId: session?.id,
          language: activeLanguage,
          cefrLevel: practicedCEFRLevel,
        });
        setShowReflectionGate(true);
      },
    });
  }, [storage, profileId, ageBand, getGameName, multiLangState, activeLanguage, focusedCefrLevel]);

  const handlePlayAgain = () => {
    setCurrentScreen('game');
    setGameResults(null);
    setReviewWords([]);
  };

  /** Brain-break finished — continue to the normal results screen. Never blocks. */
  const handleBrainBreakComplete = useCallback(() => {
    setCurrentScreen('results');
  }, []);

  const handleChooseGame = () => {
    setCurrentScreen('home');
    setSelectedGame(null);
    setGameResults(null);
    setReviewWords([]);
  };

  const handleExitToHome = () => {
    setCurrentScreen('home');
    setSelectedGame(null);
    setGameResults(null);
    setReviewWords([]);
  };

  // ── Mistake Garden handlers (Phase 3) ──────────────────────────────────────

  /** Open the session-end garden (from the results CTA). */
  const handleOpenGarden = useCallback(() => {
    setBloomedWord(null);
    setCurrentScreen('garden');
  }, []);

  /** Leave the garden and return home. */
  const handleGardenDone = useCallback(() => {
    setBloomedWord(null);
    setRepairTarget(null);
    setSelectedGame(null);
    setGameResults(null);
    setReviewWords([]);
    setCurrentScreen('home');
  }, []);

  /** Tap a plant → launch a short, different-format repair focused on it. */
  const handleTendPlant = useCallback((event: MistakeEvent) => {
    setRepairTarget({
      eventId: event.id,
      conceptId: event.conceptId,
      origin: currentScreen === 'mistake-map' ? 'mistake-map' : 'garden',
    });
    setBloomedWord(null);
    setSelectedGame(routeToWorld(event.mistakeType, event.gameFormat));
    setCurrentScreen('game');
  }, [currentScreen]);

  /** Repair finished → score the attempt via the engine, then back to the garden. */
  const handleRepairComplete = useCallback((results: LanguageGameResults) => {
    const target = repairTarget;
    if (!target) {
      handleExitToHome();
      return;
    }
    const attempt = results.questionResults.find(r => r.wordId === target.conceptId);
    void applyRepairAttempt(
      offlineKv,
      profileId,
      activeLanguage,
      target.eventId,
      { format: results.gameType, qualityRank: attempt?.qualityRank ?? 3 },
      ageBand,
    )
      .then(outcome => {
        setGardenPlants(outcome.events.filter(e => !e.repaired));
        setBloomedWord(
          outcome.bloomed
            ? resolveConceptLabel(target.conceptId, activeLanguage)
            : null,
        );
      })
      .catch(() => undefined)
      .finally(() => {
        setSelectedGame(null);
        setCurrentScreen(target.origin);
        setRepairTarget(null);
      });
  }, [repairTarget, profileId, activeLanguage, ageBand]);

  // ── Build sessionKey for game components ────────────────────────────────────
  const activeLangProgress = multiLangState.languageProgress[activeLanguage];
  const currentCEFRLevel = activeLangProgress?.currentLevel ?? 'A1';
  const sessionKey: LanguageSessionKey = {
    ageBand,
    language: activeLanguage,
    cefrLevel: focusedCefrLevel ?? currentCEFRLevel,
    supportLanguage: multiLangState.supportLanguage ?? 'en',
    mode: 'learning',
  };

  const gameProps = {
    profileId,
    ageBand,
    sessionKey,
    uiLang: normalizedUiLang,
    onComplete: handleGameComplete,
    onExit: handleExitToHome,
  };
  const pilotWordIds = useMemo(
    () => gardenPlants.map(event => event.conceptId),
    [gardenPlants],
  );
  const pilotWordProps = {
    gardenWordIds: pilotWordIds,
    completedSessions: progressData.totalSessions,
  };

  // Repair override: when tending a plant, the routed game targets exactly that
  // concept and reports back through the repair handler (spread onto the 3
  // repair-capable games only).
  const repairProps = repairTarget
    ? { focusWordIds: [repairTarget.conceptId], onComplete: handleRepairComplete }
    : {};

  // Plants to surface at session end: band-capped, most-failed/overdue first,
  // enriched with their word label (skip any whose word is no longer in the pool).
  const gardenItems: GardenPlant[] = useMemo(
    () =>
      selectGardenPlants(gardenPlants, ageBand).flatMap(event => {
        const label = resolveConceptLabel(event.conceptId, activeLanguage);
        return label ? [{ event, word: label }] : [];
      }),
    [gardenPlants, ageBand, activeLanguage],
  );

  // ── Mistake Map Lite ("Grow" tab): buckets + a band-capped "practice next"
  // queue, each enriched with its word label (skip concepts no longer in pool).
  const mistakeMapCategories = useMemo(
    () => buildMistakeMap(gardenPlants),
    [gardenPlants],
  );
  const revisionQueue: MistakeMapQueueItem[] = useMemo(
    () =>
      buildRevisionQueue(gardenPlants)
        .flatMap(item => {
          const label = resolveConceptLabel(item.event.conceptId, activeLanguage);
          return label ? [{ ...item, word: label }] : [];
        })
        .slice(0, gardenPlantCap(ageBand)),
    [gardenPlants, ageBand, activeLanguage],
  );

  /** Switch between the "Today" home and the "Grow" (Mistake Map) tab. */
  const handleSelectTab = useCallback((tab: HomeTab) => {
    setCurrentScreen(tab === 'today' ? 'home' : 'mistake-map');
  }, []);

  // ── Screen routing ─────────────────────────────────────────────────────────
  let mainContent: JSX.Element | null = null;

  if (currentScreen === 'home') {
    const offerPlacement =
        PILOT_CONFIG.placementEnabled &&
        !isFirstLaunch &&
        shouldOfferPlacement(ageBand, activeLangProgress);
    mainContent = offerPlacement ? (
      <PlacementCheck
        language={activeLanguage}
        ageBand={ageBand}
        uiLang={multiLangState.supportLanguage ?? normalizedUiLang}
        onComplete={handlePlacementComplete}
        onSkip={handlePlacementSkip}
      />
    ) : (
      <>
        <HomeTabBar
          active="today"
          lang={multiLangState.supportLanguage ?? normalizedUiLang}
          growCount={gardenPlants.length}
          onSelect={handleSelectTab}
        />
        <TodayWithBeeHome
          profileId={profileId}
          childName={childName}
          ageBand={ageBand}
          lang={multiLangState.supportLanguage ?? normalizedUiLang}
          onPlayWorld={handleSelectGame}
          activeLanguage={activeLanguage}
          currentLevel={currentCEFRLevel}
          languageProgress={multiLangState.languageProgress}
          supportLanguage={multiLangState.supportLanguage ?? 'en'}
          onLanguageChange={handleLanguageChange}
          onSupportLanguageChange={handleSupportLanguageChange}
          showLanguageOnboarding={isFirstLaunch}
          onExit={onExit}
        />
      </>
    );
  } else if (currentScreen === 'mistake-map') {
    mainContent = (
      <>
        <HomeTabBar
          active="grow"
          lang={multiLangState.supportLanguage ?? normalizedUiLang}
          growCount={gardenPlants.length}
          onSelect={handleSelectTab}
        />
        <MistakeMapHome
          categories={mistakeMapCategories}
          queue={revisionQueue}
          lang={multiLangState.supportLanguage ?? normalizedUiLang}
          ageBand={ageBand}
          onPractice={handleTendPlant}
        />
      </>
    );
  } else if (currentScreen === 'game' && selectedGame) {
    switch (selectedGame) {
      case 'flashcard':
        mainContent = <FlashcardGame {...gameProps} {...pilotWordProps} {...repairProps} />;
        break;
      case 'meaning-to-word':
        mainContent = <MeaningToWordGame {...gameProps} {...pilotWordProps} {...repairProps} />;
        break;
      case 'sentence-to-word':
        mainContent = <SentenceToWordGame {...gameProps} />;
        break;
      case 'pronunciation':
        mainContent = <PronunciationGame {...gameProps} {...repairProps} />;
        break;
      case 'emotion-matching':
        mainContent = <EmotionMatchingGame {...gameProps} />;
        break;
      case 'mixed-practice':
        mainContent = <WordChallengeGame {...gameProps} />;
        break;
      case 'bee-cafe':
        mainContent = (
          <BeeCafeGame
            {...gameProps}
            pilotStoryId={getPilotStoryId(getCompletedPilotCafeSessionCount(profileId))}
          />
        );
        break;
      case 'sentence-builder':
        mainContent = <GrammarGame {...gameProps} {...repairProps} />;
        break;
      default:
        mainContent = (
          <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-50 to-blue-50">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-700 mb-2">{tUI('comingSoon', normalizedUiLang)} 🚀</h2>
              <p className="text-gray-600 mb-4">This game is being built and will be here soon.</p>
              <button
                onClick={handleExitToHome}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                {tUI('backToMenu', normalizedUiLang)}
              </button>
            </div>
          </div>
        );
        break;
    }
  } else if (currentScreen === 'brain-break') {
    // Shame-free regulation break (platform RegulationAnchor) offered after a hard
    // stretch. Age-tuned breathing/grounding; its onComplete is the only exit.
    mainContent = (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 p-4">
        <RegulationAnchor
          ageBand={ageBand}
          childName={childName}
          language={multiLangState.supportLanguage ?? normalizedUiLang}
          onComplete={handleBrainBreakComplete}
        />
      </div>
    );
  } else if (currentScreen === 'results' && gameResults && selectedGame) {
    mainContent = (
      <LanguageBeeResults
        results={gameResults}
        gameName={getGameName(selectedGame)}
        reviewWords={reviewWords}
        uiLang={multiLangState.supportLanguage ?? normalizedUiLang}
        openPlantCount={gardenItems.length}
        onTendGarden={handleOpenGarden}
        onPlayAgain={handlePlayAgain}
        onChooseGame={handleChooseGame}
        onExit={onExit}
      />
    );
  } else if (currentScreen === 'garden') {
    mainContent = (
      <SessionEndGarden
        plants={gardenItems}
        uiLang={multiLangState.supportLanguage ?? normalizedUiLang}
        justBloomedWord={bloomedWord}
        onTend={handleTendPlant}
        onDone={handleGardenDone}
      />
    );
  }

  return (
    <>
      {mainContent}
      {showReflectionGate && reflectionContext && currentScreen !== 'brain-break' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <ReflectionStep
            ageBand={ageBand}
            supportLanguage={multiLangState.supportLanguage}
            sessionId={reflectionContext.sessionId}
            language={reflectionContext.language}
            cefrLevel={reflectionContext.cefrLevel}
            onComplete={handleReflectionComplete}
          />
        </div>
      )}
    </>
  );
}
