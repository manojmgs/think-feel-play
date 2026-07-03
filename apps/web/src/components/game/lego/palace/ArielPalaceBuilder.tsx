/**
 * Ariel Palace — interactive builder (storybook 2.5D).
 *
 * Replaces the grid builder for the `ariel-palace` game. The child assembles
 * hand-authored, interlocking SVG parts in structural order across five short
 * chapters. Correct sequencing is the lesson; the finished palace and its
 * earned reveal are the reward.
 *
 * Compliance: shame-free (mistakes are safe, reversible, framed as cause and
 * effect), no points/stars/badges (progress dots only), identity/strategy
 * praise, reduced-motion aware, offline-first (synth sounds, no remote assets).
 */

import { useCallback, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Home, Volume2, VolumeX } from 'lucide-react';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useHideFloatingThemeSwitcher } from '@/modules/kid-theme';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  PALACE_PARTS,
  PALACE_LEVELS,
  PalacePartId,
  loc,
} from './palacePlan';
import {
  PalaceAgeBand,
  evaluatePlacement,
  getNextPart,
  getPartsForLevel,
  isLevelComplete,
  getHelpTier,
} from './palaceEngine';
import {
  PALACE_VIEWBOX,
  PalaceDefs,
  PalaceScene,
  PalacePartGraphic,
  RisingBubbles,
} from './PalaceParts';

export interface ArielPalaceBuilderProps {
  initialLevel?: number;
  viewOnly?: boolean;
  /** Age band drives the scaffolding-speed dial. Defaults to the 6–7 target band. */
  playerAge?: PalaceAgeBand;
  onComplete: () => void;
  onQuit: () => void;
}

const TOTAL_PARTS = PALACE_PARTS.length;

function partsBeforeLevel(level: number): PalacePartId[] {
  return PALACE_PARTS.filter((p) => p.level < level).map((p) => p.id);
}

export function ArielPalaceBuilder({
  initialLevel,
  viewOnly = false,
  playerAge = '6-7',
  onComplete,
  onQuit,
}: ArielPalaceBuilderProps) {
  const { language } = useLanguage();
  const reduce = useReducedMotion();
  const { playPop, playVictory, playMagic } = useSoundEffects({ preferSynth: true });
  useHideFloatingThemeSwitcher();

  const startLevel = Math.min(Math.max(initialLevel ?? 1, 1), PALACE_LEVELS.length);

  const [muted, setMuted] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(startLevel);
  const [placedIds, setPlacedIds] = useState<PalacePartId[]>(() =>
    viewOnly ? PALACE_PARTS.map((p) => p.id) : partsBeforeLevel(startLevel),
  );
  const [missCounts, setMissCounts] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<{ text: string; tone: 'cheer' | 'nudge'; key: number } | null>(null);
  const [showIntro, setShowIntro] = useState(!viewOnly);
  const [chapterDone, setChapterDone] = useState(false);
  const [justPlaced, setJustPlaced] = useState<PalacePartId | null>(null);

  const level = PALACE_LEVELS[currentLevel - 1];
  const revealed = viewOnly || placedIds.includes('friends');

  const levelParts = useMemo(() => getPartsForLevel(currentLevel), [currentLevel]);
  const remaining = useMemo(
    () => levelParts.filter((p) => !placedIds.includes(p.id)),
    [levelParts, placedIds],
  );
  const nextPart = useMemo(() => getNextPart(currentLevel, placedIds), [currentLevel, placedIds]);

  const beep = useCallback(
    (fn: () => void) => {
      if (!muted) fn();
    },
    [muted],
  );

  const say = useCallback((text: string, tone: 'cheer' | 'nudge') => {
    setFeedback({ text, tone, key: Date.now() });
  }, []);

  const handleSelect = useCallback(
    (id: PalacePartId) => {
      if (viewOnly || chapterDone) return;
      const result = evaluatePlacement(id, placedIds);

      if (!result.valid) {
        // Safe, reversible failure — cause-and-effect, never "wrong".
        const part = PALACE_PARTS.find((p) => p.id === id);
        setMissCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
        if (part) say(loc(part.cause, language), 'nudge');
        beep(playPop);
        return;
      }

      const nextPlaced = [...placedIds, id];
      setPlacedIds(nextPlaced);
      setJustPlaced(id);
      setMissCounts((prev) => ({ ...prev, [id]: 0 }));
      beep(playPop);

      if (isLevelComplete(currentLevel, nextPlaced)) {
        setChapterDone(true);
        if (id === 'friends') {
          beep(playMagic);
        } else {
          beep(playVictory);
        }
      }
    },
    [viewOnly, chapterDone, placedIds, currentLevel, language, say, beep, playPop, playVictory, playMagic],
  );

  const advanceChapter = useCallback(() => {
    setChapterDone(false);
    setFeedback(null);
    if (currentLevel >= PALACE_LEVELS.length) {
      onComplete();
      return;
    }
    setCurrentLevel((lvl) => lvl + 1);
    setShowIntro(true);
  }, [currentLevel, onComplete]);

  // Adaptive help — glow the correct next piece after repeated misses on it.
  const glowTargetId = useMemo<PalacePartId | null>(() => {
    if (!nextPart) return null;
    const tier = getHelpTier({
      missCount: missCounts[nextPart.id] ?? 0,
      age: playerAge,
      strictness: level.strictness,
      rageOrFreeze: false,
    });
    return tier === 'glow' || tier === 'assist' ? nextPart.id : null;
  }, [nextPart, missCounts, playerAge, level.strictness]);

  const hintText = feedback
    ? feedback.text
    : nextPart
      ? loc(nextPart.hint, language)
      : loc(level.praise, language);

  return (
    <div className="relative flex h-full w-full flex-col items-center overflow-hidden bg-gradient-to-b from-cyan-500 to-blue-800">
      {/* Top HUD */}
      <div className="z-20 flex w-full items-center justify-between px-4 pt-3">
        <button
          type="button"
          onClick={onQuit}
          aria-label="Home"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-slate-700 shadow-md active:scale-95"
        >
          <Home className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center gap-1">
          <div className="text-sm font-extrabold text-white drop-shadow">
            {level.emoji} {loc(level.title, language)}
          </div>
          <div className="flex gap-1.5" aria-label={`${placedIds.length} of ${TOTAL_PARTS} pieces built`}>
            {PALACE_PARTS.map((p, i) => (
              <span
                key={p.id}
                className={`h-2.5 w-2.5 rounded-full transition-colors ${
                  i < placedIds.length ? 'bg-amber-300' : 'bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/85 text-slate-700 shadow-md active:scale-95"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>

      {/* Hint / feedback line */}
      <div className="z-20 mt-2 min-h-[26px] px-6 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={feedback ? `fb-${feedback.key}` : `hint-${nextPart?.id ?? 'done'}`}
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 6 }}
            className={`text-base font-semibold drop-shadow ${
              feedback?.tone === 'nudge' ? 'text-amber-100' : 'text-white'
            }`}
          >
            {hintText}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Palace stage */}
      <div className="relative z-10 mt-1 flex w-full flex-1 items-center justify-center px-3">
        <svg
          viewBox={PALACE_VIEWBOX}
          className="max-h-full w-full max-w-[620px]"
          role="img"
          aria-label={loc(level.title, language)}
        >
          <PalaceDefs />
          <PalaceScene />

          {PALACE_PARTS.map((part) => {
            const isPlaced = placedIds.includes(part.id);
            const isGhost = !isPlaced && part.level === currentLevel;
            if (!isPlaced && !isGhost) return null; // future chapter — hidden

            if (isPlaced) {
              const pop = justPlaced === part.id && !reduce;
              return (
                <motion.g
                  key={part.id}
                  initial={pop ? { opacity: 0, scale: 0.82, y: 14 } : false}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
                >
                  <PalacePartGraphic id={part.id} lit={revealed} />
                </motion.g>
              );
            }

            // Ghost of an upcoming piece in this chapter.
            const isGlow = glowTargetId === part.id;
            const isSuggested = nextPart?.id === part.id;
            const pulse = !reduce && (isGlow || isSuggested);
            return (
              <motion.g
                key={part.id}
                onClick={() => handleSelect(part.id)}
                style={{ cursor: 'pointer' }}
                initial={{ opacity: isGlow ? 0.5 : 0.3 }}
                animate={
                  pulse
                    ? { opacity: isGlow ? [0.4, 0.7, 0.4] : [0.24, 0.46, 0.24] }
                    : { opacity: 0.3 }
                }
                transition={pulse ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut' } : undefined}
              >
                <PalacePartGraphic id={part.id} lit={false} />
              </motion.g>
            );
          })}

          {revealed && !reduce && (
            <motion.g
              animate={{ opacity: [0, 0.5, 0.3, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeIn' }}
              style={{ transformBox: 'fill-box' }}
            >
              <RisingBubbles />
            </motion.g>
          )}
        </svg>
      </div>

      {/* Tray */}
      {!viewOnly && !chapterDone && remaining.length > 0 && (
        <div className="z-20 flex w-full flex-wrap items-center justify-center gap-2 px-3 pb-4 pt-1">
          {remaining.map((part) => {
            const placeable = evaluatePlacement(part.id, placedIds).valid;
            const highlight = glowTargetId === part.id || (nextPart?.id === part.id);
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => handleSelect(part.id)}
                className={`rounded-2xl border-2 bg-white/90 px-3 py-2 text-sm font-bold text-slate-700 shadow transition active:scale-95 ${
                  highlight ? 'border-amber-400 ring-2 ring-amber-300' : 'border-transparent'
                } ${placeable ? '' : 'opacity-60'}`}
              >
                {loc(part.label, language)}
              </button>
            );
          })}
        </div>
      )}

      {/* Level intro */}
      <AnimatePresence>
        {showIntro && !viewOnly && (
          <motion.div
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/40 px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
              initial={reduce ? false : { scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
            >
              <div className="text-5xl">{level.emoji}</div>
              <h2 className="mt-2 text-xl font-extrabold text-slate-800">{loc(level.title, language)}</h2>
              <p className="mt-1 text-slate-600">{loc(level.intro, language)}</p>
              <button
                type="button"
                onClick={() => setShowIntro(false)}
                className="mt-4 rounded-full bg-amber-400 px-6 py-2 font-extrabold text-amber-900 shadow active:scale-95"
              >
                {loc({ en: "Let's build!", es: '¡A construir!', de: 'Los geht’s!', ar: 'لنبنِ!' }, language)}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chapter complete / final reveal */}
      <AnimatePresence>
        {chapterDone && (
          <motion.div
            className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 bg-gradient-to-t from-slate-900/70 to-transparent px-6 pb-6 pt-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className="rounded-2xl bg-white/95 px-5 py-3 text-center shadow-xl">
              <p className="text-lg font-extrabold text-slate-800">
                {revealed && currentLevel === PALACE_LEVELS.length ? '✨ ' : ''}
                {loc(level.praise, language)}
              </p>
            </div>
            <button
              type="button"
              onClick={advanceChapter}
              className="rounded-full bg-amber-400 px-8 py-3 text-lg font-extrabold text-amber-900 shadow-lg active:scale-95"
            >
              {currentLevel >= PALACE_LEVELS.length
                ? loc({ en: 'Finish 🎉', es: 'Terminar 🎉', de: 'Fertig 🎉', ar: 'إنهاء 🎉' }, language)
                : loc({ en: 'Next chapter →', es: 'Siguiente →', de: 'Weiter →', ar: 'التالي ←' }, language)}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ArielPalaceBuilder;
