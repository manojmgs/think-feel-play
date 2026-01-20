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
import { useLanguage, type SupportedLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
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

// Only use supported languages from i18n config
const languages: LanguageOption[] = [
  { code: 'en', flag: '🇺🇸', name: 'English', nativeName: 'English', greeting: 'Hello!' },
  { code: 'es', flag: '🇪🇸', name: 'Spanish', nativeName: 'Español', greeting: '¡Hola!' },
  { code: 'hi', flag: '🇮🇳', name: 'Hindi', nativeName: 'हिंदी', greeting: 'नमस्ते!' },
  { code: 'de', flag: '🇩🇪', name: 'German', nativeName: 'Deutsch', greeting: 'Hallo!' },
  { code: 'ar', flag: '🇦🇪', name: 'Arabic', nativeName: 'العربية', greeting: 'مرحبا!' },
];

const greetings: Record<SupportedLanguage, string> = {
  en: 'Choose Your Language',
  es: 'Elige tu idioma',
  hi: 'अपनी भाषा चुनें',
  de: 'Wähle deine Sprache',
  ar: 'اختر لغتك',
};

const continueText: Record<SupportedLanguage, string> = {
  en: 'Continue',
  es: 'Continuar',
  hi: 'जारी रखें',
  de: 'Weiter',
  ar: 'استمر',
};

export function LanguageSelection({ onComplete, onBack }: LanguageSelectionProps) {
  const { language, setLanguage } = useLanguage();
  const { ageGroup } = useTheme();
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(language);
  const [showConfetti, setShowConfetti] = useState(false);

  const isYoungerChild = ageGroup === '3-5' || ageGroup === '6-9';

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
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 safe-area-inset relative overflow-hidden">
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

      {/* Language Grid */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className={`grid gap-3 w-full max-w-md mb-8 ${
          isYoungerChild 
            ? 'grid-cols-2 sm:grid-cols-3' 
            : 'grid-cols-3 sm:grid-cols-4'
        }`}
      >
        {languages.map((lang, index) => {
          const isSelected = selectedLang === lang.code;

          return (
            <motion.button
              key={lang.code}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSelectLanguage(lang.code)}
              className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-3 transition-all duration-300 ${
                isSelected
                  ? 'border-primary bg-primary/10 shadow-kid-glow'
                  : 'border-border bg-card hover:border-primary/50'
              } ${isYoungerChild ? 'min-h-[100px]' : 'min-h-[80px]'}`}
            >
              {/* Selected checkmark */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center"
                  >
                    <Check className="w-4 h-4 text-white" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Flag */}
              <motion.span
                className={`${isYoungerChild ? 'text-4xl' : 'text-3xl'} mb-1`}
                animate={isSelected ? {
                  scale: [1, 1.2, 1],
                  rotate: [0, 5, -5, 0],
                } : {}}
                transition={{ duration: 0.5 }}
              >
                {lang.flag}
              </motion.span>

              {/* Language name */}
              <span className={`font-bold ${isYoungerChild ? 'text-sm' : 'text-xs'} text-foreground`}>
                {lang.nativeName}
              </span>

              {/* English name for older kids */}
              {!isYoungerChild && lang.code !== 'en' && (
                <span className="text-[10px] text-muted-foreground">
                  {lang.name}
                </span>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="w-full max-w-md"
      >
        <Button
          onClick={handleContinue}
          size="lg"
          className="w-full h-14 text-lg font-bold rounded-2xl animate-pulse-subtle"
        >
          {continueText[selectedLang] || continueText.en} →
        </Button>
      </motion.div>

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
