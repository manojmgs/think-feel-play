/**
 * Clock Master — Arabic Time Phrase Generator (timePhrasing.ar.ts)
 *
 * Generates conversational and numeric Arabic time phrases.
 * Uses Modern Standard Arabic (MSA) conventions.
 */
import type { TimeModel } from '../types/core';
import { normalizeHours24, normalizeMinutes, toDisplayHour } from '../clock/timeMath';

const HOUR_WORDS: Record<number, string> = {
  1: 'الواحدة',
  2: 'الثانية',
  3: 'الثالثة',
  4: 'الرابعة',
  5: 'الخامسة',
  6: 'السادسة',
  7: 'السابعة',
  8: 'الثامنة',
  9: 'التاسعة',
  10: 'العاشرة',
  11: 'الحادية عشرة',
  12: 'الثانية عشرة',
};

const MINUTE_WORDS: Record<number, string> = {
  1: 'واحدة', 2: 'اثنتان', 3: 'ثلاث', 4: 'أربع', 5: 'خمس',
  6: 'ست', 7: 'سبع', 8: 'ثمان', 9: 'تسع', 10: 'عشر',
  11: 'إحدى عشرة', 12: 'اثنتا عشرة', 13: 'ثلاث عشرة', 14: 'أربع عشرة',
  15: 'ربع', // quarter
  16: 'ست عشرة', 17: 'سبع عشرة', 18: 'ثمان عشرة', 19: 'تسع عشرة',
  20: 'عشرون', 21: 'واحد وعشرون', 22: 'اثنان وعشرون',
  23: 'ثلاث وعشرون', 24: 'أربع وعشرون', 25: 'خمس وعشرون',
  26: 'ست وعشرون', 27: 'سبع وعشرون', 28: 'ثمان وعشرون', 29: 'تسع وعشرون',
  30: 'نصف', // half
};

function minuteWord(minutes: number): string {
  const normalized = normalizeMinutes(minutes);
  if (MINUTE_WORDS[normalized]) return MINUTE_WORDS[normalized];
  return String(normalized);
}

/**
 * Generate Arabic time phrases.
 *
 * Arabic conventions (MSA):
 * - :00 → "الساعة X" (as-sā'a X)
 * - :15 → "X و ربع" (X wa rub')
 * - :30 → "X و نصف" (X wa niṣf)
 * - :45 → "X+1 إلا ربع" (X+1 illā rub')
 * - Other minutes (≤30): "X و Y دقيقة" (X wa Y daqīqa)
 * - Other minutes (>30): "X+1 إلا Y دقيقة" (X+1 illā Y daqīqa)
 */
export function generateArabicPhrases(time: TimeModel): {
  conversational: string;
  numeric: string;
} {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const displayHour = toDisplayHour(hours);
  const hourWord = HOUR_WORDS[displayHour];

  if (minutes === 0) {
    return {
      conversational: `الساعة ${hourWord}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 15) {
    return {
      conversational: `${hourWord} و ربع`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 30) {
    return {
      conversational: `${hourWord} و نصف`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 45) {
    const nextHour = toDisplayHour(hours + 1);
    return {
      conversational: `${HOUR_WORDS[nextHour]} إلا ربع`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes < 30) {
    return {
      conversational: `${hourWord} و ${minuteWord(minutes)} دقيقة`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  // minutes > 30 → "X+1 إلا Y دقيقة"
  const nextHour = toDisplayHour(hours + 1);
  const remaining = 60 - minutes;
  return {
    conversational: `${HOUR_WORDS[nextHour]} إلا ${minuteWord(remaining)} دقيقة`,
    numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
  };
}

