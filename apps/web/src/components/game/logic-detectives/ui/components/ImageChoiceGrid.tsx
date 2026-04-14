/**
 * ImageChoiceGrid — Tap-choice grid for Logic Detectives (ages 3-7)
 *
 * Used for interactionType: image-choice | yes-no | what-next |
 *   pattern-completion | scenario-choice
 *
 * Mobile-first:
 *   - Min 44px tap targets (WCAG AA)
 *   - Large emoji + text buttons
 *   - 2-col grid for ≤4 choices
 *   - Animated selection state
 *
 * MODULE_BIBLE:
 *   - Emits qualityRank, NEVER isCorrect
 *   - NEVER says "Wrong" — shows consequence text
 *   - Max 3 choices for 3-5, 4 for 5-7 (enforced in render)
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { LogicPuzzleChoice, QualityRank } from '../../types/core';
import { tField } from '../../i18n/i18n';

interface ImageChoiceGridProps {
  choices: LogicPuzzleChoice[];
  lang: string;
  ageBand: '3-5' | '5-7';
  onChoiceSelect: (choiceId: string, qualityRank: QualityRank) => void;
  /** Lock after first answer */
  answered: boolean;
}

export function ImageChoiceGrid({
  choices,
  lang,
  ageBand,
  onChoiceSelect,
  answered,
}: ImageChoiceGridProps) {
  const [selected, setSelected] = useState<string | null>(null);

  // Enforce max choices per MODULE_BIBLE Commandment #5
  const maxChoices = ageBand === '3-5' ? 3 : 4;
  const visible = choices.slice(0, maxChoices);

  const handleTap = (choice: LogicPuzzleChoice) => {
    if (answered || selected) return;
    setSelected(choice.id);
    onChoiceSelect(choice.id, choice.qualityRank);
  };

  const selectedChoice = visible.find(c => c.id === selected) ?? null;

  const gridCols =
    visible.length <= 2 ? 'grid-cols-2' :
    visible.length === 3 ? 'grid-cols-3' :
    'grid-cols-2';

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className={cn('grid w-full gap-3', gridCols)}>
        {visible.map(choice => {
          const isSelected = selected === choice.id;
          const isOptimal = choice.qualityRank === 0;
          return (
            <motion.button
              key={choice.id}
              onClick={() => handleTap(choice)}
              whileTap={{ scale: answered ? 1 : 0.92 }}
              disabled={answered && !isSelected}
              className={cn(
                'flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-3xl border-4 px-2 py-3 transition-all duration-200 active:scale-95',
                'focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400',
                !isSelected && !answered && 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50',
                isSelected && isOptimal && 'border-emerald-400 bg-emerald-50 shadow-lg',
                isSelected && !isOptimal && 'border-amber-400 bg-amber-50',
                !isSelected && answered && 'opacity-40 border-slate-100 bg-slate-50',
              )}
              aria-label={tField(choice.text, lang)}
            >
              <span className="text-3xl leading-none">{choice.emoji}</span>
              {/* Show text for 5-7, emoji-only for 3-5 */}
              {ageBand === '5-7' && (
                <span className="text-center text-xs font-bold leading-tight text-slate-800">
                  {tField(choice.text, lang)}
                </span>
              )}
              {isSelected && (
                <span className="text-sm">{isOptimal ? '✅' : '💭'}</span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Consequence text */}
      <AnimatePresence>
        {selectedChoice && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              'rounded-2xl px-4 py-3 text-sm font-semibold leading-6',
              selectedChoice.qualityRank === 0
                ? 'bg-emerald-50 text-emerald-900'
                : selectedChoice.qualityRank <= 2
                ? 'bg-amber-50 text-amber-900'
                : 'bg-orange-50 text-orange-900',
            )}
          >
            {tField(selectedChoice.consequence, lang)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

