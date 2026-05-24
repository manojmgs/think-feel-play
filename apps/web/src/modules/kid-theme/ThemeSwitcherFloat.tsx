/**
 * ThemeSwitcherFloat - Floating theme selector button (module-scoped)
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Sparkles } from 'lucide-react';
import { useTheme } from './ThemeContext';
import {
  THEMES,
  getAllThemes,
  getThemeForAgeBand,
  getAppropriateThemesForAge,
  generateThemeCSSVariables,
  type ThemeConfig,
  type ThemeName,
  getThemeFamily,
} from './kidThemes';

const THEME_STORAGE_KEY = 'pequemente_kid_theme';

function readStoredThemeName(): ThemeName | null {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved && THEMES[saved as ThemeName] ? (saved as ThemeName) : null;
  } catch {
    return null;
  }
}

function writeStoredThemeName(themeId: ThemeName): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
  } catch (e) {
    // ignore storage errors (best-effort)
    void e;
  }
}

function clearStoredThemeName(): void {
  try {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
  } catch (e) {
    // ignore storage errors (best-effort)
    void e;
  }
}

interface ThemeSwitcherFloatProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  show?: boolean;
}

// Extract state and side-effects into a small hook to reduce component size
function useThemeSwitcherLogic(ageGroup: string, overrideTheme: (t: any) => void) {
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(() => {
    const savedThemeName = readStoredThemeName();
    return savedThemeName ? THEMES[savedThemeName] : getThemeForAgeBand(ageGroup as any);
  });

  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const savedTheme = readStoredThemeName();
    if (!savedTheme) setCurrentTheme(getThemeForAgeBand(ageGroup as any));
  }, [ageGroup]);

  useEffect(() => {
    const root = document.documentElement;
    const cssVars = generateThemeCSSVariables(currentTheme);
    Object.entries(cssVars).forEach(([key, value]) => root.style.setProperty(key, value));
    root.setAttribute('data-kid-theme', currentTheme.id);
  }, [currentTheme]);

  useEffect(() => {
    const savedTheme = readStoredThemeName();
    if (!savedTheme) {
      overrideTheme(null);
      return;
    }
    overrideTheme(getThemeFamily(currentTheme.id));
  }, [currentTheme.id, overrideTheme]);

  const handleThemeSelect = (theme: ThemeConfig, close: () => void) => {
    setCurrentTheme(theme);
    writeStoredThemeName(theme.id);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
    setTimeout(() => close(), 500);
  };

  const handleResetToDefault = (close: () => void) => {
    clearStoredThemeName();
    setCurrentTheme(getThemeForAgeBand(ageGroup as any));
    close();
  };

  return { currentTheme, showConfetti, handleThemeSelect, handleResetToDefault };
}

export function ThemeSwitcherFloat({ position = 'bottom-left', show = true }: ThemeSwitcherFloatProps) {
  const { ageGroup, overrideTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const { currentTheme, showConfetti, handleThemeSelect, handleResetToDefault } = useThemeSwitcherLogic(ageGroup, overrideTheme);

  const positionClasses = { 'top-left': 'left-4', 'top-right': 'right-4', 'bottom-left': 'left-4', 'bottom-right': 'right-4' };
  const positionStyles = {
    'top-left': { top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' },
    'top-right': { top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' },
    'bottom-left': { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' },
    'bottom-right': { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' },
  } as Record<NonNullable<ThemeSwitcherFloatProps['position']>, React.CSSProperties>;

  if (!show) return null;

  const appropriateThemes = getAppropriateThemesForAge(ageGroup);
  const allThemes = getAllThemes();

  return (
    <>
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 200 }}
        onClick={() => setIsOpen(true)}
        className={`fixed ${positionClasses[position]} z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/40 shadow-xl backdrop-blur-xl transition-all hover:scale-110 active:scale-95`}
        style={{ ...positionStyles[position], background: currentTheme.colors.gradient }}
        aria-label="Change theme"
        aria-haspopup="dialog"
      >
        <span className="text-xl">{currentTheme.emoji}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsOpen(false)} className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />

            <motion.div initial={{ opacity: 0, scale: 0.9, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 50 }} className="fixed inset-x-3 top-auto z-50 mx-auto max-w-lg overflow-hidden rounded-3xl border border-white/10 shadow-2xl" style={{ background: currentTheme.colors.surface, bottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)', maxHeight: 'min(80vh, 720px)' }}>
              <div className="p-4 flex items-center justify-between" style={{ background: currentTheme.colors.gradient }}>
                <div className="flex items-center gap-3"><Sparkles className="w-6 h-6 text-white" /><h2 className="text-xl font-bold text-white">Choose Your World</h2></div>
                <button onClick={() => setIsOpen(false)} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"><X className="w-5 h-5 text-white" /></button>
              </div>

              <div className="p-4 overflow-y-auto" style={{ maxHeight: '60vh' }}>
                <p className="text-sm mb-3 font-medium" style={{ color: currentTheme.colors.textMuted }}>✨ Recommended for you</p>
                <div className="grid grid-cols-1 gap-3 mb-6">
                  {appropriateThemes.map((theme) => (
                    <ThemeCard key={theme.id} theme={theme} isSelected={currentTheme.id === theme.id} isRecommended={theme.ageBand === ageGroup} onSelect={() => handleThemeSelect(theme, () => setIsOpen(false))} />
                  ))}
                </div>

                {appropriateThemes.length < allThemes.length && (
                  <>
                    <p className="text-sm mb-3 font-medium" style={{ color: currentTheme.colors.textMuted }}>🎨 All themes</p>
                    <div className="grid grid-cols-1 gap-3">{allThemes.filter(t => !appropriateThemes.includes(t)).map((theme) => (<ThemeCard key={theme.id} theme={theme} isSelected={currentTheme.id === theme.id} isRecommended={false} onSelect={() => handleThemeSelect(theme, () => setIsOpen(false))} />))}</div>
                  </>
                )}

                <button onClick={() => handleResetToDefault(() => setIsOpen(false))} className="w-full mt-4 py-3 text-sm font-medium rounded-xl transition-colors" style={{ color: currentTheme.colors.textMuted, background: currentTheme.colors.background }}>Reset to age-appropriate theme</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>{showConfetti && <ThemeConfetti />}</AnimatePresence>
    </>
  );
}

interface ThemeCardProps { theme: ThemeConfig; isSelected: boolean; isRecommended: boolean; onSelect: () => void; }

function ThemeCard({ theme, isSelected, isRecommended, onSelect }: ThemeCardProps) {
  return (
    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onSelect} className={`relative w-full p-4 rounded-2xl text-left transition-all ${isSelected ? 'ring-2 ring-offset-2' : ''}`} style={{ background: theme.colors.background, color: theme.colors.text, ['--tw-ring-color' as string]: theme.colors.primary } as React.CSSProperties}>
      {isSelected && (<motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center" style={{ background: theme.colors.success }}><Check className="w-4 h-4 text-white" /></motion.div>)}
      {isRecommended && !isSelected && (<div className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: theme.colors.accent, color: theme.colors.background }}>FOR YOU</div>)}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shadow-lg" style={{ background: theme.colors.gradient }}>{theme.emoji}</div>
        <div className="flex-1">
          <h3 className="font-bold text-lg" style={{ color: theme.colors.text }}>{theme.name}</h3>
          <p className="text-sm" style={{ color: theme.colors.textMuted }}>{theme.description}</p>
        </div>
      </div>
      <div className="flex gap-1 mt-3">{[theme.colors.primary, theme.colors.secondary, theme.colors.accent].map((color, i) => (<div key={i} className="flex-1 h-2 rounded-full" style={{ background: color }} />))}</div>
      <div className="mt-3 flex items-center gap-2 text-sm"><span>{theme.mascot.emoji}</span><span style={{ color: theme.colors.textMuted }}>{theme.mascot.name} says: "{theme.mascot.greeting}"</span></div>
    </motion.button>
  );
}

function ThemeConfetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({ id: i, x: Math.random() * 100, delay: Math.random() * 0.5, size: Math.random() * 8 + 4, color: ['#FF6B9D', '#FFE66D', '#4ECDC4', '#7C4DFF', '#00E676'][Math.floor(Math.random() * 5)] }));
  return (<div className="fixed inset-0 pointer-events-none z-[100]">{particles.map((p) => (<motion.div key={p.id} initial={{ x: `${p.x}vw`, y: '-10vh', rotate: 0, opacity: 1 }} animate={{ y: '110vh', rotate: 360 * (Math.random() > 0.5 ? 1 : -1), opacity: 0 }} transition={{ duration: 2 + Math.random(), delay: p.delay, ease: 'linear' }} className="absolute rounded-full" style={{ width: p.size, height: p.size, background: p.color }} />))}</div>);
}

export default ThemeSwitcherFloat;

