/**
 * useMissionIntro — orchestration for the Santa's Delivery opening cutscene.
 *
 * Owns: current line, auto-advance pacing, TTS for non-readers (3-7),
 * manual next/skip, and reduced-motion detection.
 *
 * Pacing rules:
 *   • Ages 3-7 (autoPlay): each line is spoken and auto-advances after `dwellMs`;
 *     the final line auto-completes so non-readers are never stranded.
 *   • Ages 8+: lines auto-advance for momentum, but the FINAL line waits for the
 *     "Start mission" tap — older players get agency, not a forced timer.
 *
 * @see cutsceneScript.ts
 * @see useSantaTTS (TTS gate by age)
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { tField } from '@pequemente/shared/types/localizedString';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSantaTTS } from './useSantaTTS';
import type { CutsceneScript } from '../engine/cutsceneScript';

interface UseMissionIntroParams {
  readonly script: CutsceneScript;
  readonly playerAge?: number;
  readonly onComplete: () => void;
}

interface UseMissionIntroResult {
  readonly lineIndex: number;
  readonly currentLine: string;
  readonly totalLines: number;
  readonly isLastLine: boolean;
  /** Advance to the next line, or complete the cutscene if on the last line. */
  readonly next: () => void;
  /** Abandon the cutscene immediately (cancels TTS). */
  readonly skip: () => void;
  readonly reducedMotion: boolean;
}

export function useMissionIntro({ script, playerAge, onComplete }: UseMissionIntroParams): UseMissionIntroResult {
  const { language } = useLanguage();
  const reducedMotion = useReducedMotion() ?? false;
  const { autoPlayEnabled, speak, cancel } = useSantaTTS(playerAge);
  const [lineIndex, setLineIndex] = useState(0);

  const totalLines = script.lines.length;
  const isLastLine = lineIndex >= totalLines - 1;
  const currentLine = useMemo(
    () => tField(script.lines[lineIndex], language),
    [script.lines, lineIndex, language],
  );

  const complete = useCallback(() => {
    cancel();
    onComplete();
  }, [cancel, onComplete]);

  const next = useCallback(() => {
    if (lineIndex >= totalLines - 1) {
      complete();
      return;
    }
    setLineIndex((i) => i + 1);
  }, [lineIndex, totalLines, complete]);

  const skip = useCallback(() => complete(), [complete]);

  // Speak the line for non-readers, and auto-advance after the dwell.
  useEffect(() => {
    if (autoPlayEnabled && currentLine) speak(currentLine);

    const onLast = lineIndex >= totalLines - 1;
    // Older players tap "Start" on the last line; non-readers auto-complete.
    if (onLast && !autoPlayEnabled) return;

    const timer = window.setTimeout(() => {
      if (onLast) complete();
      else setLineIndex((i) => i + 1);
    }, script.dwellMs);

    return () => window.clearTimeout(timer);
  }, [lineIndex, autoPlayEnabled, currentLine, speak, totalLines, complete, script.dwellMs]);

  return { lineIndex, currentLine, totalLines, isLastLine, next, skip, reducedMotion };
}
