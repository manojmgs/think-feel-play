/**
 * ThemeSwitcher Component
 *
 * Allows users to switch between available themes:
 * - Thinking Island (playful, ages 3-9)
 * - Cyber Core (modern dark, ages 10-17)
 * - Academic (professional, institutional)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Check, Sun, Moon, GraduationCap, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme, ThemeName, AVAILABLE_THEMES } from '@/contexts/ThemeContext';

interface ThemeSwitcherProps {
  /** Show as floating button or inline */
  variant?: 'floating' | 'inline' | 'dropdown';
  /** Position for floating variant */
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
  /** Show theme labels */
  showLabels?: boolean;
}

const THEME_ICONS: Record<ThemeName, React.ReactNode> = {
  island: <Sun className="w-5 h-5 text-orange-500" />,
  cyber: <Moon className="w-5 h-5 text-purple-400" />,
  academic: <GraduationCap className="w-5 h-5 text-blue-600" />,
};

const THEME_COLORS: Record<ThemeName, string> = {
  island: 'from-orange-400 to-pink-400',
  cyber: 'from-purple-600 to-blue-600',
  academic: 'from-slate-600 to-blue-700',
};

export function ThemeSwitcher({
  variant = 'floating',
  position = 'bottom-right',
  showLabels = true,
}: ThemeSwitcherProps) {
  const { theme, overrideTheme, availableThemes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectTheme = (themeName: ThemeName) => {
    overrideTheme(themeName);
    setIsOpen(false);
  };

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'bottom-right': 'bottom-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-left': 'bottom-4 left-4',
  };

  if (variant === 'inline') {
    return (
      <div className="flex gap-2 flex-wrap">
        {availableThemes.map((t) => (
          <button
            key={t.name}
            onClick={() => handleSelectTheme(t.name)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
              theme === t.name
                ? 'border-primary bg-primary/10 shadow-md'
                : 'border-border hover:border-primary/50 bg-card'
            }`}
          >
            {THEME_ICONS[t.name]}
            {showLabels && <span className="text-sm font-medium">{t.label}</span>}
            {theme === t.name && <Check className="w-4 h-4 text-primary" />}
          </button>
        ))}
      </div>
    );
  }

  if (variant === 'dropdown') {
    return (
      <div className="relative">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="gap-2"
        >
          <Palette className="w-4 h-4" />
          <span className="hidden sm:inline">Theme</span>
        </Button>

        <AnimatePresence>
          {isOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden"
              >
                <div className="p-2">
                  <p className="text-xs font-medium text-muted-foreground px-2 py-1">
                    Choose Theme
                  </p>
                  {availableThemes.map((t) => (
                    <button
                      key={t.name}
                      onClick={() => handleSelectTheme(t.name)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                        theme === t.name
                          ? 'bg-primary/10'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${THEME_COLORS[t.name]} flex items-center justify-center`}>
                        {THEME_ICONS[t.name]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground">{t.label}</p>
                        <p className="text-xs text-muted-foreground truncate">{t.description}</p>
                      </div>
                      {theme === t.name && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Floating variant
  return (
    <div className={`fixed ${positionClasses[position]} z-50`}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-16 right-0 w-72 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-4 border-b border-border bg-muted/30">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Choose Theme
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-muted rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-3 space-y-2">
              {availableThemes.map((t) => (
                <motion.button
                  key={t.name}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectTheme(t.name)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                    theme === t.name
                      ? 'bg-primary/10 border-2 border-primary shadow-sm'
                      : 'bg-muted/50 border-2 border-transparent hover:border-border'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${THEME_COLORS[t.name]} flex items-center justify-center shadow-lg`}>
                    <div className="text-white">
                      {THEME_ICONS[t.name]}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground">{t.label}</p>
                    <p className="text-xs text-muted-foreground">{t.description}</p>
                  </div>
                  {theme === t.name && (
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full bg-gradient-to-br ${THEME_COLORS[theme]} shadow-lg flex items-center justify-center text-white transition-shadow hover:shadow-xl`}
      >
        <Palette className="w-6 h-6" />
      </motion.button>
    </div>
  );
}

export default ThemeSwitcher;
