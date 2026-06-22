// Re-export from barrel
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Check, Sun, Moon, GraduationCap, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from './ThemeContext';

type ThemeFamily = 'island' | 'cyber' | 'academic';

const THEME_ICONS: Record<ThemeFamily, React.ReactNode> = {
  island: <Sun className="w-5 h-5 text-orange-500" />,
  cyber: <Moon className="w-5 h-5 text-purple-400" />,
  academic: <GraduationCap className="w-5 h-5 text-blue-600" />,
};

export type ThemeSwitcherVariant = 'dropdown' | 'inline' | 'button';

export interface ThemeSwitcherProps {
  variant?: ThemeSwitcherVariant;
}

export function ThemeSwitcher({ variant = 'dropdown' }: ThemeSwitcherProps) {
  const { theme, overrideTheme, availableThemes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  // If variant isn't the dropdown, render a compact button-only control.
  if (variant !== 'dropdown') {
	return (
	  <Button variant="outline" size="sm" onClick={() => setIsOpen(v => !v)} className="gap-2">
		<Palette className="w-4 h-4" />
		<span className="hidden sm:inline">Theme</span>
	  </Button>
	);
  }

  return (
	<div className="relative">
	  <Button variant="outline" size="sm" onClick={() => setIsOpen(v => !v)} className="gap-2">
		<Palette className="w-4 h-4" />
		<span className="hidden sm:inline">Theme</span>
	  </Button>

	  <AnimatePresence>
		{isOpen && (
		  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
			<div className="p-2">
			  {availableThemes.map(t => (
				<button key={t.name} onClick={() => { overrideTheme(t.name as ThemeFamily); setIsOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left ${theme === t.name ? 'bg-primary/10' : 'hover:bg-muted'}`}>
				  <div className="w-8 h-8 rounded-md flex items-center justify-center">{THEME_ICONS[t.name as ThemeFamily]}</div>
				  <div className="flex-1 min-w-0">
					<div className="font-medium text-sm">{t.label}</div>
					<div className="text-xs text-muted-foreground truncate">{t.description}</div>
				  </div>
				  {theme === t.name && <Check className="w-4 h-4 text-primary" />}
				</button>
			  ))}
			</div>
		  </motion.div>
		)}
	  </AnimatePresence>
	</div>
  );
}

export default ThemeSwitcher;

