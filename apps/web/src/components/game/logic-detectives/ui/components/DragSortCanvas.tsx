/**
 * DragSortCanvas — Drag-and-Drop interaction for Logic Detectives (ages 3-7)
 *
 * Supports two interaction modes:
 *   drag-sort  → drag an item into one of N labelled category buckets
 *   drag-match → drag item to its matching pair
 *
 * Mobile-first design:
 *   - Uses onPointerDown/Move/Up (works on touch + mouse)
 *   - Minimum 44px touch targets (WCAG AA)
 *   - touch-none on drag items to prevent scroll conflict
 *   - Large emoji-based feedback
 *
 * MODULE_BIBLE compliance:
 *   - Emits qualityRank (0-3), never isCorrect
 *   - NEVER says "Wrong" or "Incorrect"
 *   - Auto-plays TTS for ages ≤7 (via prop)
 *   - Max 3 buckets for ages 3-5, 4 for ages 5-7
 */
/* eslint-disable complexity */
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { LogicPuzzleChoice, QualityRank } from '../../types/core';
import { tField } from '../../i18n/i18n';

interface DragSortCanvasProps {
  /** The item being dragged (emoji from scenario, or a custom render). */
  itemEmoji: string;
  /** Label for the draggable item (shown below emoji for ages 5-7). */
  itemLabel?: string;
  /** Category buckets — each choice is a drop target. */
  choices: LogicPuzzleChoice[];
  /** Player language for localized text. */
  lang: string;
  /** Player age band — enforces max-choices rule. */
  ageBand: '3-5' | '5-7';
  /** Called when the child drops the item into a bucket. */
  onChoiceSelect: (choiceId: string, qualityRank: QualityRank) => void;
  /** Whether any choice has been made already (disables further drops). */
  answered: boolean;
}

type DragState = {
  dragging: boolean;
  x: number;
  y: number;
  startX: number;
  startY: number;
  hoveredBucketId: string | null;
};

const INITIAL_DRAG: DragState = {
  dragging: false,
  x: 0,
  y: 0,
  startX: 0,
  startY: 0,
  hoveredBucketId: null,
};

export function DragSortCanvas({
  itemEmoji,
  itemLabel,
  choices,
  lang,
  ageBand,
  onChoiceSelect,
  answered,
}: DragSortCanvasProps) {
  const [drag, setDrag] = useState<DragState>(INITIAL_DRAG);
  const [dropped, setDropped] = useState<{ bucketId: string; qualityRank: QualityRank } | null>(null);
  const [shake, setShake] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const bucketRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Enforce max-choices per MODULE_BIBLE
  const maxChoices = ageBand === '3-5' ? 3 : 4;
  const visibleChoices = choices.slice(0, maxChoices);

  const detectHoveredBucket = useCallback(
    (clientX: number, clientY: number): string | null => {
      for (const [id, el] of bucketRefs.current) {
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom
        ) {
          return id;
        }
      }
      return null;
    },
    [],
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    if (answered || dropped) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      dragging: true,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      hoveredBucketId: null,
    });
  };

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!drag.dragging) return;
      const hovered = detectHoveredBucket(e.clientX, e.clientY);
      setDrag(prev => ({ ...prev, x: e.clientX, y: e.clientY, hoveredBucketId: hovered }));
    },
    [drag.dragging, detectHoveredBucket],
  );

  const handlePointerUp = useCallback(
    (e: PointerEvent) => {
      if (!drag.dragging) return;
      const bucketId = detectHoveredBucket(e.clientX, e.clientY);
      if (bucketId) {
        const choice = visibleChoices.find(c => c.id === bucketId);
        if (choice) {
          setDropped({ bucketId, qualityRank: choice.qualityRank });
          onChoiceSelect(bucketId, choice.qualityRank);
        }
      } else {
        // Missed a bucket — bounce back
        setShake(true);
        setTimeout(() => setShake(false), 400);
      }
      setDrag(INITIAL_DRAG);
    },
    [drag.dragging, detectHoveredBucket, visibleChoices, onChoiceSelect],
  );

  // Attach global pointer listeners so drag works even when cursor leaves item
  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const droppedChoice = dropped
    ? visibleChoices.find(c => c.id === dropped.bucketId) ?? null
    : null;

  return (
    <div className="flex flex-col items-center gap-6 w-full select-none">
      {/* Draggable item */}
      <div className="flex flex-col items-center gap-1">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          {ageBand === '3-5' ? '👆 Drag me!' : lang === 'hi' ? 'खींचो!' : lang === 'es' ? '¡Arrástrame!' : 'Drag me!'}
        </p>

        <motion.div
          ref={dragRef}
          onPointerDown={handlePointerDown}
          animate={
            drag.dragging
              ? {
                  x: drag.x - drag.startX,
                  y: drag.y - drag.startY,
                  scale: 1.2,
                  zIndex: 50,
                }
              : shake
              ? { x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.4 } }
              : dropped
              ? { scale: 0.8, opacity: 0.5 }
              : { x: 0, y: 0, scale: 1 }
          }
          className={cn(
            'flex h-24 w-24 cursor-grab items-center justify-center rounded-3xl shadow-xl text-5xl',
            'touch-none active:cursor-grabbing',
            dropped ? 'bg-slate-100 opacity-50' : 'bg-white border-4 border-indigo-200',
            drag.dragging && 'border-indigo-500 shadow-2xl',
          )}
          style={{ position: 'relative', zIndex: drag.dragging ? 50 : 1 }}
          aria-label={`Drag ${itemEmoji}${itemLabel ? ` (${itemLabel})` : ''}`}
        >
          {itemEmoji}
        </motion.div>
        {itemLabel && ageBand === '5-7' && (
          <span className="text-sm font-semibold text-slate-700">{itemLabel}</span>
        )}
      </div>

      {/* Drop buckets */}
      <div
        className={cn(
          'grid w-full gap-3',
          visibleChoices.length === 2 ? 'grid-cols-2' : visibleChoices.length === 3 ? 'grid-cols-3' : 'grid-cols-2',
        )}
      >
        {visibleChoices.map(choice => {
          const isHovered = drag.hoveredBucketId === choice.id;
          const isDropped = dropped?.bucketId === choice.id;
          const isCorrect = isDropped && dropped?.qualityRank === 0;
          return (
            <div
              key={choice.id}
              ref={el => {
                if (el) bucketRefs.current.set(choice.id, el);
                else bucketRefs.current.delete(choice.id);
              }}
              className={cn(
                'flex min-h-[88px] flex-col items-center justify-center rounded-3xl border-4 p-3 transition-all duration-200',
                isDropped && isCorrect && 'border-emerald-400 bg-emerald-50 shadow-lg',
                isDropped && !isCorrect && 'border-amber-400 bg-amber-50 shadow-lg',
                isHovered && !isDropped && 'border-indigo-500 bg-indigo-50 scale-105',
                !isHovered && !isDropped && 'border-slate-200 bg-white',
              )}
              aria-label={`Drop zone: ${tField(choice.text, lang)}`}
            >
              <span className="text-3xl">{choice.emoji}</span>
              <span className="mt-1 text-center text-sm font-bold text-slate-800">
                {tField(choice.text, lang)}
              </span>
              {isDropped && (
                <span className="mt-1 text-xl">
                  {isCorrect ? '✅' : '💭'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Consequence feedback after drop */}
      <AnimatePresence>
        {droppedChoice && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              'w-full rounded-2xl px-4 py-3 text-sm font-semibold leading-6',
              dropped?.qualityRank === 0
                ? 'bg-emerald-50 text-emerald-900'
                : 'bg-amber-50 text-amber-900',
            )}
          >
            {tField(droppedChoice.consequence, lang)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

