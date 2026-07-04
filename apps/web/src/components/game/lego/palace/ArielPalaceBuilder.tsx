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

import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useReducedMotion } from 'framer-motion';
import { Home, Volume2, VolumeX, Hand, Pointer } from 'lucide-react';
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
  InteractionMode,
  evaluatePlacement,
  getBlueprintMode,
  getDefaultInteractionMode,
  getNextPart,
  getPartsForLevel,
  getPlacementStyle,
  isLevelComplete,
  getHelpTier,
} from './palaceEngine';
import {
  PALACE_VIEWBOX,
  PalaceDefs,
  PalaceScene,
  PalacePartGraphic,
  RisingBubbles,
  partCropViewBox,
  partSocketCenter,
} from './PalaceParts';

/** Screen-px pointer travel above which a gesture is treated as a drag, not a tap. */
const TAP_TRAVEL_PX = 10;
/** Screen-px radius around a socket within which a released piece snaps home. */
const SNAP_RADIUS_PX = 56;
/** Visible tray thumbnail size (px) — piece art stays comfortably above the 64px floor. */
const THUMB_PX = 68;
/** Tap/drag hit area (px) — kept above the 72px accessibility floor. */
const HIT_PX = 80;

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

/**
 * A visual thumbnail of the real SVG part, cropped to its bounds. Used both in
 * the tray (primary affordance) and as the drag ghost. Falls back to the full
 * scene viewBox for parts without an L1 bounds entry so the art still shows.
 */
function PartThumb({ id, size }: { id: PalacePartId; size: number }) {
  const crop = partCropViewBox(id) ?? PALACE_VIEWBOX;
  return (
    <svg viewBox={crop} width={size} height={size} aria-hidden="true" className="pointer-events-none">
      <PalaceDefs />
      <PalacePartGraphic id={id} lit={false} />
    </svg>
  );
}

/** Mutable pointer-gesture session (kept in a ref so pointermove never re-renders). */
interface PointerSession {
  id: PalacePartId;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  near: boolean;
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
  // Synth-only, offline: gentle pick / warm snap / airy return / gentle chord.
  const { playPop, playCorrect, playVictory, playMagic } = useSoundEffects({ preferSynth: true });
  useHideFloatingThemeSwitcher();
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Ghost lives in motion values / refs, never React state — no re-render on move.
  const ghostX = useMotionValue(0);
  const ghostY = useMotionValue(0);
  const pointerRef = useRef<PointerSession | null>(null);
  const suppressClickRef = useRef(false);

  const startLevel = Math.min(Math.max(initialLevel ?? 1, 1), PALACE_LEVELS.length);
  const blueprint = getBlueprintMode(playerAge);
  const placementStyle = getPlacementStyle(playerAge);

  const [muted, setMuted] = useState(false);
  const [mode, setMode] = useState<InteractionMode>(() => getDefaultInteractionMode(playerAge));
  const [currentLevel, setCurrentLevel] = useState(startLevel);
  const [placedIds, setPlacedIds] = useState<PalacePartId[]>(() =>
    viewOnly ? PALACE_PARTS.map((p) => p.id) : partsBeforeLevel(startLevel),
  );
  const [missCounts, setMissCounts] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<{ text: string; tone: 'cheer' | 'nudge'; key: number } | null>(null);
  const [showIntro, setShowIntro] = useState(!viewOnly);
  const [chapterDone, setChapterDone] = useState(false);
  const [justPlaced, setJustPlaced] = useState<PalacePartId | null>(null);
  const [dragging, setDragging] = useState<PalacePartId | null>(null);
  const [snapGlow, setSnapGlow] = useState<PalacePartId | null>(null);
  const [trial, setTrial] = useState<PalacePartId | null>(null);

  const level = PALACE_LEVELS[currentLevel - 1];
  const revealed = viewOnly || placedIds.includes('friends');
  const l1Complete = chapterDone && currentLevel === 1;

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

  // Convert a part's socket centre (SVG coords) to screen px via the live CTM.
  const socketScreenPoint = useCallback((id: PalacePartId): { x: number; y: number } | null => {
    const svg = svgRef.current;
    const c = partSocketCenter(id);
    if (!svg || !c) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const p = svg.createSVGPoint();
    p.x = c.cx;
    p.y = c.cy;
    const s = p.matrixTransform(ctm);
    return { x: s.x, y: s.y };
  }, []);

  // "Near enough to snap": within the socket radius, or (parts without bounds)
  // simply released anywhere over the stage — same lenient, no-aim contract.
  const isNearSocket = useCallback(
    (id: PalacePartId, clientX: number, clientY: number): boolean => {
      const sock = socketScreenPoint(id);
      if (sock) return Math.hypot(clientX - sock.x, clientY - sock.y) <= SNAP_RADIUS_PX;
      const svg = svgRef.current;
      if (!svg) return false;
      const r = svg.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    },
    [socketScreenPoint],
  );

  // Single placement authority for both tap and drag. `near` is true for a tap
  // (which always targets the socket) or a drag released within snap range.
  const attemptPlace = useCallback(
    (id: PalacePartId, near: boolean) => {
      if (viewOnly || chapterDone) return;
      const result = evaluatePlacement(id, placedIds);

      if (result.valid && near) {
        const nextPlaced = [...placedIds, id];
        setPlacedIds(nextPlaced);
        setJustPlaced(id);
        setTrial(null);
        setSnapGlow(null);
        setMissCounts((prev) => ({ ...prev, [id]: 0 }));
        beep(playCorrect); // warm snap
        if (isLevelComplete(currentLevel, nextPlaced)) {
          setChapterDone(true);
          beep(id === 'friends' ? playMagic : playVictory); // gentle completion chord
        }
        return;
      }

      // Not placed. A blocked piece (prerequisites unmet) gets the shame-free
      // cause-and-effect line; a simply-loose drop just drifts home — never "wrong".
      const part = PALACE_PARTS.find((p) => p.id === id);
      if (!result.valid) {
        setMissCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
        if (part) say(loc(part.cause, language), 'nudge');
      }
      beep(playMagic); // airy return — no buzzer, no error tone
      if (placementStyle === 'float-back') {
        // Youngest: tidy return + glow the correct socket as a clue.
        setTrial(null);
        setSnapGlow(nextPart?.id ?? null);
      } else {
        // Older: leave a soft "not fitting yet" trial shimmer; still re-pickable.
        setTrial(id);
        setSnapGlow(null);
      }
    },
    [
      viewOnly,
      chapterDone,
      placedIds,
      currentLevel,
      placementStyle,
      nextPart,
      language,
      say,
      beep,
      playCorrect,
      playVictory,
      playMagic,
    ],
  );

  const onPiecePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, id: PalacePartId) => {
      if (viewOnly || chapterDone) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      pointerRef.current = { id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, near: false };
      suppressClickRef.current = false;
      ghostX.set(e.clientX);
      ghostY.set(e.clientY);
      setTrial(null);
      setDragging(id);
      beep(playPop); // gentle pick
    },
    [viewOnly, chapterDone, ghostX, ghostY, beep, playPop],
  );

  const onPiecePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const s = pointerRef.current;
      if (!s || e.pointerId !== s.pointerId) return;
      ghostX.set(e.clientX);
      ghostY.set(e.clientY);
      if (!s.moved && Math.hypot(e.clientX - s.startX, e.clientY - s.startY) > TAP_TRAVEL_PX) {
        s.moved = true;
      }
      const near = isNearSocket(s.id, e.clientX, e.clientY);
      if (near !== s.near) {
        s.near = near; // socket glow flips only at the threshold crossing
        setSnapGlow(near ? s.id : null);
      }
    },
    [ghostX, ghostY, isNearSocket],
  );

  const onPiecePointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const s = pointerRef.current;
      if (!s || e.pointerId !== s.pointerId) return;
      pointerRef.current = null;
      setDragging(null);
      suppressClickRef.current = true; // swallow the synthetic click that follows
      // Tap-only mode always targets the socket (no aim needed); drag needs proximity.
      const near = mode === 'tap' ? true : !s.moved || s.near;
      attemptPlace(s.id, near);
    },
    [mode, attemptPlace],
  );

  const onPiecePointerCancel = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const s = pointerRef.current;
      if (!s || e.pointerId !== s.pointerId) return;
      pointerRef.current = null;
      setDragging(null);
      setSnapGlow(null);
    },
    [],
  );

  // Keyboard / assistive-tech path: buttons still fire click. Pointer taps also
  // fire a trailing click, which we swallow so a piece is never placed twice.
  const onPieceClick = useCallback(
    (id: PalacePartId) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        return;
      }
      attemptPlace(id, true);
    },
    [attemptPlace],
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

  // Which unplaced parts to render as a faint guiding silhouette (blueprint dial).
  const silhouetteIds = useMemo<PalacePartId[]>(() => {
    if (blueprint === 'full') return PALACE_PARTS.filter((p) => !placedIds.includes(p.id)).map((p) => p.id);
    if (blueprint === 'region') return levelParts.filter((p) => !placedIds.includes(p.id)).map((p) => p.id);
    if (blueprint === 'minimal') return nextPart ? [nextPart.id] : [];
    return []; // 'next-socket' hints only the socket ring; 'none' shows nothing.
  }, [blueprint, placedIds, levelParts, nextPart]);

  // The single socket that should glow: proximity while dragging, then the
  // adaptive help glow, then the blueprint next-socket hint.
  const socketGlowId =
    snapGlow ?? glowTargetId ?? (blueprint === 'next-socket' ? nextPart?.id ?? null : null);
  const glowPoint = socketGlowId ? partSocketCenter(socketGlowId) : null;
  const trialPoint = trial ? partSocketCenter(trial) : null;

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
      <div ref={stageRef} className="relative z-10 mt-1 flex w-full flex-1 items-center justify-center px-3">
        <svg
          ref={svgRef}
          viewBox={PALACE_VIEWBOX}
          className="max-h-full w-full max-w-[620px] touch-none"
          style={{ touchAction: 'none' }}
          role="img"
          aria-label={loc(level.title, language)}
        >
          <PalaceDefs />
          <PalaceScene />

          {/* Glow the target socket when a piece is near, hinted, or after misses. */}
          {glowPoint && (
            <motion.circle
              cx={glowPoint.cx}
              cy={glowPoint.cy}
              r={54}
              fill="none"
              stroke="#ffe49b"
              strokeWidth={6}
              filter="url(#pp-glow)"
              initial={{ opacity: 0.25 }}
              animate={reduce ? { opacity: 0.5 } : { opacity: [0.3, 0.7, 0.3] }}
              transition={reduce ? undefined : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}

          {/* Older bands: soft "not fitting yet" shimmer where a trial rests. */}
          {trialPoint && (
            <motion.circle
              cx={trialPoint.cx}
              cy={trialPoint.cy}
              r={50}
              fill="none"
              stroke="#bfe9f2"
              strokeWidth={4}
              strokeDasharray="10 12"
              initial={{ opacity: 0.2 }}
              animate={reduce ? { opacity: 0.4 } : { opacity: [0.25, 0.5, 0.25], rotate: [0, 8, 0] }}
              transition={reduce ? undefined : { duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            />
          )}

          {PALACE_PARTS.map((part) => {
            const isPlaced = placedIds.includes(part.id);
            const isSilhouette = !isPlaced && silhouetteIds.includes(part.id);
            if (!isPlaced && !isSilhouette) return null; // hidden by the blueprint dial

            if (isPlaced) {
              const pop = justPlaced === part.id && !reduce;
              const lit = revealed || (l1Complete && (part.id === 'body' || part.id === 'clamshell'));
              return (
                <motion.g
                  key={part.id}
                  initial={pop ? { opacity: 0, scale: 0.82, y: 14 } : false}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
                >
                  <PalacePartGraphic id={part.id} lit={lit} />
                </motion.g>
              );
            }

            // Faint, non-interactive blueprint silhouette (placement is via the tray).
            const isGlow = glowTargetId === part.id;
            const isSuggested = nextPart?.id === part.id;
            const pulse = !reduce && (isGlow || isSuggested);
            return (
              <motion.g
                key={part.id}
                aria-hidden="true"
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

          {/* L1 completion: gentle staggered shimmer — clamshell → body → soft glow. */}
          {l1Complete && !reduce && (
            <motion.g style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
              {(['clamshell', 'body'] as const).map((id, i) => {
                const c = partSocketCenter(id);
                if (!c) return null;
                return (
                  <motion.circle
                    key={id}
                    cx={c.cx}
                    cy={c.cy}
                    r={id === 'clamshell' ? 60 : 120}
                    fill="none"
                    stroke="#fff4cf"
                    strokeWidth={5}
                    filter="url(#pp-glow)"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: [0, 0.7, 0], scale: [0.6, 1.15, 1.3] }}
                    transition={{ duration: 1.3, delay: i * 0.5, ease: 'easeOut' }}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  />
                );
              })}
            </motion.g>
          )}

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

      {/* Drag ghost — follows the pointer via motion values (no re-render, no CSS transition). */}
      {dragging && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-50"
          style={{ x: ghostX, y: ghostY }}
        >
          <div
            className="drop-shadow-xl"
            style={{ width: HIT_PX, height: HIT_PX, transform: 'translate(-50%, -50%)' }}
          >
            <PartThumb id={dragging} size={HIT_PX} />
          </div>
        </motion.div>
      )}

      {/* Tray */}
      {!viewOnly && !chapterDone && remaining.length > 0 && (
        <div className="z-20 flex w-full flex-col items-center gap-2 px-3 pb-4 pt-1">
          {/* Placement-mode toggle: tap (accessible) vs drag. Tap always works. */}
          <div className="flex items-center gap-1 rounded-full bg-white/20 p-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setMode('tap')}
              aria-pressed={mode === 'tap'}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                mode === 'tap' ? 'bg-white text-slate-800 shadow' : 'text-white/90'
              }`}
            >
              <Pointer className="h-3.5 w-3.5" />
              {loc({ en: 'Tap', es: 'Tocar', de: 'Tippen', ar: 'انقر' }, language)}
            </button>
            <button
              type="button"
              onClick={() => setMode('drag')}
              aria-pressed={mode === 'drag'}
              className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                mode === 'drag' ? 'bg-white text-slate-800 shadow' : 'text-white/90'
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
              {loc({ en: 'Drag', es: 'Arrastrar', de: 'Ziehen', ar: 'اسحب' }, language)}
            </button>
          </div>

          <div className="flex w-full flex-wrap items-center justify-center gap-3">
            {remaining.map((part) => {
              const placeable = evaluatePlacement(part.id, placedIds).valid;
              const highlight = glowTargetId === part.id || nextPart?.id === part.id;
              const isDragging = dragging === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  aria-label={loc(part.label, language)}
                  onPointerDown={(e) => onPiecePointerDown(e, part.id)}
                  onPointerMove={onPiecePointerMove}
                  onPointerUp={onPiecePointerUp}
                  onPointerCancel={onPiecePointerCancel}
                  onClick={() => onPieceClick(part.id)}
                  style={{ width: HIT_PX, height: HIT_PX, touchAction: 'none' }}
                  className={`relative flex touch-none items-center justify-center rounded-2xl border-2 bg-white/90 shadow transition-transform active:scale-95 ${
                    highlight ? 'border-amber-400 ring-2 ring-amber-300' : 'border-transparent'
                  } ${placeable ? '' : 'opacity-60'} ${
                    mode === 'drag' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                  } ${isDragging ? 'opacity-30' : ''}`}
                >
                  <PartThumb id={part.id} size={THUMB_PX} />
                </button>
              );
            })}
          </div>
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
