import { formatTime12, formatTime24 } from '../clock/timeMath';
import type { HoraQuestion } from '../types/core';

function createId(level: number): string {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);

  return `hora-L${level}-${random}`;
}

export function questionFactory(input: Omit<HoraQuestion, 'id' | 'display'> & { id?: string }): HoraQuestion {
  if (input.level === undefined || input.level < 0 || input.level > 9) {
    throw new Error(`Hora question must have a valid level (0–9). Received: ${String(input.level)}`);
  }

  if (!input.localizedPrompt?.en || !input.localizedPrompt?.hi) {
    throw new Error('Hora question must include both English and Hindi prompts.');
  }

  if ((input.interactionType === 'DRAG_CLOCK' || input.interactionType === 'MATCH') && !input.canonicalTime) {
    throw new Error(`Hora question ${input.id ?? '(new)'} requires canonicalTime for interaction ${input.interactionType}.`);
  }

  const canonicalTime = input.canonicalTime ?? { hours: 0, minutes: 0, seconds: 0 };

  return {
    ...input,
    id: input.id ?? createId(input.level),
    display: {
      digital12: formatTime12(canonicalTime),
      digital24: formatTime24(canonicalTime),
    },
  };
}

