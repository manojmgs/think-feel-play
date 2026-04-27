/**
 * WinReflectionGate — personal-best chip and reflection prompt.
 *
 * Commandment #6 (ARCHITECT.md): compare only to past self.
 * REFLECTION_GATE_SPECIFICATION_V1.1: surfaces after 2+ sub-optimal runs.
 * Identity language: "You ARE a careful thinker" — never evaluative.
 * Extracted from SantaWinScreen.tsx to keep that file under 150 LOC.
 *
 * @see SantaWinScreen.tsx
 */
import { Sparkles, Target } from 'lucide-react';
import type { SantaGameResult } from '../types';

interface WinReflectionGateProps {
  readonly result: SantaGameResult;
  readonly shouldReflect: boolean;
}

/** Personal-best chip + gated reflection prompt. */
export function WinReflectionGate({ result, shouldReflect }: WinReflectionGateProps) {
  return (
    <>
      {/* Personal Best — new record */}
      {result.completed && result.isNewPersonalBest && (
        <div className="bg-gradient-to-r from-amber-100 to-yellow-100 rounded-2xl p-4 mb-6 border-2 border-amber-300 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-amber-600" />
            <p className="text-lg font-black text-amber-700 uppercase tracking-wide">
              New Personal Best!
            </p>
          </div>
          <p className="text-sm text-amber-700">
            {result.previousBestEfficiency !== null
              ? `Up from ${Math.round(result.previousBestEfficiency)}% — that's growth.`
              : 'Your first completion of this level. Beat it next time!'}
          </p>
        </div>
      )}

      {/* Personal Best — previous record shown when not beaten */}
      {result.completed && !result.isNewPersonalBest && result.previousBestEfficiency !== null && (
        <div className="bg-slate-50 rounded-xl p-3 mb-4 text-center text-xs text-slate-500">
          Your best on this level:{' '}
          <span className="font-bold text-slate-700">
            {Math.round(result.previousBestEfficiency)}%
          </span>
        </div>
      )}

      {/* Reflection gate (REFLECTION_GATE_SPECIFICATION_V1.1) */}
      {shouldReflect && (
        <div
          className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 mb-6 border-2 border-indigo-200 text-left"
          role="region"
          aria-label="Reflection prompt"
        >
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-5 w-5 text-indigo-600" />
            <p className="text-sm font-black text-indigo-800 uppercase tracking-wide">
              Pause and think
            </p>
          </div>
          <p className="text-sm text-indigo-700 leading-relaxed">
            You ARE a careful thinker. Before the next try, ask yourself:
          </p>
          <ul className="text-sm text-indigo-700 mt-2 space-y-1 list-disc list-inside">
            <li>Which path took the longest?</li>
            <li>Could you visit a closer house first?</li>
            <li>What would you change about your route?</li>
          </ul>
        </div>
      )}
    </>
  );
}

