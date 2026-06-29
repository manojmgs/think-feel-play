/**
 * Logic Detectives — Reflection Gate Screen
 *
 * Drives the 5-state FSM: idle → notice → explain → fix_attempt → transfer → complete
 * Per MODULE_BIBLE §6 and REFLECTION_GATE_SPECIFICATION_V1.1.md
 *
 * Age-banded prompts (young / middle / teen).
 * For ages 3-7 (puzzle band): reflection never triggers — not rendered.
 *
 * Mobile-first, calm colour palette (blue/indigo — reflective, not exciting).
 */
import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { tUI, tField } from '../../i18n/i18n';
import { getReflectionPrompt, getSkillReflectionPrompt, advanceReflection } from '../../engine/reflectionGate';
import type { ReflectionGateState } from '../../types/core';interface ReflectionScreenProps {
  state: ReflectionGateState;
  playerAge: number;
  subSkill: string;
  lang: string;
  onAdvance: (next: ReflectionGateState) => void;
  /** Persist an optional teen free-text note (fire-and-forget, never blocks). */
  onCaptureNote?: (note: string) => void;
}

const STATE_EMOJI: Record<ReflectionGateState, string> = {
  idle:        '🤔',
  notice:      '👀',
  explain:     '💬',
  fix_attempt: '🔧',
  transfer:    '🌟',
  complete:    '✅',
};

export function ReflectionScreen({
  state,
  playerAge,
  subSkill,
  lang,
  onAdvance,
  onCaptureNote,
}: ReflectionScreenProps) {
  const prompt = getReflectionPrompt(state, playerAge);
  const skillPrompt = getSkillReflectionPrompt(subSkill, playerAge);
  const promptText = tField(prompt, lang);
  const next = advanceReflection(state);
  const [note, setNote] = React.useState('');
  const showInput = playerAge >= 11 && (state === 'explain' || state === 'transfer');

  // Skill-specific notice / strategy — now LocalizedString; use tField to render
  const skillNotice = state === 'notice' ? tField(skillPrompt.notice, lang) : null;
  const skillStrategy = state === 'fix_attempt' ? tField(skillPrompt.strategy, lang) : null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-indigo-100 px-4 py-8">
      <motion.div
        key={state}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-sm"
      >
        <Card className="rounded-[32px] border-0 shadow-xl">
          <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
            {/* State icon */}
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-4xl">
              {STATE_EMOJI[state]}
            </div>

            {/* Label */}
            <p className="text-xs font-black uppercase tracking-widest text-indigo-400">
              {tUI('reflectionLabel', lang)}
            </p>

            {/* Main prompt */}
            <p className="text-lg font-black leading-7 text-slate-900">
              {promptText || tUI('reflectionFallbackPrompt', lang)}
            </p>

            {/* Skill-specific prompt */}
            {skillNotice && (
              <div className="w-full rounded-2xl bg-blue-50 px-4 py-3 text-left text-sm font-semibold text-blue-900">
                💡 {skillNotice}
              </div>
            )}
            {skillStrategy && (
              <div className="w-full rounded-2xl bg-indigo-50 px-4 py-3 text-left text-sm font-semibold text-indigo-900">
                🔧 {skillStrategy}
              </div>
            )}

            {/* Teen text reflection — visible thinking (§8). Private, optional, ephemeral. */}
            {showInput && (
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder={tUI('reflectionPlaceholder', lang)}
                rows={3}
                className="w-full resize-none rounded-2xl border-2 border-indigo-100 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none"
              />
            )}

            {/* Progress dots */}
            <div className="flex gap-1.5">
              {(['notice', 'explain', 'fix_attempt', 'transfer'] as ReflectionGateState[]).map(s => (
                <div
                  key={s}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    s === state ? 'bg-indigo-500' : 'bg-indigo-200'
                  }`}
                />
              ))}
            </div>

            {/* Advance button */}
            <Button
              className="min-h-12 w-full rounded-2xl text-base font-bold shadow-lg"
              onClick={() => {
                if (showInput && note.trim()) onCaptureNote?.(note);
                onAdvance(next);
              }}
            >
              {state === 'transfer'
                ? tUI('continueButton', lang)
                : tUI('reflectButton', lang) + ' →'}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

