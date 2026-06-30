// @languagebee-mode
/**
 * TodayWithBeeHome — Phase 1 "Today with Bee" home (preview surface).
 *
 * A place to explore, not a game catalog: a daily mission hero (Bee's reason),
 * region rows of worlds (capped to working memory), a living garden, and free
 * play alongside the mission (AC1.6). Age-band skinned via getAgeExperience
 * (density / motion / card size / mascot) — deliberately ignoring the legacy
 * rewardStyle so NO points/badges/XP appear (Commandment 3).
 *
 * Non-breaking: the production LanguageBeeHome is untouched; this renders behind
 * a preview route.
 */
import { useCallback, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { getAgeExperience } from '@/modules/kid-theme';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { tUI } from '../i18n/i18n';
import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import type { LanguageWorld } from '../domain/worldRegistry';
import { classifyWorld, LANGUAGE_WORLDS, worldUnlockLevel } from '../domain/worldRegistry';
import type {
  TargetLanguage,
  SupportLanguage,
  CEFRLevel,
  LanguageCEFRProgress,
} from '../types/languageBeeLanguage';
import { TARGET_LANGUAGES } from '../types/languageBeeLanguage';
import { LanguageSelector, LanguageBadge } from '../LanguageSelector';
import { LevelUpCelebration } from '../LevelUpCelebration';
import { defaultLanguageCEFRProgress } from '../engine/adaptiveLevel';
import { useLanguageBeeHomeModel } from './useLanguageBeeHomeModel';
import { MissionHeroCard } from './MissionHeroCard';
import { RegionRow } from './RegionRow';
import { WorldTile } from './WorldTile';
import { LivingGardenStrip } from './LivingGardenStrip';
import { NextLevelStrip } from './NextLevelStrip';
import { BeeCafeFeaturedTile } from './BeeCafeFeaturedTile';

export interface TodayWithBeeHomeProps {
  readonly profileId: string;
  readonly childName: string;
  readonly ageBand: AgeBand;
  readonly lang?: string;
  readonly onPlayWorld: (gameType: LanguageGameType) => void;
  /** Multi-language context (lifted from LanguageBee — single source of truth). */
  readonly activeLanguage?: TargetLanguage;
  readonly currentLevel?: CEFRLevel;
  readonly languageProgress?: Partial<Record<TargetLanguage, LanguageCEFRProgress>>;
  readonly supportLanguage?: SupportLanguage;
  readonly onLanguageChange?: (language: TargetLanguage) => void;
  readonly onSupportLanguageChange?: (language: SupportLanguage) => void;
  readonly showLanguageOnboarding?: boolean;
  readonly onLanguageOnboardingComplete?: () => void;
  readonly justLeveledUpTo?: CEFRLevel | null;
  readonly onDismissLevelUp?: () => void;
  readonly onExit?: () => void;
}

export function TodayWithBeeHome({
  profileId,
  childName,
  ageBand,
  lang = 'en',
  onPlayWorld,
  activeLanguage,
  currentLevel,
  languageProgress = {},
  supportLanguage,
  onLanguageChange,
  onSupportLanguageChange,
  showLanguageOnboarding = false,
  onLanguageOnboardingComplete,
  justLeveledUpTo = null,
  onDismissLevelUp,
  onExit,
}: TodayWithBeeHomeProps) {
  const model = useLanguageBeeHomeModel(profileId, ageBand, {
    language: activeLanguage,
    cefr: currentLevel,
  });
  const ageExp = getAgeExperience(ageBand);
  const { playPop, playMagic } = useSoundEffects();

  // selectorMode: 'target' = what to learn, 'support' = help/comfort language
  const [showLangSelector, setShowLangSelector] = useState(showLanguageOnboarding);
  const [selectorMode, setSelectorMode] = useState<'target' | 'support'>('target');

  const large = ageExp.preferredCardSize === 'large';
  const highMotion = ageExp.allowHighMotion && ageExp.motionLevel !== 'very-low';

  // Flagship Bee Café spotlight — only when age/CEFR-eligible to play (never for 3–5).
  const beeCafeWorld = useMemo(
    () => LANGUAGE_WORLDS.find((w) => w.id === 'bee-cafe') ?? null,
    [],
  );
  const beeCafePlayable =
    beeCafeWorld !== null && classifyWorld(beeCafeWorld, ageBand, model.cefr) === 'playable';

  // Progress toward the next CEFR level for the active language. Falls back to a
  // fresh A1 baseline so a just-started language still shows an inviting climb.
  const activeProgress = useMemo(
    () =>
      activeLanguage
        ? languageProgress[activeLanguage] ?? defaultLanguageCEFRProgress(activeLanguage)
        : null,
    [activeLanguage, languageProgress],
  );

  const handleLanguageSelect = useCallback(
    (selected: TargetLanguage) => {
      if (selectorMode === 'target') {
        onLanguageChange?.(selected);
        if (showLanguageOnboarding) onLanguageOnboardingComplete?.();
      } else {
        // TargetLanguage ⊆ SupportLanguage — cast is safe
        onSupportLanguageChange?.(selected as SupportLanguage);
      }
      setShowLangSelector(false);
    },
    [selectorMode, showLanguageOnboarding, onLanguageChange, onLanguageOnboardingComplete, onSupportLanguageChange],
  );

  const playWorld = useCallback(
    (world: LanguageWorld) => {
      playPop();
      onPlayWorld(world.id);
    },
    [onPlayWorld, playPop],
  );

  const startMission = useCallback(
    (firstWorld: LanguageWorld) => {
      playMagic();
      onPlayWorld(firstWorld.id);
    },
    [onPlayWorld, playMagic],
  );

  // "Accept the challenge" from the level strip → launch today's first world (or
  // the first free-play world) so the motivation spike becomes a single tap.
  const acceptChallenge = useCallback(() => {
    const world = model.mission?.worlds[0] ?? model.regions[0]?.worlds[0];
    if (world) startMission(world);
  }, [model.mission, model.regions, startMission]);

  return (
    <div
      className="mx-auto max-w-3xl space-y-6 px-4 py-6"
      style={{ color: 'var(--color-text, #1f2937)' }}
    >
      {showLangSelector && activeLanguage && (
        <LanguageSelector
          ageBand={ageBand}
          activeLanguage={activeLanguage}
          selectedLanguage={selectorMode === 'support' ? (supportLanguage as TargetLanguage) : activeLanguage}
          selectionMode={selectorMode}
          disabledLanguage={selectorMode === 'support' ? activeLanguage : undefined}
          languageProgress={languageProgress}
          onSelectLanguage={handleLanguageSelect}
          onClose={() => setShowLangSelector(false)}
          isOnboarding={showLanguageOnboarding && Object.keys(languageProgress).length === 0}
          uiLang={lang}
        />
      )}

      <AnimatePresence>
        {justLeveledUpTo && activeLanguage && (
          <LevelUpCelebration
            level={justLeveledUpTo}
            language={activeLanguage}
            onDismiss={() => onDismissLevelUp?.()}
            uiLang={lang}
          />
        )}
      </AnimatePresence>

      {(onExit || activeLanguage) && (
        <div className="flex items-center justify-between gap-2">
          {onExit ? (
            <button
              onClick={onExit}
              className="flex items-center gap-1 rounded-full border border-purple-200 bg-white/70 py-1.5 pl-2 pr-3 text-sm font-semibold text-purple-700 shadow-sm transition-all hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4" />
              {tUI('backToMenu', lang)}
            </button>
          ) : <span />}
          {activeLanguage && (
            <div className="flex flex-wrap items-center gap-2">
              {onSupportLanguageChange && (
                <button
                  onClick={() => { setSelectorMode('support'); setShowLangSelector(true); }}
                  title={tUI('switchSupportLanguage', lang)}
                  className="rounded-full border border-gray-200 bg-gray-100 px-2 py-1 text-sm font-medium text-gray-700 transition-all hover:bg-gray-200"
                >
                  {TARGET_LANGUAGES[supportLanguage as TargetLanguage]?.flag ?? '🌐'} {tUI('knownLangTag', lang)}
                </button>
              )}
              {onLanguageChange && (
                <LanguageBadge
                  language={activeLanguage}
                  cefrLevel={currentLevel ?? 'A1'}
                  label={tUI('practiceLangTag', lang)}
                  onClick={() => { setSelectorMode('target'); setShowLangSelector(true); }}
                />
              )}
            </div>
          )}
        </div>
      )}

      {ageExp.showMascotGreeting && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xl font-bold"
          style={{ color: 'var(--color-heading, #1f2937)' }}
        >
          {tUI('greeting', lang)} {childName ? `— ${childName}` : ''}
        </motion.p>
      )}

      {model.mission && (
        <MissionHeroCard
          mission={model.mission}
          lang={lang}
          showMascot={ageExp.showMascotGreeting}
          highMotion={highMotion}
          onStart={startMission}
        />
      )}

      {beeCafeWorld && beeCafePlayable && (
        <BeeCafeFeaturedTile
          world={beeCafeWorld}
          lang={lang}
          large={large}
          highMotion={highMotion}
          onPlay={playWorld}
        />
      )}

      {model.living && <LivingGardenStrip living={model.living} lang={lang} />}

      {activeProgress && (
        <NextLevelStrip progress={activeProgress} ageBand={ageBand} lang={lang} onAccept={acceptChallenge} />
      )}

      <div className="space-y-1">
        <h2 className="px-1 text-2xl font-extrabold" style={{ color: 'var(--color-heading, #1f2937)' }}>
          {tUI('homeFreePlayTitle', lang)}
        </h2>
        <p className="px-1 text-sm" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
          {tUI('homeFreePlaySubtitle', lang)}
        </p>
      </div>

      {model.regions.map(group => (
        <RegionRow
          key={group.region}
          region={group.region}
          worlds={group.worlds}
          lang={lang}
          large={large}
          highMotion={highMotion}
          onPlay={playWorld}
        />
      ))}

      {model.comingSoon.length > 0 && (
        <section className="space-y-3">
          <h3 className="px-1 text-lg font-bold" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
            {tUI('homeMoreComing', lang)}
          </h3>
          <div className={`grid gap-3 ${large ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3 sm:grid-cols-4'}`}>
            {model.comingSoon.map((world, index) => (
              <WorldTile
                key={world.id}
                world={world}
                comingSoon
                lang={lang}
                index={index}
                large={large}
                highMotion={false}
                unlockLevel={worldUnlockLevel(world, ageBand, model.cefr)}
                onPlay={playWorld}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
