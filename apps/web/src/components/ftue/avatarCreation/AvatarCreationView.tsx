/**
 * AvatarCreationView - presentational shell for the avatar customization step.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Shuffle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Confetti from '@/components/game/Confetti';
import { type AvatarConfig, type AvatarOptionKey } from './avatarCreation.domain';
import { AvatarPreview } from './AvatarPreview';
import { AvatarOptions } from './AvatarOptions';

interface AvatarCreationViewProps {
  config: AvatarConfig;
  avatars: readonly string[];
  isDark: boolean;
  showConfetti: boolean;
  canComplete: boolean;
  onSelectEmoji: (emoji: string) => void;
  onChangeName: (value: string) => void;
  onCycle: (key: AvatarOptionKey, length: number, direction: 1 | -1) => void;
  onRandomize: () => void;
  onComplete: () => void;
  onBack?: () => void;
}

export function AvatarCreationView({
  config,
  avatars,
  isDark,
  showConfetti,
  canComplete,
  onSelectEmoji,
  onChangeName,
  onCycle,
  onRandomize,
  onComplete,
  onBack,
}: AvatarCreationViewProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-4 safe-area-inset relative">
      <AnimatePresence>{showConfetti && <Confetti />}</AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col flex-1 min-h-0"
      >
        {/* Header */}
        <div className="text-center mb-4">
          <motion.div
            className="text-5xl inline-block mb-2"
            animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.1, 1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🎨
          </motion.div>
          <h1 className="text-2xl sm:text-3xl font-black text-foreground bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent">
            Design Your Hero!
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Make it look just like you! ✨</p>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 min-h-0 overflow-y-auto pb-4">
          <AvatarPreview config={config} />
          <AvatarOptions
            config={config}
            avatars={avatars}
            isDark={isDark}
            onSelectEmoji={onSelectEmoji}
            onChangeName={onChangeName}
            onCycle={onCycle}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onRandomize}
            className="flex-1 h-14 rounded-xl border-2 border-purple-300 hover:bg-purple-50 hover:border-purple-400 text-purple-600 font-bold"
          >
            <Shuffle className="w-5 h-5 mr-2" />
            Surprise Me! 🎲
          </Button>

          <Button
            onClick={onComplete}
            disabled={!canComplete}
            className={`flex-1 h-14 rounded-xl font-bold text-lg shadow-lg transition-all ${
              canComplete
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                : 'opacity-50'
            }`}
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Let's Go! 🚀
          </Button>
        </div>

        {/* Hint if name not entered */}
        {!canComplete && (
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
