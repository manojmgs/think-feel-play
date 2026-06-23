// @languagebee-mode
/**
 * LanguageBeeHome — Multi-Language + CEFR
 *
 * MODULE_BIBLE compliance:
 * - All static labels via tUI() — never hardcoded English
 * - No scores, points, or leaderboards
 * - Progress shown as "words learned" (identity-based)
 * - CEFR level badge (not performance label)
 */

import { useState } from 'react';
import { Sparkles, Star, BookOpen, Zap, Trophy, Globe, ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';

import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import { TIER_0_WORD_COUNT } from '@/data/languagebee/foundationWords';
import { LanguageSelector, LanguageBadge } from './LanguageSelector';
import {
  TARGET_LANGUAGES,
  CEFR_LEVEL_META,
  AGE_BAND_CEFR_ACCESS,
} from './types/languageBeeLanguage';
import type { TargetLanguage, CEFRLevel, LanguageCEFRProgress, SupportLanguage } from './types/languageBeeLanguage';
import { isLanguageGameAllowedForAge } from './engine/bloom';
import { selectablePracticeLevels, supportsFocusedPractice } from './engine/practiceFocus';
import { tUI } from './i18n/i18n';

// ── Game catalogue ────────────────────────────────────────────────────────────

interface GameMetadata {
  id: LanguageGameType;
  name: string;
  emoji: string;
  description: string;
  minAge: number;
  minCEFR?: CEFRLevel;
  primarySkill: string;
  available: boolean;
}

const CEFR_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

const ALL_GAMES: GameMetadata[] = [
  { id: 'pronunciation',    name: 'Speak & Learn',    emoji: '🎤', description: 'Listen and say words — practice your accent!',    minAge: 3,  primarySkill: 'Speaking',    available: true  },
  { id: 'flashcard',        name: 'Word Match',        emoji: '🎴', description: 'Match words to their meanings',                   minAge: 3,  primarySkill: 'Recognition', available: true  },
  { id: 'meaning-to-word',  name: 'Word Recall',       emoji: '🧠', description: 'Remember and find the right word',               minAge: 5,  primarySkill: 'Memory',      available: true  },
  { id: 'sentence-to-word', name: 'Fill the Blank',    emoji: '📝', description: 'Complete sentences with the right word',         minAge: 6,  minCEFR: 'A2', primarySkill: 'Context',     available: true  },
  { id: 'emotion-matching', name: 'Feeling Words',     emoji: '😊', description: 'Match feeling words to situations',              minAge: 3,  primarySkill: 'Emotions',    available: true  },
  { id: 'mixed-practice',   name: 'Word Challenge',    emoji: '⚡', description: 'Mix of all word games you know',                  minAge: 8,  minCEFR: 'A2', primarySkill: 'Confidence', available: false },
  { id: 'timed-practice',   name: 'Speed Round',       emoji: '⏱️', description: 'Quick word challenges against the clock',        minAge: 8,  minCEFR: 'A2', primarySkill: 'Speed',       available: false },
  { id: 'sentence-builder', name: 'Sentence Builder',  emoji: '🏗️', description: 'Build sentences from word blocks',               minAge: 7,  minCEFR: 'A2', primarySkill: 'Grammar',     available: false },
  { id: 'rewrite-tone',     name: 'Rewrite & Tone',    emoji: '🎭', description: 'Change how a sentence sounds',                   minAge: 11, minCEFR: 'B2', primarySkill: 'Register',    available: false },
  { id: 'argument-debate',  name: 'Argue & Debate',    emoji: '💬', description: 'Pick a side and write your case',                minAge: 13, minCEFR: 'C1', primarySkill: 'Argument',    available: false },
];

const UNLOCK_REQUIREMENTS: Record<AgeBand, LanguageGameType[]> = {
  '3-5':   ['pronunciation'],
  '5-7':   ['flashcard'],
  '8-10':  ['meaning-to-word'],
  '11-13': ['sentence-to-word'],
  '14-17': [],
};

const GAME_NAMES: Record<LanguageGameType, string> = {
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
};

// ── Props ─────────────────────────────────────────────────────────────────────

interface LanguageBeeHomeProps {
  profileId: string;
  childName: string;
  ageBand: AgeBand;
  onSelectGame: (gameType: LanguageGameType) => void;
  onExit: () => void;
  wordsMastered?: number;
  totalSessions?: number;
  streakDays?: number;
  bestAccuracyByGame?: Partial<Record<LanguageGameType, number>>;
  unlockedThroughAgeBand?: AgeBand;
  // Multi-language props (optional — backward compatible)
  activeLanguage?: TargetLanguage;
  languageProgress?: Partial<Record<TargetLanguage, LanguageCEFRProgress>>;
  onLanguageChange?: (language: TargetLanguage) => void;
  /** Support/comfort language — displayed in the header and used for help text */
  supportLanguage?: SupportLanguage;
  onSupportLanguageChange?: (language: SupportLanguage) => void;
  showLanguageOnboarding?: boolean;
  onLanguageOnboardingComplete?: () => void;
  justLeveledUpTo?: CEFRLevel | null;
  onDismissLevelUp?: () => void;
  focusedCefrLevel?: CEFRLevel | null;
  onFocusedCefrLevelChange?: (level: CEFRLevel | null) => void;
  /** UI language for labels (falls back to supportLanguage, then 'en') */
  uiLang?: string;
}

// ── Level-up celebration overlay ──────────────────────────────────────────────

function LevelUpCelebration({
  level,
  language,
  onDismiss,
  uiLang,
}: {
  level: CEFRLevel;
  language: TargetLanguage;
  onDismiss: () => void;
  uiLang: string;
}) {
  const meta = CEFR_LEVEL_META[level];
  const langMeta = TARGET_LANGUAGES[language];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6"
      onClick={onDismiss}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', damping: 15 }}
        className="bg-white rounded-3xl p-8 text-center max-w-sm w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{tUI('levelUp', uiLang)}</h2>
        <p className="text-gray-600 mb-4">
          {tUI('levelUpBody', uiLang)} <span className="font-bold text-purple-700">{level} {meta.label}</span> in {langMeta.name}!
        </p>
        <p className="text-sm text-gray-500 mb-6">{meta.description}</p>
        <Button
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 font-bold py-6 text-lg"
          onClick={onDismiss}
        >
          {tUI('keepGoing', uiLang)}
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ── CEFR progress panel ───────────────────────────────────────────────────────

function CEFRProgressPanel({
  language,
  progress,
  ageBand,
  uiLang,
  focusedCefrLevel,
  onFocusedCefrLevelChange,
}: {
  language: TargetLanguage;
  progress: LanguageCEFRProgress;
  ageBand: AgeBand;
  uiLang: string;
  focusedCefrLevel?: CEFRLevel | null;
  onFocusedCefrLevelChange?: (level: CEFRLevel | null) => void;
}) {
  const langMeta = TARGET_LANGUAGES[language];
  const levelMeta = CEFR_LEVEL_META[progress.currentLevel];
  const accessibleLevels = AGE_BAND_CEFR_ACCESS[ageBand] ?? ['A1'];
  const practiceLevels = selectablePracticeLevels(progress, ageBand);
  const masteryPercent = Math.min(
    100,
    Math.round((progress.wordsAtLevel / levelMeta.wordsToMaster) * 100),
  );

  return (
    <Card className="mb-6 bg-white/90 backdrop-blur border-2 border-purple-100">
      <CardContent className="pt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{langMeta.flag}</span>
            <div>
              <p className="font-bold text-gray-900 text-sm">{langMeta.name}</p>
              <p className="text-xs text-gray-500">{langMeta.nativeName}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block bg-purple-100 text-purple-800 font-bold px-3 py-1 rounded-full text-sm border border-purple-200">
              {progress.currentLevel} · {levelMeta.label}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-gray-600 font-medium">
            <span>{tUI('wordsLearned', uiLang)} at {progress.currentLevel}</span>
            <span>{progress.wordsAtLevel} / {levelMeta.wordsToMaster} {tUI('wordsToLevelUp', uiLang)}</span>
          </div>
          <Progress value={masteryPercent} className="h-2.5" />
        </div>

        <div className="flex flex-col gap-2 mt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-gray-600">{tUI('practiceFocus', uiLang)}</span>
            <button
              type="button"
              onClick={() => onFocusedCefrLevelChange?.(null)}
              aria-pressed={!focusedCefrLevel}
              className={`text-xs px-3 py-1 rounded-full font-semibold border transition-all ${
                !focusedCefrLevel
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white text-purple-700 border-purple-200'
              }`}
            >
              {tUI('adaptivePractice', uiLang)}
            </button>
          </div>
          <div className="flex gap-1 overflow-x-auto pb-1">
            {practiceLevels.map(lvl => (
              <button
                key={lvl}
                type="button"
                onClick={() => onFocusedCefrLevelChange?.(lvl)}
                aria-pressed={focusedCefrLevel === lvl}
                className={`min-w-12 text-xs px-3 py-1 rounded-full font-semibold border transition-all ${
                  focusedCefrLevel === lvl
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs text-gray-500">{tUI('yourLevels', uiLang)}</span>
          <div className="flex gap-1">
            {(['A1', 'A2', 'B1', 'B2', 'C1'] as CEFRLevel[]).map(lvl => {
              const isUnlocked = progress.unlockedLevels.includes(lvl);
              const isCurrent = lvl === progress.currentLevel;
              const isAccessible = accessibleLevels.includes(lvl);
              // Above the child's age ceiling: shown faintly as an aspiration
              // ("when you're ready"), never as a locked/blocked gate.
              const aspirational = !isAccessible;
              return (
                <span
                  key={lvl}
                  title={aspirational ? tUI('whenReady', uiLang) : undefined}
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold border transition-all ${
                    isCurrent
                      ? 'bg-purple-600 text-white border-purple-600 ring-2 ring-purple-300 scale-110'
                      : isUnlocked
                      ? 'bg-purple-100 text-purple-700 border-purple-300'
                      : aspirational
                      ? 'bg-transparent text-gray-300 border-dashed border-gray-200'
                      : 'bg-gray-100 text-gray-400 border-gray-200'
                  }`}
                >
                  {lvl}
                </span>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function LanguageBeeHome({
  profileId: _profileId,
  childName,
  ageBand,
  unlockedThroughAgeBand,
  onSelectGame,
  onExit,
  wordsMastered = 0,
  totalSessions = 0,
  streakDays = 0,
  bestAccuracyByGame = {},
  activeLanguage = 'es',
  languageProgress = {},
  onLanguageChange,
  supportLanguage = 'en',
  onSupportLanguageChange,
  showLanguageOnboarding = false,
  onLanguageOnboardingComplete,
  justLeveledUpTo = null,
  onDismissLevelUp,
  focusedCefrLevel = null,
  onFocusedCefrLevelChange,
  uiLang = 'en',
}: LanguageBeeHomeProps) {
  // selectorMode: 'target' = changing what to learn, 'support' = changing help language
  const [showLangSelector, setShowLangSelector] = useState(showLanguageOnboarding);
  const [selectorMode, setSelectorMode] = useState<'target' | 'support'>('target');

  const childMaxAge = parseInt(ageBand.split('-')[1] || ageBand.split('-')[0]);
  const AGE_BANDS_ORDER: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];
  const currentBandIndex = AGE_BANDS_ORDER.indexOf(ageBand);
  const nextBand = currentBandIndex >= 0 ? AGE_BANDS_ORDER[currentBandIndex + 1] : undefined;
  const unlockedIndex = unlockedThroughAgeBand ? AGE_BANDS_ORDER.indexOf(unlockedThroughAgeBand) : -1;
  const isNextBandUnlocked = nextBand ? unlockedIndex >= AGE_BANDS_ORDER.indexOf(nextBand) : false;
  const baseAgeCap = isNextBandUnlocked && nextBand
    ? parseInt(nextBand.split('-')[1] || nextBand.split('-')[0])
    : childMaxAge;

  const currentCEFRProgress = languageProgress[activeLanguage];
  const currentLevel: CEFRLevel = currentCEFRProgress?.currentLevel ?? 'A1';
  const practiceLevel = focusedCefrLevel ?? currentLevel;
  const currentCEFRIdx = CEFR_ORDER.indexOf(practiceLevel);

  // Bloom safety net (doc/BLOOM_TAXONOMY_LAYER.md §4): never surface a game whose
  // cognitive depth exceeds what the child's age band permits, even if an unlock
  // extended the age cap. minAge gating stays as the primary, finer control.
  const effectiveBand: AgeBand =
    isNextBandUnlocked && nextBand ? nextBand : ageBand;

  const availableGames = ALL_GAMES.filter(game => {
    if (!game.available) return false;
    if (focusedCefrLevel && !supportsFocusedPractice(game.id)) return false;
    if (game.minAge > baseAgeCap) return false;
    if (!isLanguageGameAllowedForAge(game.id, effectiveBand)) return false;
    if (game.minCEFR) {
      const gameCEFRIdx = CEFR_ORDER.indexOf(game.minCEFR);
      if (gameCEFRIdx > currentCEFRIdx) return false;
    }
    return true;
  });

  const lockedNextBandGames = !isNextBandUnlocked && nextBand
    ? ALL_GAMES.filter(game => game.available && game.minAge > childMaxAge)
    : [];

  const masteryPercent = Math.round((wordsMastered / TIER_0_WORD_COUNT) * 100);

  const handleLanguageSelect = (lang: TargetLanguage) => {
    if (selectorMode === 'target') {
      onLanguageChange?.(lang);
      if (showLangSelector && showLanguageOnboarding) {
        onLanguageOnboardingComplete?.();
      }
    } else {
      // support language selector — cast is safe because TargetLanguage ⊆ SupportLanguage
      onSupportLanguageChange?.(lang as SupportLanguage);
    }
    setShowLangSelector(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 pb-8">

      {showLangSelector && (
        <LanguageSelector
          ageBand={ageBand}
          activeLanguage={activeLanguage}
          selectedLanguage={selectorMode === 'support' ? supportLanguage as TargetLanguage : activeLanguage}
          selectionMode={selectorMode}
          disabledLanguage={selectorMode === 'support' ? activeLanguage : undefined}
          languageProgress={languageProgress}
          onSelectLanguage={handleLanguageSelect}
          onClose={() => setShowLangSelector(false)}
          isOnboarding={showLanguageOnboarding && Object.keys(languageProgress).length === 0}
          uiLang={uiLang}
        />
      )}

      <AnimatePresence>
        {justLeveledUpTo && (
          <LevelUpCelebration
            level={justLeveledUpTo}
            language={activeLanguage}
            onDismiss={() => onDismissLevelUp?.()}
            uiLang={uiLang}
          />
        )}
      </AnimatePresence>

      <div className="max-w-4xl mx-auto pt-4">

        {/* Top back button — always reachable, child can leave anytime (shame-free) */}
        <button
          onClick={onExit}
          className="flex items-center gap-1 mb-3 text-sm font-semibold text-purple-700 bg-white/70 hover:bg-white border border-purple-200 rounded-full pl-2 pr-3 py-1.5 shadow-sm transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          {tUI('backToMenu', uiLang)}
        </button>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-9 h-9 text-purple-600" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {tUI('appTitle', uiLang)}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Support language switcher — changes help/comfort language */}
              {onSupportLanguageChange && (
                <button
                  onClick={() => { setSelectorMode('support'); setShowLangSelector(true); }}
                  title={tUI('switchSupportLanguage', uiLang)}
                  className="text-sm px-2 py-1 rounded-full bg-gray-100 hover:bg-gray-200 border border-gray-200 font-medium text-gray-700 transition-all"
                >
                  {TARGET_LANGUAGES[supportLanguage as TargetLanguage]?.flag ?? '🌐'} {tUI('helpIn', uiLang)}
                </button>
              )}
              {/* Target language badge — changes what language is being learned */}
              <LanguageBadge
                language={activeLanguage}
                cefrLevel={currentLevel}
                onClick={() => { setSelectorMode('target'); setShowLangSelector(true); }}
              />
            </div>
          </div>
          <p className="text-lg text-gray-600 font-medium mt-2">
            Hi {childName}! {tUI('greeting', uiLang)} 🎉
          </p>
        </motion.div>

        {/* CEFR progress panel */}
        {currentCEFRProgress ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <CEFRProgressPanel
              language={activeLanguage}
              progress={currentCEFRProgress}
              ageBand={ageBand}
              uiLang={uiLang}
              focusedCefrLevel={focusedCefrLevel}
              onFocusedCefrLevelChange={onFocusedCefrLevelChange}
            />
          </motion.div>
        ) : null}

        {/* Overall stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="mb-8 bg-white/80 backdrop-blur border-2 border-purple-200">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Trophy className="w-6 h-6 text-yellow-500" />
                {tUI('yourProgress', uiLang)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border-2 border-green-200">
                  <Star className="w-7 h-7 text-green-600 mx-auto mb-1 fill-current" />
                  <div className="text-2xl font-bold text-green-700">{wordsMastered}</div>
                  <div className="text-xs text-green-600 font-medium">{tUI('words', uiLang)}</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border-2 border-blue-200">
                  <BookOpen className="w-7 h-7 text-blue-600 mx-auto mb-1" />
                  <div className="text-2xl font-bold text-blue-700">{totalSessions}</div>
                  <div className="text-xs text-blue-600 font-medium">{tUI('sessions', uiLang)}</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border-2 border-orange-200">
                  <Zap className="w-7 h-7 text-orange-600 mx-auto mb-1" />
                  <div className="text-2xl font-bold text-orange-700">{streakDays}</div>
                  <div className="text-xs text-orange-600 font-medium">{tUI('dayStreak', uiLang)}</div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm text-gray-600 font-medium">
                  <span>{tUI('overallProgress', uiLang)}</span>
                  <span>{wordsMastered} / {TIER_0_WORD_COUNT} {tUI('words', uiLang)}</span>
                </div>
                <Progress value={masteryPercent} className="h-2.5" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Add language prompt */}
        {Object.keys(languageProgress).length <= 1 && onLanguageChange && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-6">
            <button
              onClick={() => setShowLangSelector(true)}
              className="w-full flex items-center justify-between px-4 py-3 bg-white/70 hover:bg-white border-2 border-dashed border-purple-200 hover:border-purple-400 rounded-xl transition-all group"
            >
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-purple-500" />
                <span className="text-sm font-medium text-purple-700">{tUI('learnAnotherLanguage', uiLang)}</span>
              </div>
              <span className="text-sm text-gray-400 group-hover:text-purple-600 transition-colors">
                {tUI('addLanguageHint', uiLang)}
              </span>
            </button>
          </motion.div>
        )}

        {/* Games grid */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{tUI('chooseGame', uiLang)}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableGames.map((game, idx) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card
                  className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-purple-300 bg-white"
                  onClick={() => onSelectGame(game.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 text-xl mb-1">
                          <span className="text-4xl">{game.emoji}</span>
                          <span>{game.name}</span>
                        </CardTitle>
                        <CardDescription className="text-base">{game.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-purple-600 font-medium bg-purple-50 px-3 py-1 rounded-full">
                        {game.primarySkill}
                      </span>
                      <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                        {tUI('playNow', uiLang)} →
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Locked next band games */}
          {lockedNextBandGames.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">{tUI('nextBandLocked', uiLang)}</h3>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-purple-700 font-medium mb-2">{tUI('toUnlockGet80', uiLang)}</p>
                <ul className="text-sm text-purple-600 space-y-1">
                  {(UNLOCK_REQUIREMENTS[ageBand] || []).map(gameType => {
                    const bestScore = bestAccuracyByGame[gameType] ?? 0;
                    const isComplete = bestScore >= 80;
                    return (
                      <li key={gameType} className="flex items-center gap-2">
                        {isComplete ? <span className="text-green-600">✅</span> : <span className="text-orange-500">🔸</span>}
                        <span className={isComplete ? 'line-through text-gray-400' : ''}>{GAME_NAMES[gameType]}</span>
                        {bestScore > 0 && (
                          <span className={`text-xs px-2 py-0.5 rounded ${isComplete ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                            Best: {bestScore}%
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="text-center">
          <Button variant="outline" onClick={onExit} className="border-2 hover:bg-gray-50">
            {tUI('backToMenu', uiLang)}
          </Button>
        </div>
      </div>
    </div>
  );
}
