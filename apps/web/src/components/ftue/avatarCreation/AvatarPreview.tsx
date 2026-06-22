/**
 * AvatarPreview - presentational live preview of the avatar being built.
 */

import { motion } from 'framer-motion';
import { type AvatarConfig, ACCESSORIES, OUTFITS } from './avatarCreation.domain';

interface AvatarPreviewProps {
  config: AvatarConfig;
}

export function AvatarPreview({ config }: AvatarPreviewProps) {
  return (
    <motion.div
      className="relative mx-auto mb-4"
      initial={{ scale: 0.8 }}
      animate={{ scale: 1 }}
    >
      {/* Floating sparkles around avatar */}
      <motion.span
        animate={{ y: [0, -10, 0], opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
        transition={{ duration: 2, repeat: Infinity, delay: 0 }}
        className="absolute -top-2 left-8 text-2xl pointer-events-none"
      >
        ✨
      </motion.span>
      <motion.span
        animate={{ y: [0, -8, 0], opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
        className="absolute top-4 -right-2 text-xl pointer-events-none"
      >
        ⭐
      </motion.span>
      <motion.span
        animate={{ y: [0, -6, 0], opacity: [0.3, 1, 0.3], rotate: [0, 180, 360] }}
        transition={{ duration: 3, repeat: Infinity, delay: 1 }}
        className="absolute bottom-8 -left-4 text-lg pointer-events-none"
      >
        💫
      </motion.span>

      {/* Main avatar container with glow effect */}
      <div className="relative">
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-gradient-to-br from-purple-400/30 via-pink-400/30 to-orange-400/30 rounded-3xl blur-xl"
        />

        <div className="relative w-44 h-44 mx-auto bg-gradient-to-br from-white via-purple-50 to-pink-50
                        rounded-3xl flex items-center justify-center shadow-2xl border-4 border-white overflow-hidden">
          {/* Outfit background layer */}
          <motion.div
            key={`outfit-${config.outfit}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute bottom-0 left-0 right-0 h-16 flex items-end justify-center"
          >
            <span className="text-5xl opacity-80">{OUTFITS[config.outfit]}</span>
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
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {config.emoji}
            </motion.span>
          </motion.div>

          {/* Accessory positioned on head */}
          <motion.div
            key={`accessory-${config.accessory}`}
            initial={{ scale: 0, y: -20, rotate: -30 }}
            animate={{ scale: 1, y: 0, rotate: [-5, 5, -5] }}
            transition={{
              scale: { type: 'spring', stiffness: 500 },
              rotate: { duration: 2, repeat: Infinity },
            }}
            className="absolute -top-1 left-1/2 -translate-x-1/2 z-20"
          >
            <span className="text-4xl drop-shadow-lg">{ACCESSORIES[config.accessory]}</span>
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
  );
}
