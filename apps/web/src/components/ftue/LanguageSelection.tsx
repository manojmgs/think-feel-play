/**
 * LanguageSelection - Choose Your Language
 *
 * FTUE Screen 2: Visual language picker with flags
 *
 * Features:
 * - Large flag buttons with country names
 * - Tap flag = plays native greeting in that language
 * - Selected flag: glows + bounces + confetti burst
 * - All text instantly updates to chosen language
 * - Continue button pulses gently
 * - Ages 8-17 variant: smaller, more compact grid
 *
 * Part of FTUE (First-Time User Experience)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SupportedLanguage } from '@/contexts/i18n';
import { LANGUAGE_REGISTRY } from '@/i18n/languageRegistry';
import { useTheme } from '@/contexts/ThemeContext';
import { isYoungerAgeBand } from '@/config/ageBands';
import { Button } from '@/components/ui/button';
import Confetti from '@/components/game/Confetti';
import { Check } from 'lucide-react';

interface LanguageSelectionProps {
  onComplete: (language: string) => void;
  onBack?: () => void;
}

interface LanguageOption {
  code: SupportedLanguage;
  flag: string;
  name: string;
  nativeName: string;
  greeting: string;
}

const LANGUAGE_ORDER: SupportedLanguage[] = ['en', 'es', 'fr', 'hi', 'de', 'ar'];

const LANGUAGE_GREETINGS: Record<SupportedLanguage, string> = {
  en: 'Hello!',
  es: '¡Hola!',
  fr: 'Bonjour !',
  hi: 'नमस्ते!',
  de: 'Hallo!',
  ar: 'مرحبا!',
};

// Only use supported languages from the central registry.
const languages: LanguageOption[] = LANGUAGE_ORDER.map((code) => ({
  code,
  flag: LANGUAGE_REGISTRY[code].flag,
  name: LANGUAGE_REGISTRY[code].name,
  nativeName: LANGUAGE_REGISTRY[code].nativeName,
  greeting: LANGUAGE_GREETINGS[code],
}));

const greetings: Record<SupportedLanguage, string> = {
  en: 'Choose Your Language',
  es: 'Elige tu idioma',
  fr: 'Choisis ta langue',
  hi: 'अपनी भाषा चुनें',
  de: 'Wähle deine Sprache',
  ar: 'اختر لغتك',
};

const continueText: Record<SupportedLanguage, string> = {
  en: 'Continue',
  es: 'Continuar',
  fr: 'Continuer',
  hi: 'जारी रखें',
  de: 'Weiter',
  ar: 'استمر',
};

// ============================================================================
// LANGUAGE BUTTON COMPONENT - Reusable, Mobile-First
// ============================================================================
interface LanguageButtonProps {
  lang: LanguageOption;
  isSelected: boolean;
  isYoungerChild: boolean;
  index: number;
  onSelect: (code: SupportedLanguage) => void;
}

function LanguageButton({ lang, isSelected, isYoungerChild, index, onSelect }: LanguageButtonProps) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(lang.code)}
      className={`relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 active:scale-95 ${
        isSelected
          ? 'border-green-400 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg ring-2 ring-green-200'
          : 'border-gray-200 bg-white/80 hover:border-amber-300 hover:bg-amber-50/50'
      }`}
    >
      {/* Selected checkmark badge */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md"
          >
            <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" strokeWidth={3} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Country Code Badge (small, top-left) */}
      <span className={`absolute top-1 left-1.5 text-[9px] sm:text-[10px] font-bold px-1 py-0.5 rounded ${
        isSelected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
      }`}>
        {lang.code.toUpperCase()}
      </span>

      {/* Flag - Large and prominent */}
      <motion.span
        className={`${isYoungerChild ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'} mb-1 drop-shadow-sm`}
        animate={isSelected ? {
          scale: [1, 1.15, 1],
          rotate: [0, 5, -5, 0],
        } : {}}
        transition={{ duration: 0.5 }}
      >
        {lang.flag}
      </motion.span>

      {/* Native language name */}
      <span className={`font-bold text-center leading-tight ${
        isYoungerChild ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'
      } ${isSelected ? 'text-green-700' : 'text-gray-700'}`}>
        {lang.nativeName}
      </span>

      {/* English name subtitle (for non-English, older kids) */}
      {!isYoungerChild && lang.code !== 'en' && (
        <span className="text-[9px] sm:text-[10px] text-gray-400 mt-0.5">
          {lang.name}
        </span>
      )}
    </motion.button>
  );
}

export function LanguageSelection({ onComplete, onBack }: LanguageSelectionProps) {
  const { language, setLanguage } = useLanguage();
  const { ageGroup } = useTheme();
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(language);
  const [showConfetti, setShowConfetti] = useState(false);

  const isYoungerChild = isYoungerAgeBand(ageGroup);

  const handleSelectLanguage = (langCode: SupportedLanguage) => {
    feedbackClick();
    setSelectedLang(langCode);
    setLanguage(langCode);

    // Show confetti briefly
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1500);

    // Speak the greeting (if TTS available)
    const lang = languages.find(l => l.code === langCode);
    if (lang && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(lang.greeting);
      utterance.lang = langCode;
      speechSynthesis.speak(utterance);
    }
  };

  const handleContinue = () => {
    feedbackSuccess();
    onComplete(selectedLang);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-4 sm:p-6 safe-area-inset relative overflow-hidden">
      <div className="w-full max-w-lg flex flex-col flex-1 min-h-0">
        {/* Confetti */}
        <AnimatePresence>
          {showConfetti && <Confetti />}
        </AnimatePresence>

        {/* Mascot */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <motion.span
            className="text-6xl sm:text-7xl block"
            animate={{ rotate: [0, 10, -10, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
          >
            🦁
          </motion.span>
        </motion.div>

        {/* Header with multilingual greeting */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl sm:text-3xl font-black mb-2 welcome-title">
            🌍 Welcome! • ¡Bienvenido! • स्वागत है! • أهلاً!
          </h1>
          <p className="text-lg language-subtitle">
            {greetings[selectedLang] || greetings.en}
          </p>
        </motion.div>

        {/* Language Grid - scrollable on small screens */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full px-2 flex-1 min-h-0 overflow-y-auto pb-4"
        >
          {/* Primary row - 3 main languages */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-2 sm:mb-3">
            {languages.slice(0, 3).map((lang, index) => (
              <LanguageButton
                key={lang.code}
                lang={lang}
                isSelected={selectedLang === lang.code}
                isYoungerChild={isYoungerChild}
                index={index}
                onSelect={handleSelectLanguage}
              />
            ))}
          </div>
          {/* Secondary row - additional languages (centered) */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3 max-w-[66%] mx-auto">
            {languages.slice(3).map((lang, index) => (
              <LanguageButton
                key={lang.code}
                lang={lang}
                isSelected={selectedLang === lang.code}
                isYoungerChild={isYoungerChild}
                index={index + 3}
                onSelect={handleSelectLanguage}
              />
            ))}
          </div>
        </motion.div>

        {/* Continue Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-md mt-4 sm:mt-6 px-2"
        >
          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full h-12 sm:h-14 text-base sm:text-lg font-bold rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg"
          >
            {continueText[selectedLang] || continueText.en} →
          </Button>
        </motion.div>

      </div>

      {/* Back button if available */}
      {onBack && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          onClick={onBack}
          className="mt-4 text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back
        </motion.button>
      )}
    </div>
  );
}

export default LanguageSelection;
