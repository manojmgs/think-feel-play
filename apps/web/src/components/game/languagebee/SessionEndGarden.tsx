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
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { tUI } from './i18n/i18n';
import type { MistakeEvent } from './types/mistakes';

/** A plant to display: the open mistake plus its child-friendly word label. */
export interface GardenPlant {
  readonly event: MistakeEvent;
  readonly word: string;
}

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
        className="bg-white rounded-3xl p-7 max-w-md w-full shadow-2xl"
      >
        <div className="text-center mb-5">
          <div className="text-5xl mb-3">🌱</div>
          <h2 className="text-2xl font-bold text-gray-900">{tUI('gardenTendTitle', uiLang)}</h2>
          {justBloomedWord && (
            <p className="mt-2 text-base font-semibold text-emerald-700">
              {justBloomedWord} — {tUI('gardenPlantBloomed', uiLang)}
            </p>
          )}
        </div>

        {allTended ? (
          <p className="text-center text-gray-600 mb-6">{tUI('gardenAllTended', uiLang)}</p>
        ) : (
          <>
            <p className="text-center text-sm text-gray-500 mb-4">{tUI('gardenTendHint', uiLang)}</p>
            <ul className="space-y-3 mb-6">
              {plants.map(({ event, word }) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => onTend(event)}
                    className="w-full flex items-center gap-3 rounded-2xl border-2 border-emerald-100 bg-emerald-50 px-4 py-3 text-left transition hover:border-emerald-300 hover:bg-emerald-100"
                  >
                    <span className="text-2xl" aria-hidden>🌱</span>
                    <span className="flex-1">
                      <span className="block font-bold text-emerald-900">{word}</span>
                      <span className="block text-xs text-emerald-700">{tUI('gardenPlantHint', uiLang)}</span>
                    </span>
                    <span className="text-xl text-emerald-400" aria-hidden>→</span>
                  </button>
                </li>
              ))}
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
