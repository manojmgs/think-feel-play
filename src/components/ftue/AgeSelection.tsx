/**
 * AgeSelection - How old are you?
 *
 * FTUE Screen: Age slider with avatar preview
 *
 * Note: Parent verification (email) already happened earlier in the FTUE flow,
 * so no additional math check is needed here.
 *
 * Features:
 * - Interactive age slider (3-17)
 * - Character avatar changes based on age
 * - Age-appropriate avatar styles
 *
 * Part of FTUE (First-Time User Experience)
 */

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useTheme, type AgeGroup } from '@/contexts/ThemeContext';
import { getAgeBandFromAge } from '@/config/ageBands';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Shield } from 'lucide-react';

interface AgeSelectionProps {
  onComplete: (age: number, ageGroup: AgeGroup) => void;
  onBack?: () => void;
  onSkip?: () => void;
  role?: 'parent' | 'user';
}

interface AvatarConfig {
  emoji: string;
  label: string;
  description: string;
}

const avatarsByAge: Record<string, AvatarConfig> = {
  '3-5': { emoji: '🐰', label: 'Little Explorer', description: 'Cartoon bunny' },
  '6-7': { emoji: '🧒', label: 'Adventure Kid', description: 'Young explorer' },
  '8-10': { emoji: '🎒', label: 'Smart Explorer', description: 'Curious learner' },
  '11-13': { emoji: '🤖', label: 'Tech Genius', description: 'Future inventor' },
  '14-17': { emoji: '🧠', label: 'Strategic Mind', description: 'Big thinker' },
};

function getAvatarKey(age: number): string {
  if (age <= 5) return '3-5';
  if (age <= 7) return '6-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

// Using getAgeBandFromAge from @/config/ageBands - single source of truth

export function AgeSelection({ onComplete, onBack, onSkip, role }: AgeSelectionProps) {
  const { setAgeGroup } = useTheme();
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();

  const [age, setAge] = useState(6);

  const avatarKey = getAvatarKey(age);
  const avatar = avatarsByAge[avatarKey];

  const handleAgeChange = useCallback((value: number[]) => {
    feedbackClick();
    const newAge = value[0];
    setAge(newAge);
    // Update theme dynamically as user moves slider
    const newAgeGroup = getAgeBandFromAge(newAge);
    setAgeGroup(newAgeGroup);
  }, [feedbackClick, setAgeGroup]);

  const handleContinue = () => {
    feedbackClick();
    feedbackSuccess();
    const ageGroup = getAgeBandFromAge(age);
    setAgeGroup(ageGroup);
    onComplete(age, ageGroup);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-6 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md text-center flex flex-col flex-1 min-h-0"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <span className="text-5xl mb-4 block">🎂</span>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-3xl font-black text-foreground"
          >
            {/* If parent role, ask about child */}
            {role === 'parent' ? '🎉 Add your first child!' : 'How old are you?'}
          </motion.h1>

          {role === 'parent' && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-muted-foreground text-sm mt-2"
            >
              Select your child's age to personalize their experience
            </motion.p>
          )}
        </motion.div>

        {/* Scrollable content */}
        <div className="flex-1 min-h-0 overflow-y-auto pb-4">
          {/* Avatar Preview */}
          <motion.div
            key={avatarKey}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="mb-8"
          >
            <div className="w-32 h-32 mx-auto bg-gradient-to-br from-primary/20 to-secondary/20
                            rounded-full flex items-center justify-center shadow-kid mb-4">
              <motion.span
                className="text-7xl"
                animate={{
                  y: [0, -10, 0],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {avatar.emoji}
              </motion.span>
            </div>
            <h2 className="text-xl font-bold text-foreground">{avatar.label}</h2>
            <p className="text-sm text-muted-foreground">{avatar.description}</p>
          </motion.div>

          {/* Age Display */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <div className="text-6xl font-black text-primary mb-2">
              {age}
            </div>
            <p className="text-lg text-muted-foreground">years old</p>
          </motion.div>

          {/* Age Slider */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8 px-4"
          >
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>3</span>
              <span>17</span>
            </div>
            <Slider
              value={[age]}
              onValueChange={handleAgeChange}
              min={3}
              max={17}
              step={1}
              className="w-full"
            />
          </motion.div>
        </div>

        {/* Continue Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full h-14 text-lg font-bold rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg"
          >
            Continue →
          </Button>
        </motion.div>

        {/* Verified Note - Parent already verified via email */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 text-xs text-green-600 flex items-center justify-center gap-2"
        >
          <Shield className="w-3 h-3" />
          Parent verified ✓
        </motion.p>

        {/* Back button */}
        {onBack && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            onClick={onBack}
            className="mt-4 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back
          </motion.button>
        )}

        {onSkip && role === 'parent' && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            onClick={onSkip}
            className="mt-4 px-6 py-2 text-sm font-medium text-muted-foreground hover:text-foreground border border-muted-foreground/30 rounded-full hover:bg-muted/50 transition-all"
          >
            Skip for now →
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}

export default AgeSelection;
