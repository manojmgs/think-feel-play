/**
 * AvatarOptions - presentational customization card (face, flair, style, name).
 */

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  type AvatarConfig,
  type AvatarOptionKey,
  ACCESSORIES,
  NAME_MAX_LENGTH,
  OUTFITS,
} from './avatarCreation.domain';

interface AvatarOptionsProps {
  config: AvatarConfig;
  avatars: readonly string[];
  isDark: boolean;
  onSelectEmoji: (emoji: string) => void;
  onChangeName: (value: string) => void;
  onCycle: (key: AvatarOptionKey, length: number, direction: 1 | -1) => void;
}

interface CyclePickerProps {
  label: string;
  icon: string;
  value: string;
  accent: 'purple' | 'green';
  isDark: boolean;
  onPrev: () => void;
  onNext: () => void;
}

const ACCENT_BORDER: Record<CyclePickerProps['accent'], { dark: string; light: string }> = {
  purple: {
    dark: 'border-purple-500/50 hover:border-purple-400 hover:bg-purple-500/20',
    light: 'border-purple-200 hover:border-purple-400 hover:bg-purple-50',
  },
  green: {
    dark: 'border-green-500/50 hover:border-green-400 hover:bg-green-500/20',
    light: 'border-green-200 hover:border-green-400 hover:bg-green-50',
  },
};

const ACCENT_CHEVRON: Record<CyclePickerProps['accent'], string> = {
  purple: 'text-purple-500',
  green: 'text-green-500',
};

const ACCENT_PREVIEW: Record<CyclePickerProps['accent'], { dark: string; light: string }> = {
  purple: {
    dark: 'bg-amber-500/20 border-amber-500/50',
    light: 'bg-gradient-to-br from-yellow-50 to-amber-100 border-amber-200',
  },
  green: {
    dark: 'bg-green-500/20 border-green-500/50',
    light: 'bg-gradient-to-br from-green-50 to-emerald-100 border-green-200',
  },
};

function CyclePicker({ label, icon, value, accent, isDark, onPrev, onNext }: CyclePickerProps) {
  const border = isDark ? ACCENT_BORDER[accent].dark : ACCENT_BORDER[accent].light;
  const preview = isDark ? ACCENT_PREVIEW[accent].dark : ACCENT_PREVIEW[accent].light;

  return (
    <div>
      <label className={`text-sm font-bold mb-2 block flex items-center gap-2 ${isDark ? 'text-white' : 'text-foreground'}`}>
        <span>{icon}</span> {label}
      </label>
      <div className="flex items-center justify-center gap-3">
        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
          <Button variant="outline" size="icon" onClick={onPrev} className={`rounded-full h-12 w-12 border-2 ${border}`}>
            <ChevronLeft className={`w-6 h-6 ${ACCENT_CHEVRON[accent]}`} />
          </Button>
        </motion.div>

        <motion.div
          key={value}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          className={`w-20 h-20 rounded-2xl flex items-center justify-center border-2 shadow-lg ${preview}`}
        >
          <motion.span
            className="text-4xl"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {value}
          </motion.span>
        </motion.div>

        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
          <Button variant="outline" size="icon" onClick={onNext} className={`rounded-full h-12 w-12 border-2 ${border}`}>
            <ChevronRight className={`w-6 h-6 ${ACCENT_CHEVRON[accent]}`} />
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

export function AvatarOptions({ config, avatars, isDark, onSelectEmoji, onChangeName, onCycle }: AvatarOptionsProps) {
  return (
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
              onClick={() => onSelectEmoji(emoji)}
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
                animate={config.emoji === emoji ? { y: [0, -3, 0], scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {emoji}
              </motion.span>
            </motion.button>
          ))}
        </div>
      </div>

      <CyclePicker
        label="Add Some Flair"
        icon="✨"
        value={ACCESSORIES[config.accessory]}
        accent="purple"
        isDark={isDark}
        onPrev={() => onCycle('accessory', ACCESSORIES.length, -1)}
        onNext={() => onCycle('accessory', ACCESSORIES.length, 1)}
      />

      <CyclePicker
        label="Pick Your Style"
        icon="👕"
        value={OUTFITS[config.outfit]}
        accent="green"
        isDark={isDark}
        onPrev={() => onCycle('outfit', OUTFITS.length, -1)}
        onNext={() => onCycle('outfit', OUTFITS.length, 1)}
      />

      {/* Name Input - Kid Friendly */}
      <div className={`rounded-xl p-4 border-2 ${isDark ? 'bg-amber-900/20 border-amber-500/50' : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200'}`}>
        <label className={`text-sm font-bold mb-2 block flex items-center gap-2 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
          <span className="text-lg">👋</span> What should we call you?
        </label>
        <Input
          type="text"
          value={config.name}
          onChange={(e) => onChangeName(e.target.value)}
          placeholder="Type your name here!"
          maxLength={NAME_MAX_LENGTH}
          className={`text-center text-xl font-bold h-14 border-2 rounded-xl ${isDark ? 'bg-gray-800 border-amber-500/50 text-white placeholder:text-gray-500 focus:border-amber-400' : 'border-amber-300 focus:border-amber-500'}`}
        />
        <p className={`text-xs text-center mt-2 font-medium ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
          {config.name.length > 0 ? (
            <span className="flex items-center justify-center gap-1">
              ✨ Nice to meet you, <strong>{config.name}</strong>! ✨
            </span>
          ) : (
            `${config.name.length}/${NAME_MAX_LENGTH} characters`
          )}
        </p>
      </div>
    </div>
  );
}
