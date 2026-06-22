/**
 * useModuleReflection — Reflection hook for modules.
 *
 * Modules call `checkReflection()` after each answer.
 * The hook evaluates reflection triggers and signals the runtime
 * when a reflection gate should activate.
 *
 * Modules configure WHEN reflections trigger (via ModuleRuntimeConfig).
 * The runtime handles HOW reflections are delivered.
 *
 * @example
 * function MyGame() {
 *   const reflection = useModuleReflection({
 *     afterConsecutiveLow: 3,
 *     atSessionEnd: true,
 *   });
 *
 *   const handleAnswer = (qualityRank: number) => {
 *     reflection.recordAnswer(qualityRank);
 *     if (reflection.shouldReflect) {
 *       // Runtime will show reflection UI
 *     }
 *   };
 * }
 */

import { useCallback, useRef, useState } from 'react';
import type { ReflectionTrigger } from '../types';
import { shouldTriggerReflection, type ReflectionTriggerContext } from '../ReflectionRuntime';

export interface UseModuleReflectionReturn {
  /** Whether a reflection gate should trigger NOW. */
  readonly shouldReflect: boolean;
  /** Number of consecutive low-quality answers. */
  readonly consecutiveLow: number;
  /** Record an answer quality (0-3). Updates consecutive counter. */
  recordAnswer: (qualityRank: number) => void;
  /** Fire a custom event that may trigger reflection. */
  fireEvent: (eventName: string) => void;
  /** Reset the reflection state (after reflection completes). */
  reset: () => void;
  /** Check reflection at session end. */
  checkSessionEnd: (totalQuestions: number) => boolean;
}

export function useModuleReflection(config: ReflectionTrigger): UseModuleReflectionReturn {
  const [shouldReflect, setShouldReflect] = useState(false);
  const consecutiveLowRef = useRef(0);
  const questionIndexRef = useRef(0);
  const eventsRef = useRef<string[]>([]);
  const [consecutiveLow, setConsecutiveLow] = useState(0);

  const checkTrigger = useCallback((totalQuestions: number = 10, isEnd: boolean = false) => {
    const context: ReflectionTriggerContext = {
      consecutiveLowQuality: consecutiveLowRef.current,
      currentQuestionIndex: questionIndexRef.current,
      totalQuestions,
      isSessionEnd: isEnd,
      firedEvents: eventsRef.current,
    };

    const result = shouldTriggerReflection(config, context);
    setShouldReflect(result);
    return result;
  }, [config]);

  const recordAnswer = useCallback((qualityRank: number) => {
    questionIndexRef.current += 1;

    if (qualityRank <= 1) {
      consecutiveLowRef.current += 1;
    } else {
      consecutiveLowRef.current = 0;
    }
    setConsecutiveLow(consecutiveLowRef.current);

    checkTrigger();
  }, [checkTrigger]);

  const fireEvent = useCallback((eventName: string) => {
    eventsRef.current = [...eventsRef.current, eventName];
    checkTrigger();
  }, [checkTrigger]);

  const reset = useCallback(() => {
    consecutiveLowRef.current = 0;
    setConsecutiveLow(0);
    setShouldReflect(false);
    eventsRef.current = [];
  }, []);

  const checkSessionEnd = useCallback((totalQuestions: number): boolean => {
    return checkTrigger(totalQuestions, true);
  }, [checkTrigger]);

  return {
    shouldReflect,
    consecutiveLow,
    recordAnswer,
    fireEvent,
    reset,
    checkSessionEnd,
  };
}
