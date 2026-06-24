// @languagebee-mode
/**
 * LanguageBee — Session-end Mistake Garden (Phase 3 UI).
 *
 * The calm "let's revisit with Bee" moment shown after a session when the child
 * has plants to tend. It NEVER frames anything as wrong/incorrect or shows an
 * error list (AC3.2) — each plant is simply a seed that needs a little care.
 * Tapping a plant launches a short, different-format repair (the engine routes
 * it); blooming is celebrated, not scored.
 *
 * Pure presentation: parent owns the open mistakes, the routing, and the launch.
 */
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { tUI } from './i18n/i18n';
import type { MistakeEvent } from './types/mistakes';

/** A plant to display: the open mistake plus its child-friendly word label. */
export interface GardenPlant {
  readonly event: MistakeEvent;
  readonly word: string;
}

/**
 * A plant's growth stage is data-driven, not decorative: a child who has already
 * landed a partial repair sees a sprout ("growing nicely"), while a fresh miss is
 * still a seed ("needs a little care"). This makes effort visible (Commandment 8)
 * without any score or reward token.
 */
function plantStage(event: MistakeEvent): { emoji: string; hintKey: 'gardenPlantGrowing' | 'gardenPlantHint' } {
  return event.repairSuccesses > 0
    ? { emoji: '🌿', hintKey: 'gardenPlantGrowing' }
    : { emoji: '🌱', hintKey: 'gardenPlantHint' };
}

/** Sparkles that drift outward from a freshly bloomed flower. */
const BLOOM_SPARKLES = ['✨', '🌸', '🦋', '🌟', '🍃', '💛'] as const;

interface SessionEndGardenProps {
  readonly plants: readonly GardenPlant[];
  readonly uiLang: string;
  /** The word that just bloomed this round (for a gentle celebration line). */
  readonly justBloomedWord?: string | null;
  readonly onTend: (event: MistakeEvent) => void;
  readonly onDone: () => void;
}

export function SessionEndGarden({
  plants,
  uiLang,
  justBloomedWord,
  onTend,
  onDone,
}: SessionEndGardenProps) {
  const allTended = plants.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 16 }}
        className="bg-gradient-to-b from-sky-50 via-white to-emerald-50 rounded-3xl p-7 max-w-md w-full shadow-2xl overflow-hidden"
      >
        <div className="text-center mb-5">
          <AnimatePresence mode="wait">
            {justBloomedWord ? (
              <motion.div
                key={justBloomedWord}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', damping: 10, stiffness: 180 }}
                className="relative mb-3 flex h-16 items-center justify-center"
              >
                <motion.div
                  className="text-6xl"
                  animate={{ rotate: [0, -8, 8, 0] }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                  aria-hidden
                >
                  🌻
                </motion.div>
                {BLOOM_SPARKLES.map((sparkle, i) => (
                  <motion.span
                    key={sparkle}
                    className="absolute text-xl"
                    aria-hidden
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                    animate={{
                      opacity: [0, 1, 0],
                      x: Math.cos((i / BLOOM_SPARKLES.length) * Math.PI * 2) * 70,
                      y: Math.sin((i / BLOOM_SPARKLES.length) * Math.PI * 2) * 70,
                      scale: 1,
                    }}
                    transition={{ duration: 1.1, delay: 0.1 + i * 0.05, ease: 'easeOut' }}
                  >
                    {sparkle}
                  </motion.span>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="seedling"
                className="text-5xl mb-3"
                animate={{ rotate: [-3, 3, -3] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden
              >
                🌱
              </motion.div>
            )}
          </AnimatePresence>
          <h2 className="text-2xl font-bold text-gray-900">{tUI('gardenTendTitle', uiLang)}</h2>
          {justBloomedWord && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-2 text-base font-semibold text-emerald-700"
            >
              {justBloomedWord} — {tUI('gardenPlantBloomed', uiLang)}
            </motion.p>
          )}
        </div>

        {allTended ? (
          <p className="text-center text-gray-600 mb-6">{tUI('gardenAllTended', uiLang)}</p>
        ) : (
          <>
            <p className="text-center text-sm text-gray-500 mb-4">{tUI('gardenTendHint', uiLang)}</p>
            <ul className="space-y-3 mb-6">
              {plants.map(({ event, word }, i) => {
                const stage = plantStage(event);
                return (
                  <motion.li
                    key={event.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07, type: 'spring', damping: 18 }}
                  >
                    <button
                      type="button"
                      onClick={() => onTend(event)}
                      className="group w-full flex items-center gap-3 rounded-2xl border-2 border-emerald-100 bg-emerald-50 px-4 py-3 text-left transition hover:border-emerald-300 hover:bg-emerald-100"
                    >
                      <motion.span
                        className="text-2xl"
                        aria-hidden
                        animate={{ rotate: [-4, 4, -4] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
                      >
                        {stage.emoji}
                      </motion.span>
                      <span className="flex-1">
                        <span className="block font-bold text-emerald-900">{word}</span>
                        <span className="block text-xs text-emerald-700">{tUI(stage.hintKey, uiLang)}</span>
                      </span>
                      <span className="text-xl text-emerald-400 transition-transform group-hover:translate-x-1" aria-hidden>
                        💧
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </>
        )}

        <Button
          variant={allTended ? 'default' : 'ghost'}
          className="w-full font-bold py-6 text-lg"
          onClick={onDone}
        >
          {allTended ? tUI('gardenDoneCta', uiLang) : tUI('gardenSkipCta', uiLang)}
        </Button>
      </motion.div>
    </motion.div>
  );
}
