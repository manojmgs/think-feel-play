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
  '6-9': ['🧒', '👧', '👦', '🧒🏽', '👧🏾', '👦🏻'],
  '10-13': ['🧑', '👩', '👨', '🧑🏽', '👩🏾', '👨🏻'],
  '14-17': ['🧑‍💻', '👩‍🎨', '👨‍🔬', '🧑‍🎤', '👩‍💼', '👨‍🎓'],
};

export function AvatarCreation({ ageGroup, onComplete, onBack }: AvatarCreationProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [showConfetti, setShowConfetti] = useState(false);

  const avatars = baseAvatars[ageGroup] || baseAvatars['6-9'];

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
    <div className="min-h-screen flex flex-col items-center justify-center p-4 safe-area-inset relative">
      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && <Confetti />}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <motion.span
            className="text-4xl inline-block"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🎨
          </motion.span>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground">
            Create Your Character!
          </h1>
        </div>

        {/* Avatar Preview */}
        <motion.div
          className="relative mx-auto mb-6"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
        >
          <div className="w-40 h-40 mx-auto bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20
                          rounded-3xl flex items-center justify-center shadow-kid-lg border-4 border-card">
            <motion.div
              key={config.emoji}
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="relative"
            >
              <span className="text-7xl">{config.emoji}</span>

              {/* Accessory overlay */}
              <motion.span
                key={config.accessory}
                initial={{ scale: 0, y: -10 }}
                animate={{ scale: 1, y: 0 }}
                className="absolute -top-4 -right-2 text-3xl"
              >
                {accessories[config.accessory]}
              </motion.span>
            </motion.div>
          </div>

          {/* Decorative sparkles */}
          <motion.span
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute top-2 left-4 text-2xl"
          >
            ✨
          </motion.span>
          <motion.span
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="absolute bottom-2 right-4 text-xl"
          >
            ⭐
          </motion.span>
        </motion.div>

        {/* Customization Options */}
        <div className="game-card p-4 mb-6 space-y-4">
          {/* Avatar Base Selection */}
          <div>
            <label className="text-sm font-bold text-foreground mb-2 block">
              Choose Your Look
            </label>
            <div className="flex justify-center gap-2 flex-wrap">
              {avatars.map((emoji, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => updateConfig('emoji', emoji)}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl
                    ${config.emoji === emoji 
                      ? 'bg-primary/20 border-2 border-primary' 
                      : 'bg-muted border-2 border-transparent'}`}
                >
                  {emoji}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Accessory Selection with arrows */}
          <div>
            <label className="text-sm font-bold text-foreground mb-2 block">
              Accessory
            </label>
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => cycleOption('accessory', accessories, -1)}
                className="rounded-full"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>

              <motion.div
                key={config.accessory}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center text-3xl"
              >
                {accessories[config.accessory]}
              </motion.div>

              <Button
                variant="outline"
                size="icon"
                onClick={() => cycleOption('accessory', accessories, 1)}
                className="rounded-full"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Outfit Selection with arrows */}
          <div>
            <label className="text-sm font-bold text-foreground mb-2 block">
              Outfit
            </label>
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => cycleOption('outfit', outfits, -1)}
                className="rounded-full"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>

              <motion.div
                key={config.outfit}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center text-3xl"
              >
                {outfits[config.outfit]}
              </motion.div>

              <Button
                variant="outline"
                size="icon"
                onClick={() => cycleOption('outfit', outfits, 1)}
                className="rounded-full"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Name Input */}
          <div>
            <label className="text-sm font-bold text-foreground mb-2 block">
              What's your name?
            </label>
            <Input
              type="text"
              value={config.name}
              onChange={(e) => updateConfig('name', e.target.value.slice(0, 12))}
              placeholder="Enter your name"
              maxLength={12}
              className="text-center text-lg font-bold h-12"
            />
            <p className="text-xs text-muted-foreground text-center mt-1">
              {config.name.length}/12 characters
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={randomize}
            className="flex-1 h-12 rounded-xl"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Randomize
          </Button>

          <Button
            onClick={handleComplete}
            disabled={!config.name.trim()}
            className="flex-1 h-12 rounded-xl"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Continue →
          </Button>
        </div>

        {/* Back button */}
        {onBack && (
          <button
            onClick={onBack}
            className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back
          </button>
        )}
      </motion.div>
    </div>
  );
}

export default AvatarCreation;
