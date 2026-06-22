/**
 * ParentSetupView - presentational shell composing the parent setup sections.
 */

import { motion } from 'framer-motion';
import { ChevronRight, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type ParentSetupCopy } from '../ftueComplianceCopy';
import { type ParentSettings } from './parentSetup.domain';
import { type ParentSetupTheme } from './parentSetupTheme';
import {
  ChildScopeNote,
  EmailSection,
  FiltersSection,
  ParentAgeSection,
  ScreenTimeSection,
} from './ParentSetupSections';

interface ParentSetupViewProps {
  t: (key: string, params?: Record<string, string | number>) => string;
  copy: ParentSetupCopy;
  theme: ParentSetupTheme;
  settings: ParentSettings;
  displayChildName: string;
  onUpdate: <K extends keyof ParentSettings>(key: K, value: ParentSettings[K]) => void;
  onComplete: () => void;
  onSkip: () => void;
  onBack?: () => void;
}

export function ParentSetupView({
  t,
  copy,
  theme,
  settings,
  displayChildName,
  onUpdate,
  onComplete,
  onSkip,
  onBack,
}: ParentSetupViewProps) {
  const sectionProps = { copy, theme, settings, displayChildName, onUpdate };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col flex-1 min-h-0"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <motion.span
            className="text-5xl inline-block mb-2"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            👨‍👩‍👧‍👦
          </motion.span>
          <h1 className="text-2xl font-black text-foreground">
            {t('common.ftue.parentSetup.title')}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t('common.ftue.parentSetup.subtitle', { name: displayChildName })}
          </p>
        </div>

        <div className={`rounded-2xl p-5 space-y-5 flex-1 min-h-0 overflow-y-auto ${theme.isDark ? 'bg-gray-900/80 backdrop-blur border border-gray-700' : 'bg-card shadow-xl border border-border'}`}>
          <EmailSection {...sectionProps} />
          <ScreenTimeSection {...sectionProps} />
          <FiltersSection {...sectionProps} />
          <ParentAgeSection {...sectionProps} />
          <ChildScopeNote {...sectionProps} />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <Button
            variant="outline"
            onClick={onSkip}
            className={`flex-1 h-14 rounded-xl border-2 ${theme.isDark ? 'border-gray-600 hover:border-gray-500 text-gray-300 bg-gray-800/50' : 'border-gray-300 hover:border-gray-400 text-gray-600'}`}
          >
            <SkipForward className="w-4 h-4 mr-2" />
            {t('common.ftue.parentSetup.skipForNow')}
          </Button>

          <Button
            onClick={onComplete}
            className="flex-1 h-14 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg font-bold text-base text-white"
          >
            {t('common.ftue.parentSetup.saveSettings')}
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </div>

        {/* Back button */}
        {onBack && (
          <button
            onClick={onBack}
            className={`block mx-auto mt-4 text-sm ${theme.isDark ? 'text-gray-400 hover:text-gray-200' : 'text-muted-foreground hover:text-foreground'}`}
          >
            ← {t('common.back')}
          </button>
        )}
      </motion.div>
    </div>
  );
}
