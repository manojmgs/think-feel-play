/**
 * ThemeSwitcherFloat - Floating theme selector button (module-scoped)
 */

import React, { useState } from 'react';
import { motion, AnimatePresence, type MotionProps } from 'framer-motion';
import { X, Check, Sparkles } from 'lucide-react';
import { useTheme } from './ThemeContext';
import {
  getAllThemes,
  getAppropriateThemesForAge,
  type ThemeConfig,
} from './kidThemes';
import type { AgeExperienceConfig } from './ageExperience';

interface ThemeSwitcherFloatProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  show?: boolean;
}

function getPickerDensityClasses(ageExperience: AgeExperienceConfig): { sheet: string; body: string; sectionGap: string } {
  if (ageExperience.uiDensity === 'very-low') {
    return { sheet: 'max-h-[84vh]', body: 'p-3 sm:p-4', sectionGap: 'mb-5' };
  }

  if (ageExperience.uiDensity === 'low') {
    return { sheet: 'max-h-[82vh]', body: 'p-4 sm:p-5', sectionGap: 'mb-6' };
  }

  return { sheet: 'max-h-[80vh]', body: 'p-5 sm:p-6', sectionGap: 'mb-6' };
}

function getCardSizeClasses(ageExperience: AgeExperienceConfig): { container: string; emoji: string; title: string; description: string; badge: string } {
  if (ageExperience.preferredCardSize === 'compact') {
    return { container: 'p-3 sm:p-4', emoji: 'h-12 w-12 text-xl', title: 'text-base', description: 'text-xs', badge: 'text-[10px] px-2 py-0.5' };
  }

  if (ageExperience.preferredCardSize === 'large') {
    return { container: 'p-5 sm:p-6', emoji: 'h-16 w-16 text-3xl', title: 'text-xl', description: 'text-sm', badge: 'text-xs px-2.5 py-1' };
  }

  return { container: 'p-4 sm:p-5', emoji: 'h-14 w-14 text-2xl', title: 'text-lg', description: 'text-sm', badge: 'text-xs px-2.5 py-1' };
}

function getSheetMotionProps(ageExperience: AgeExperienceConfig): MotionProps {
  if (!ageExperience.allowHighMotion || ageExperience.motionLevel === 'very-low') {
    return {
      initial: { opacity: 0, scale: 0.98, y: 28 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.98, y: 28 },
      transition: { duration: 0.16, ease: 'easeOut' },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.94, y: 42 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.96, y: 42 },
    transition: { type: 'spring', stiffness: 220, damping: 24 },
  };
}

function getCardMotionProps(ageExperience: AgeExperienceConfig): MotionProps {
  if (!ageExperience.allowHighMotion) {
    return {
      whileHover: { scale: 1.01 },
      whileTap: { scale: 0.99 },
      transition: { duration: 0.12, ease: 'easeOut' },
    };
  }

  return {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { type: 'spring', stiffness: 260, damping: 22 },
  };
}

function getRecommendedBadgeLabel(ageExperience: AgeExperienceConfig): string {
  if (ageExperience.languageTone === 'mature') {
    return 'Recommended';
  }

  if (ageExperience.languageTone === 'skillful') {
    return 'Top pick';
  }

  if (ageExperience.languageTone === 'adventurous') {
    return 'Quest pick';
  }

  return 'For you';
}

export function ThemeSwitcherFloat({ position = 'bottom-left', show = true }: ThemeSwitcherFloatProps) {
  const { ageGroup, ageExperience, activeTheme, setThemeId, resetThemeToAgeDefault, isFloatingSwitcherSuppressed } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const positionClasses = { 'top-left': 'left-4', 'top-right': 'right-4', 'bottom-left': 'left-4', 'bottom-right': 'right-4' };
  const positionStyles = {
    'top-left': { top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' },
    'top-right': { top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' },
    'bottom-left': { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' },
    'bottom-right': { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' },
  } as Record<NonNullable<ThemeSwitcherFloatProps['position']>, React.CSSProperties>;

  const density = getPickerDensityClasses(ageExperience);
  const cardSize = getCardSizeClasses(ageExperience);
  const currentThemeLabel = `${activeTheme.emoji} ${activeTheme.name}`;

  if (!show || isFloatingSwitcherSuppressed) return null;
  const appropriateThemes = getAppropriateThemesForAge(ageGroup).slice(0, ageExperience.maxRecommendedThemesVisible);
  const allThemes = getAllThemes();

  const handleThemeSelect = (theme: ThemeConfig, close: () => void) => {
    setThemeId(theme.id);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
    setTimeout(() => close(), 500);
  };

  const handleResetToDefault = (close: () => void) => {
    resetThemeToAgeDefault();
    close();
  };

  return (
    <>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 200 }}
        onClick={() => setIsOpen(true)}
        className={`fixed ${positionClasses[position]} z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/40 shadow-xl backdrop-blur-xl transition-all hover:scale-110 active:scale-95`}
        style={{ ...positionStyles[position], background: activeTheme.colors.gradient }}
        aria-label="Change theme"
        aria-haspopup="dialog"
      >
        <span className="text-xl">{activeTheme.emoji}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsOpen(false)} className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />

            <motion.div
              {...getSheetMotionProps(ageExperience)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="theme-picker-title"
              aria-describedby={ageExperience.themePickerSubtitle ? 'theme-picker-subtitle' : undefined}
              className={`fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-lg overflow-hidden rounded-t-3xl border border-white/10 shadow-2xl sm:inset-x-3 sm:bottom-3 sm:rounded-3xl ${density.sheet}`}
              style={{ background: activeTheme.colors.surface, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
            >
              <div className="flex items-start justify-between gap-3 p-4 sm:p-5" style={{ background: activeTheme.colors.gradient }}>
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/18 text-2xl shadow-lg ring-1 ring-white/20">{activeTheme.emoji}</div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 id="theme-picker-title" className="truncate text-xl font-bold text-white sm:text-2xl">{ageExperience.themePickerTitle}</h2>
                      <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90">{ageExperience.shortLabel}</span>
                    </div>
                    {ageExperience.themePickerSubtitle && (
                      <p id="theme-picker-subtitle" className="mt-1 max-w-[32ch] text-sm leading-5 text-white/90 sm:text-[15px]">{ageExperience.themePickerSubtitle}</p>
                    )}
                  </div>
                </div>

                <button onClick={() => setIsOpen(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent" aria-label="Close theme picker">
                  <X className="h-5 w-5 text-white" />
                </button>
              </div>

              <div className={`${density.body} overflow-y-auto`} style={{ maxHeight: '60vh' }}>
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: activeTheme.colors.background, color: activeTheme.colors.text }}>
                    <Sparkles className="h-3.5 w-3.5" />
                    Current world: {currentThemeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ background: activeTheme.colors.surface, color: activeTheme.colors.textMuted }}>
                    {ageExperience.label}
                  </span>
                </div>

                <p className="mb-3 text-sm font-medium" style={{ color: activeTheme.colors.textMuted }}>{ageExperience.recommendedSectionTitle}</p>
                <div className={`grid grid-cols-1 gap-3 ${density.sectionGap}`}>
                  {appropriateThemes.map((theme) => (
                    <ThemeCard
                      key={theme.id}
                      theme={theme}
                      isSelected={activeTheme.id === theme.id}
                      isRecommended={theme.ageBand === ageGroup}
                      onSelect={() => handleThemeSelect(theme, () => setIsOpen(false))}
                      ageExperience={ageExperience}
                      cardSizeClasses={cardSize}
                    />
                  ))}
                </div>

                {appropriateThemes.length < allThemes.length && (
                  <>
                    <p className="mb-3 text-sm font-medium" style={{ color: activeTheme.colors.textMuted }}>{ageExperience.allThemesSectionTitle}</p>
                    <div className="grid grid-cols-1 gap-3">
                      {allThemes.filter((t) => !appropriateThemes.includes(t)).map((theme) => (
                        <ThemeCard
                          key={theme.id}
                          theme={theme}
                          isSelected={activeTheme.id === theme.id}
                          isRecommended={false}
                          onSelect={() => handleThemeSelect(theme, () => setIsOpen(false))}
                          ageExperience={ageExperience}
                          cardSizeClasses={cardSize}
                        />
                      ))}
                    </div>
                  </>
                )}

                <button onClick={() => handleResetToDefault(() => setIsOpen(false))} className="mt-4 w-full rounded-2xl px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ color: activeTheme.colors.textMuted, background: activeTheme.colors.background, ['--tw-ring-color' as string]: activeTheme.colors.primary } as React.CSSProperties}>
                  {ageExperience.themePickerResetLabel}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>{showConfetti && <ThemeConfetti />}</AnimatePresence>
    </>
  );
}

interface ThemeCardProps {
  theme: ThemeConfig;
  isSelected: boolean;
  isRecommended: boolean;
  onSelect: () => void;
  ageExperience: AgeExperienceConfig;
  cardSizeClasses: { container: string; emoji: string; title: string; description: string; badge: string };
}

function ThemeCard({ theme, isSelected, isRecommended, onSelect, ageExperience, cardSizeClasses }: ThemeCardProps) {
  const motionProps = getCardMotionProps(ageExperience);
  const badgeLabel = getRecommendedBadgeLabel(ageExperience);

  return (
    <motion.button
      {...motionProps}
      onClick={onSelect}
      className={`relative w-full rounded-3xl text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${cardSizeClasses.container} ${isSelected ? 'shadow-2xl' : 'shadow-md'}`}
      style={{
        background: theme.colors.background,
        color: theme.colors.text,
        ['--tw-ring-color' as string]: theme.colors.primary,
        boxShadow: isSelected ? `0 18px 40px ${theme.colors.primary}22` : undefined,
      } as React.CSSProperties}
    >
      <div
        className={`absolute inset-0 rounded-3xl border transition-all ${isSelected ? 'border-current/25' : 'border-transparent'}`}
        style={isSelected ? { borderColor: theme.colors.primary } : undefined}
      />

      {isSelected && (
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full shadow-lg" style={{ background: theme.colors.success }}>
          <Check className="h-4 w-4 text-white" />
        </motion.div>
      )}

      {isRecommended && !isSelected && (
        <div className={`absolute right-3 top-3 rounded-full font-bold shadow-sm ${cardSizeClasses.badge}`} style={{ background: theme.colors.accent, color: theme.colors.background }}>
          <span className="inline-flex items-center gap-1 px-2 py-0.5">✨ {badgeLabel}</span>
        </div>
      )}

      <div className="relative flex items-center gap-4">
        <div className={`flex shrink-0 items-center justify-center rounded-2xl text-2xl shadow-lg ring-1 ring-black/5 ${cardSizeClasses.emoji}`} style={{ background: theme.colors.gradient }}>{theme.emoji}</div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-bold leading-tight ${cardSizeClasses.title}`} style={{ color: theme.colors.text }}>{theme.name}</h3>
          </div>
          {ageExperience.showDetailedDescriptions ? (<p className={`mt-1 leading-5 ${cardSizeClasses.description}`} style={{ color: theme.colors.textMuted }}>{theme.description}</p>) : null}
        </div>
      </div>

      <div className="relative mt-4 flex gap-1.5">{[theme.colors.primary, theme.colors.secondary, theme.colors.accent].map((color, i) => (<div key={i} className="h-2 flex-1 rounded-full" style={{ background: color }} />))}</div>
      {ageExperience.showMascotGreeting && (<div className="relative mt-3 flex items-center gap-2 text-sm"><span className="text-base">{theme.mascot.emoji}</span><span style={{ color: theme.colors.textMuted }}>{theme.mascot.name} says: "{theme.mascot.greeting}"</span></div>)}
    </motion.button>
  );
}

function ThemeConfetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({ id: i, x: Math.random() * 100, delay: Math.random() * 0.5, size: Math.random() * 8 + 4, color: ['#FF6B9D', '#FFE66D', '#4ECDC4', '#7C4DFF', '#00E676'][Math.floor(Math.random() * 5)] }));
  return (<div className="fixed inset-0 pointer-events-none z-[100]">{particles.map((p) => (<motion.div key={p.id} initial={{ x: `${p.x}vw`, y: '-10vh', rotate: 0, opacity: 1 }} animate={{ y: '110vh', rotate: 360 * (Math.random() > 0.5 ? 1 : -1), opacity: 0 }} transition={{ duration: 2 + Math.random(), delay: p.delay, ease: 'linear' }} className="absolute rounded-full" style={{ width: p.size, height: p.size, background: p.color }} />))}</div>);
}

export default ThemeSwitcherFloat;

