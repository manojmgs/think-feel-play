// @languagebee-mode
/**
 * LanguageSelector — Onboarding & Language Switcher
 *
 * Used in two contexts:
 * 1. First launch: child picks a language to learn (onboarding)
 * 2. Home screen: language badge / switcher in the header
 *
 * MODULE_BIBLE compliance:
 * - All static labels via tUI() — never hardcoded English
 * - No scores, points, or leaderboards shown
 * - Progress labels remain informational; unlocked levels are listed as text
 * - CEFR badge shows level but never says "good" or "bad"
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import {
  TARGET_LANGUAGES,
  CEFR_LEVEL_META,
} from './types/languageBeeLanguage';
import type { TargetLanguage, CEFRLevel, LanguageCEFRProgress } from './types/languageBeeLanguage';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import { tUI } from './i18n/i18n';
import { PILOT_CONFIG } from './domain/pilotConfig';

// ── Props ─────────────────────────────────────────────────────────────────────

interface LanguageSelectorProps {
  /** @deprecated Retained for compatibility; CEFR availability ignores age. */
  ageBand: AgeBand;
  activeLanguage: TargetLanguage;
  selectedLanguage?: TargetLanguage;
  selectionMode?: 'target' | 'support';
  disabledLanguage?: TargetLanguage;
  languageProgress: Partial<Record<TargetLanguage, LanguageCEFRProgress>>;
  onSelectLanguage: (language: TargetLanguage) => void;
  onClose: () => void;
  isOnboarding?: boolean;
  /** UI language for labels (default: 'en') */
  uiLang?: string;
}

// ── CEFR badge colours ────────────────────────────────────────────────────────

const LEVEL_COLORS: Record<CEFRLevel, { bg: string; text: string; border: string }> = {
  A1: { bg: 'bg-green-100',  text: 'text-green-800',  border: 'border-green-300' },
  A2: { bg: 'bg-teal-100',   text: 'text-teal-800',   border: 'border-teal-300'  },
  B1: { bg: 'bg-blue-100',   text: 'text-blue-800',   border: 'border-blue-300'  },
  B2: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300'},
  C1: { bg: 'bg-amber-100',  text: 'text-amber-800',  border: 'border-amber-300' },
  C2: { bg: 'bg-rose-100',   text: 'text-rose-800',   border: 'border-rose-300'  },
};

// ── Sub-components ────────────────────────────────────────────────────────────

function CEFRBadge({ level }: { level: CEFRLevel }) {
  const c = LEVEL_COLORS[level];
  const meta = CEFR_LEVEL_META[level];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      {level}
      <span className="font-normal opacity-70">· {meta.label}</span>
    </span>
  );
}

function LanguageCard({
  language,
  isActive,
  isStarted,
  cefrProgress,
  onSelect,
  uiLang,
  selectionMode,
  isDisabled,
}: {
  language: TargetLanguage;
  isActive: boolean;
  isStarted: boolean;
  cefrProgress?: LanguageCEFRProgress;
  onSelect: () => void;
  uiLang: string;
  selectionMode: 'target' | 'support';
  isDisabled: boolean;
}) {
  const meta = TARGET_LANGUAGES[language];
  const currentLevel = cefrProgress?.currentLevel ?? 'A1';
  const wordsLearned = cefrProgress?.wordsAtLevel ?? 0;
  const levelMeta = CEFR_LEVEL_META[currentLevel];
  const isEnglish = language === 'en';
  const showLearningProgress =
    PILOT_CONFIG.showCefrBadges && selectionMode === 'target' && !isEnglish;

  return (
    <motion.button
      type="button"
      whileHover={isDisabled ? undefined : { scale: 1.02 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      disabled={isDisabled}
      aria-pressed={isActive}
      onClick={onSelect}
      className="w-full text-left disabled:cursor-not-allowed"
    >
      <Card
        className={`
          p-4 transition-all border-2
          ${isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
          ${isActive
            ? 'border-purple-400 bg-purple-50 shadow-md'
            : 'border-gray-200 bg-white hover:border-purple-200 hover:shadow-sm'
          }
        `}
      >
        <div className="flex items-center gap-3">
          <div className="text-4xl flex-shrink-0 leading-none">{meta.flag}</div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-bold text-gray-900 text-base">{meta.name}</span>
              {selectionMode === 'target' && isDisabled && (
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
                  {tUI('yourLanguage', uiLang)}
                </span>
              )}
              {isActive && !isDisabled && (
                <Check className="w-4 h-4 text-purple-600 flex-shrink-0" />
              )}
            </div>
            <p className="text-sm text-gray-500 font-medium">{meta.nativeName}</p>

            {/* Progress info (non-English languages) */}
            {showLearningProgress && isStarted && cefrProgress && (
              <div className="flex items-center gap-2 mt-1.5">
                <CEFRBadge level={currentLevel} />
                <span className="text-xs text-gray-500">
                  {wordsLearned} / {levelMeta.wordsToMaster} {tUI('words', uiLang)}
                </span>
              </div>
            )}

            {showLearningProgress && isStarted && cefrProgress?.unlockedLevels.length > 0 && (
              <p className="mt-1.5 text-xs text-gray-500">
                {tUI('availableLearningLevels', uiLang)}: {cefrProgress.unlockedLevels.join(', ')}
              </p>
            )}

            {showLearningProgress && !isStarted && (
              <p className="text-xs text-purple-600 font-medium mt-1">
                {tUI('startFromA1', uiLang)}
              </p>
            )}

          </div>

          {showLearningProgress && !isStarted && (
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
          )}
        </div>
      </Card>
    </motion.button>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

function getTargetLanguageName(language: TargetLanguage, uiLang: string): string {
  if (uiLang === 'es') {
    return language === 'en' ? 'inglés' : language === 'es' ? 'español' : TARGET_LANGUAGES[language].name;
  }
  return TARGET_LANGUAGES[language].name;
}

export function LanguageSelector({
  ageBand: _ageBand,
  activeLanguage,
  selectedLanguage,
  selectionMode = 'target',
  disabledLanguage,
  languageProgress,
  onSelectLanguage,
  onClose,
  isOnboarding = false,
  uiLang = 'en',
}: LanguageSelectorProps) {
  const [selected, setSelected] = useState<TargetLanguage>(selectedLanguage ?? activeLanguage);

  const sortedLanguages: readonly TargetLanguage[] = PILOT_CONFIG.supportedLanguages;

  const handleConfirm = () => {
    onSelectLanguage(selected);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-5 text-white">
            <h2 className="text-xl font-bold mb-0.5">
              {selectionMode === 'support'
                ? tUI('pickSupportLanguage', uiLang)
                : isOnboarding ? tUI('pickLanguage', uiLang) : tUI('switchLanguage', uiLang)}
            </h2>
            <p className="text-sm text-purple-100">
              {selectionMode === 'support'
                ? tUI('pickSupportLanguageSubtitle', uiLang)
                : isOnboarding
                ? tUI('pickLanguageSubtitle', uiLang)
                : tUI('switchLanguageSubtitle', uiLang)
              }
            </p>
          </div>

          {/* Language list */}
          <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
            {sortedLanguages.map(lang => (
              <LanguageCard
                key={lang}
                language={lang}
                isActive={selected === lang}
                isDisabled={lang === disabledLanguage}
                isStarted={lang in languageProgress}
                cefrProgress={languageProgress[lang]}
                uiLang={uiLang}
                selectionMode={selectionMode}
                onSelect={() => {
                  setSelected(lang);
                }}
              />
            ))}
          </div>

          {/* Footer */}
          <div className="px-4 pb-5 pt-2 border-t border-gray-100 flex gap-3">
            {!isOnboarding && (
              <Button variant="outline" className="flex-1" onClick={onClose}>
                {tUI('cancelAction', uiLang)}
              </Button>
            )}
            <Button
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 font-bold text-lg py-6"
              onClick={handleConfirm}
              disabled={selected === disabledLanguage}
            >
              {isOnboarding
                ? `${tUI('startLearning', uiLang)} ${getTargetLanguageName(selected, uiLang)}! 🚀`
                : selectionMode === 'support' ? tUI('saveLanguageDefault', uiLang) : tUI('switchAction', uiLang)
              }
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Compact language badge (home screen header) ───────────────────────────────

interface LanguageBadgeProps {
  language: TargetLanguage;
  cefrLevel: CEFRLevel;
  onClick: () => void;
  /** Optional role label (e.g. "Learning") shown before the CEFR level. */
  label?: string;
}

export function LanguageBadge({ language, cefrLevel, onClick, label }: LanguageBadgeProps) {
  const meta = TARGET_LANGUAGES[language];
  const c = LEVEL_COLORS[cefrLevel];

  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 font-medium text-sm
        transition-all hover:scale-105 active:scale-95
        ${PILOT_CONFIG.showCefrBadges
          ? `${c.bg} ${c.text} ${c.border}`
          : 'border-gray-200 bg-white text-gray-800'}
      `}
    >
      <span className="text-base leading-none">{meta.flag}</span>
      {label && <span className="font-semibold">{label}</span>}
      {PILOT_CONFIG.showCefrBadges && <span>{cefrLevel}</span>}
    </button>
  );
}

