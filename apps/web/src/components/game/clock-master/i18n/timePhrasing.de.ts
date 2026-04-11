/**
 * Clock Master — German Time Phrase Generator (timePhrasing.de.ts)
 *
 * Generates conversational and numeric German time phrases.
 * Uses standard Hochdeutsch conventions.
 */
import type { TimeModel } from '../types/core';
import { normalizeHours24, normalizeMinutes, toDisplayHour } from '../clock/timeMath';

const HOUR_WORDS: Record<number, string> = {
  1: 'eins',
  2: 'zwei',
  3: 'drei',
  4: 'vier',
  5: 'fünf',
  6: 'sechs',
  7: 'sieben',
  8: 'acht',
  9: 'neun',
  10: 'zehn',
  11: 'elf',
  12: 'zwölf',
};

/** Special: when used in "es ist ein Uhr" (1 o'clock), "eins" becomes "ein". */
function hourWordForOclock(displayHour: number): string {
  if (displayHour === 1) return 'ein';
  return HOUR_WORDS[displayHour];
}

const MINUTE_WORDS: Record<number, string> = {
  1: 'eins', 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf',
  6: 'sechs', 7: 'sieben', 8: 'acht', 9: 'neun', 10: 'zehn',
  11: 'elf', 12: 'zwölf', 13: 'dreizehn', 14: 'vierzehn',
  15: 'Viertel', // quarter
  16: 'sechzehn', 17: 'siebzehn', 18: 'achtzehn', 19: 'neunzehn',
  20: 'zwanzig', 21: 'einundzwanzig', 22: 'zweiundzwanzig',
  23: 'dreiundzwanzig', 24: 'vierundzwanzig', 25: 'fünfundzwanzig',
  26: 'sechsundzwanzig', 27: 'siebenundzwanzig', 28: 'achtundzwanzig',
  29: 'neunundzwanzig',
  30: 'halb', // half
};

function minuteWord(minutes: number): string {
  const normalized = normalizeMinutes(minutes);
  if (MINUTE_WORDS[normalized]) return MINUTE_WORDS[normalized];
  return String(normalized);
}

/**
 * Generate German time phrases (Hochdeutsch).
 *
 * German conventions:
 * - :00 → "X Uhr" (ein Uhr for 1)
 * - :15 → "Viertel nach X"
 * - :30 → "halb X+1" (half to the next hour — this is the tricky German rule!)
 * - :45 → "Viertel vor X+1"
 * - minutes ≤ 30: "Y nach X"
 * - minutes > 30: "Y vor X+1"
 */
export function generateGermanPhrases(time: TimeModel): {
  conversational: string;
  numeric: string;
} {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const displayHour = toDisplayHour(hours);

  if (minutes === 0) {
    return {
      conversational: `${hourWordForOclock(displayHour)} Uhr`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 15) {
    return {
      conversational: `Viertel nach ${HOUR_WORDS[displayHour]}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 30) {
    // Key German rule: "halb X+1" — half to the NEXT hour
    const nextHour = toDisplayHour(hours + 1);
    return {
      conversational: `halb ${HOUR_WORDS[nextHour]}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 45) {
    const nextHour = toDisplayHour(hours + 1);
    return {
      conversational: `Viertel vor ${HOUR_WORDS[nextHour]}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes < 30) {
    return {
      conversational: `${minuteWord(minutes)} nach ${HOUR_WORDS[displayHour]}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  // minutes > 30 → "Y vor X+1"
  const nextHour = toDisplayHour(hours + 1);
  const remaining = 60 - minutes;
  return {
    conversational: `${minuteWord(remaining)} vor ${HOUR_WORDS[nextHour]}`,
    numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
  };
}

