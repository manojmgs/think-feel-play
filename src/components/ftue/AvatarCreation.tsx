/**
 * AvatarCreation - Create Your Character!
 *
 * FTUE Screen 4: Gamified avatar customization
 *
 * Features:
 * - Live avatar preview
 * - Skin tone selection
 * - Hair style with swipe navigation
 * - Hair color picker
 * - Eye styles
 * - Age-appropriate outfits
 * - Unlockable accessories
 * - Name input (max 12 characters)
 * - Randomize button
 * - Confetti on completion
 *
 * Part of FTUE (First-Time User Experience)
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, ChevronRight, Shuffle, Sparkles } from 'lucide-react';
import Confetti from '@/components/game/Confetti';

interface AvatarCreationProps {
  ageGroup: string;
  onComplete: (avatar: AvatarConfig) => void;
  onBack?: () => void;
}

export interface AvatarConfig {
  name: string;
  skinTone: number;
  hairStyle: number;
  hairColor: number;
  eyeStyle: number;
  outfit: number;
  accessory: number;
  emoji: string;
}

// Avatar options
const skinTones = ['🏻', '🏼', '🏽', '🏾', '🏿', ''];
const hairStyles = ['💇', '💇‍♀️', '👨‍🦱', '👩‍🦱', '👨‍🦰', '👩‍🦰', '👱', '👱‍♀️'];
const hairColors = ['🟫', '⬛', '🟨', '🟧', '🔴', '🟣', '🔵', '⬜'];
const eyeStyles = ['👀', '😊', '😎', '🤓', '😍', '🥺'];
const outfits = ['👕', '👗', '🥋', '👔', '🎽', '🧥'];
const accessories = ['🎀', '🎩', '👑', '🧢', '🎭', '🌟', '✨', '💫'];

// Base avatars by age
const baseAvatars: Record<string, string[]> = {
  '3-5': ['🐰', '🐻', '🦊', '🐱', '🐶', '🐼'],
  '5-7': ['🧒', '👧', '👦', '🧒🏽', '👧🏾', '👦🏻'],
  '8-10': ['🧑', '👩', '👨', '🧑🏽', '👩🏾', '👨🏻'],
  '11-13': ['🧑', '👩', '👨', '🧑🏽', '👩🏾', '👨🏻'],
  '14-17': ['🧑‍💻', '👩‍🎨', '👨‍🔬', '🧑‍🎤', '👩‍💼', '👨‍🎓'],
};

export function AvatarCreation({ ageGroup, onComplete, onBack }: AvatarCreationProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const { theme } = useTheme();
  const isDark = theme === 'cyber';
  const [showConfetti, setShowConfetti] = useState(false);

  const avatars = baseAvatars[ageGroup] || baseAvatars['5-7'];

  const [config, setConfig] = useState<AvatarConfig>({
    name: '',
    skinTone: 0,
    hairStyle: 0,
    hairColor: 0,
    eyeStyle: 0,
    outfit: 0,
    accessory: 0,
    emoji: avatars[0],
  });

  const updateConfig = useCallback((key: keyof AvatarConfig, value: number | string) => {
    feedbackClick();
    setConfig(prev => ({ ...prev, [key]: value }));
  }, [feedbackClick]);

  const cycleOption = useCallback((key: keyof AvatarConfig, options: string[], direction: 1 | -1) => {
    feedbackClick();
    setConfig(prev => {
      const currentIndex = prev[key] as number;
      const newIndex = (currentIndex + direction + options.length) % options.length;
      return { ...prev, [key]: newIndex };
    });
  }, [feedbackClick]);

  const randomize = () => {
    feedbackClick();
    setConfig({
      name: config.name, // Keep the name
      skinTone: Math.floor(Math.random() * skinTones.length),
      hairStyle: Math.floor(Math.random() * hairStyles.length),
      hairColor: Math.floor(Math.random() * hairColors.length),
      eyeStyle: Math.floor(Math.random() * eyeStyles.length),
      outfit: Math.floor(Math.random() * outfits.length),
      accessory: Math.floor(Math.random() * accessories.length),
      emoji: avatars[Math.floor(Math.random() * avatars.length)],
    });
  };

  const handleComplete = () => {
    if (!config.name.trim()) {
      // Focus name input if empty
      return;
    }

    feedbackSuccess();
    setShowConfetti(true);

    setTimeout(() => {
      onComplete(config);
    }, 1500);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-4 safe-area-inset relative">
      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && <Confetti />}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col flex-1 min-h-0"
      >
        {/* Header - More playful */}
        <div className="text-center mb-4">
          <motion.div
            className="text-5xl inline-block mb-2"
            animate={{
              rotate: [0, 10, -10, 10, 0],
              scale: [1, 1.1, 1, 1.1, 1]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🎨
          </motion.div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent">
            Design Your Hero!
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Make it look just like you! ✨
          </p>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 min-h-0 overflow-y-auto pb-4">

          {/* Avatar Preview - Enhanced with layered elements */}
          <motion.div
            className="relative mx-auto mb-4"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
          >
            {/* Floating sparkles around avatar */}
            <motion.span
              animate={{
                y: [0, -10, 0],
                opacity: [0.3, 1, 0.3],
                scale: [0.8, 1.2, 0.8]
              }}
              transition={{ duration: 2, repeat: Infinity, delay: 0 }}
              className="absolute -top-2 left-8 text-2xl pointer-events-none"
            >
              ✨
            </motion.span>
            <motion.span
              animate={{
                y: [0, -8, 0],
                opacity: [0.3, 1, 0.3],
                scale: [0.8, 1.1, 0.8]
              }}
              transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
              className="absolute top-4 -right-2 text-xl pointer-events-none"
            >
              ⭐
            </motion.span>
            <motion.span
              animate={{
                y: [0, -6, 0],
                opacity: [0.3, 1, 0.3],
                rotate: [0, 180, 360]
              }}
              transition={{ duration: 3, repeat: Infinity, delay: 1 }}
              className="absolute bottom-8 -left-4 text-lg pointer-events-none"
            >
              💫
            </motion.span>

            {/* Main avatar container with glow effect */}
            <div className="relative">
              {/* Glow background */}
              <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                  opacity: [0.5, 0.8, 0.5]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-br from-purple-400/30 via-pink-400/30 to-orange-400/30 rounded-3xl blur-xl"
              />

              {/* Avatar frame */}
              <div className="relative w-44 h-44 mx-auto bg-gradient-to-br from-white via-purple-50 to-pink-50
                              rounded-3xl flex items-center justify-center shadow-2xl border-4 border-white overflow-hidden">

                {/* Outfit background layer */}
                <motion.div
                  key={`outfit-${config.outfit}`}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute bottom-0 left-0 right-0 h-16 flex items-end justify-center"
                >
                  <span className="text-5xl opacity-80">{outfits[config.outfit]}</span>
                </motion.div>

                {/* Main face emoji */}
                <motion.div
                  key={config.emoji}
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="relative z-10"
                >
                  <motion.span
                    className="text-8xl block"
                    animate={{
                      y: [0, -3, 0],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {config.emoji}
                  </motion.span>
                </motion.div>

                {/* Accessory positioned on head */}
                <motion.div
                  key={`accessory-${config.accessory}`}
                  initial={{ scale: 0, y: -20, rotate: -30 }}
                  animate={{
                    scale: 1,
                    y: 0,
                    rotate: [-5, 5, -5],
                  }}
                  transition={{
                    scale: { type: 'spring', stiffness: 500 },
                    rotate: { duration: 2, repeat: Infinity }
                  }}
                  className="absolute -top-1 left-1/2 -translate-x-1/2 z-20"
                >
                  <span className="text-4xl drop-shadow-lg">{accessories[config.accessory]}</span>
                </motion.div>
              </div>
            </div>

            {/* Name badge under avatar */}
            {config.name.trim() && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 text-center"
              >
                <span className="inline-block px-4 py-1.5 bg-gradient-to-r from-amber-400 to-orange-400
                                text-white font-bold rounded-full text-sm shadow-lg">
                  {config.name}
                </span>
              </motion.div>
            )}
          </motion.div>

          {/* Customization Options */}
          <div className={`rounded-2xl p-4 mb-4 space-y-4 ${isDark ? 'bg-gray-900/80 backdrop-blur border border-gray-700' : 'bg-card shadow-xl border border-border'}`}>
             {/* Avatar Base Selection */}
             <div>
              <label className={`text-sm font-bold mb-2 block flex items-center gap-2 ${isDark ? 'text-white' : 'text-foreground'}`}>
                <span>🎭</span> Pick Your Face
              </label>
              <div className="flex justify-center gap-2 flex-wrap">
                {avatars.map((emoji, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.15, rotate: [0, -5, 5, 0] }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => updateConfig('emoji', emoji)}
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-all duration-200
                      ${config.emoji === emoji 
                        ? isDark 
                          ? 'bg-purple-500/30 border-3 border-purple-400 shadow-lg ring-2 ring-purple-500/50' 
                          : 'bg-gradient-to-br from-purple-100 to-pink-100 border-3 border-purple-400 shadow-lg ring-2 ring-purple-200'
                        : isDark
                          ? 'bg-gray-800 border-2 border-gray-600 hover:border-purple-400 hover:bg-gray-700'
                          : 'bg-gray-50 border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50'}`}
                  >
                    <motion.span
                      animate={config.emoji === emoji ? {
                        y: [0, -3, 0],
                        scale: [1, 1.1, 1]
                      } : {}}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      {emoji}
                    </motion.span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Accessory Selection with arrows */}
            <div>
              <label className={`text-sm font-bold mb-2 block flex items-center gap-2 ${isDark ? 'text-white' : 'text-foreground'}`}>
                <span>✨</span> Add Some Flair
              </label>
              <div className="flex items-center justify-center gap-3">
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => cycleOption('accessory', accessories, -1)}
                    className={`rounded-full h-12 w-12 border-2 ${isDark ? 'border-purple-500/50 hover:border-purple-400 hover:bg-purple-500/20' : 'border-purple-200 hover:border-purple-400 hover:bg-purple-50'}`}
                  >
                    <ChevronLeft className="w-6 h-6 text-purple-500" />
                  </Button>
                </motion.div>

                <motion.div
                  key={config.accessory}
                  initial={{ scale: 0.5, rotate: -180, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className={`w-20 h-20 rounded-2xl flex items-center justify-center border-2 shadow-lg ${isDark ? 'bg-amber-500/20 border-amber-500/50' : 'bg-gradient-to-br from-yellow-50 to-amber-100 border-amber-200'}`}
                >
                  <motion.span
                    className="text-4xl"
                    animate={{
                      rotate: [0, 10, -10, 0],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {accessories[config.accessory]}
                  </motion.span>
                </motion.div>

                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => cycleOption('accessory', accessories, 1)}
                    className={`rounded-full h-12 w-12 border-2 ${isDark ? 'border-purple-500/50 hover:border-purple-400 hover:bg-purple-500/20' : 'border-purple-200 hover:border-purple-400 hover:bg-purple-50'}`}
                  >
                    <ChevronRight className="w-6 h-6 text-purple-500" />
                  </Button>
                </motion.div>
              </div>
            </div>

            {/* Outfit Selection with arrows */}
            <div>
              <label className={`text-sm font-bold mb-2 block flex items-center gap-2 ${isDark ? 'text-white' : 'text-foreground'}`}>
                <span>👕</span> Pick Your Style
              </label>
              <div className="flex items-center justify-center gap-3">
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => cycleOption('outfit', outfits, -1)}
                    className={`rounded-full h-12 w-12 border-2 ${isDark ? 'border-green-500/50 hover:border-green-400 hover:bg-green-500/20' : 'border-green-200 hover:border-green-400 hover:bg-green-50'}`}
                  >
                    <ChevronLeft className="w-6 h-6 text-green-500" />
                  </Button>
                </motion.div>

                <motion.div
                  key={config.outfit}
                  initial={{ scale: 0.5, y: 20, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className={`w-20 h-20 rounded-2xl flex items-center justify-center border-2 shadow-lg ${isDark ? 'bg-green-500/20 border-green-500/50' : 'bg-gradient-to-br from-green-50 to-emerald-100 border-green-200'}`}
                >
                  <motion.span
                    className="text-4xl"
                    animate={{
                      y: [0, -5, 0],
                      scale: [1, 1.05, 1]
                    }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    {outfits[config.outfit]}
                  </motion.span>
                </motion.div>

                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => cycleOption('outfit', outfits, 1)}
                    className={`rounded-full h-12 w-12 border-2 ${isDark ? 'border-green-500/50 hover:border-green-400 hover:bg-green-500/20' : 'border-green-200 hover:border-green-400 hover:bg-green-50'}`}
                  >
                    <ChevronRight className="w-6 h-6 text-green-500" />
                  </Button>
                </motion.div>
              </div>
            </div>

            {/* Name Input - Kid Friendly */}
            <div className={`rounded-xl p-4 border-2 ${isDark ? 'bg-amber-900/20 border-amber-500/50' : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200'}`}>
              <label className={`text-sm font-bold mb-2 block flex items-center gap-2 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                <span className="text-lg">👋</span> What should we call you?
              </label>
              <Input
                type="text"
                value={config.name}
                onChange={(e) => updateConfig('name', e.target.value.slice(0, 12))}
                placeholder="Type your name here!"
                maxLength={12}
                className={`text-center text-xl font-bold h-14 border-2 rounded-xl ${isDark ? 'bg-gray-800 border-amber-500/50 text-white placeholder:text-gray-500 focus:border-amber-400' : 'border-amber-300 focus:border-amber-500'}`}
              />
              <p className={`text-xs text-center mt-2 font-medium ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                {config.name.length > 0 ? (
                  <span className="flex items-center justify-center gap-1">
                    ✨ Nice to meet you, <strong>{config.name}</strong>! ✨
                  </span>
                ) : (
                  `${config.name.length}/12 characters`
                )}
              </p>
            </div>
          </div>

        </div>

         {/* Action Buttons */}
         <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={randomize}
            className="flex-1 h-14 rounded-xl border-2 border-purple-300 hover:bg-purple-50 hover:border-purple-400 text-purple-600 font-bold"
          >
            <Shuffle className="w-5 h-5 mr-2" />
            Surprise Me! 🎲
          </Button>

          <Button
            onClick={handleComplete}
            disabled={!config.name.trim()}
            className={`flex-1 h-14 rounded-xl font-bold text-lg shadow-lg transition-all ${
              config.name.trim() 
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600' 
                : 'opacity-50'
            }`}
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Let's Go! 🚀
          </Button>
        </div>

        {/* Hint if name not entered */}
        {!config.name.trim() && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`text-center text-sm mt-3 font-medium ${isDark ? 'text-amber-400' : 'text-amber-600'}`}
          >
            ☝️ Don't forget to tell us your name!
          </motion.p>
        )}

        {/* Back button */}
        {onBack && (
          <button
            onClick={onBack}
            className={`block mx-auto mt-4 text-sm ${isDark ? 'text-gray-400 hover:text-gray-200' : 'text-muted-foreground hover:text-foreground'}`}
          >
            ← Back
          </button>
        )}
      </motion.div>
    </div>
  );
}

export default AvatarCreation;
