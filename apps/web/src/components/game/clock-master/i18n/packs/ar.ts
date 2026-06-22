import type { ClockMasterTimeModel as TimeModel } from '../../types/core';
import { normalizeHours24, normalizeMinutes, toDisplayHour } from '../../clock/timeMath';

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
  15: 'ربع',
  16: 'ست عشرة', 17: 'سبع عشرة', 18: 'ثمان عشرة', 19: 'تسع عشرة',
  20: 'عشرون', 21: 'واحد وعشرون', 22: 'اثنان وعشرون',
  23: 'ثلاث وعشرون', 24: 'أربع وعشرون', 25: 'خمس وعشرون',
  26: 'ست وعشرون', 27: 'سبع وعشرون', 28: 'ثمان وعشرون', 29: 'تسع وعشرون',
  30: 'نصف',
};

function minuteWord(minutes: number): string {
  const normalized = normalizeMinutes(minutes);
  if (MINUTE_WORDS[normalized]) return MINUTE_WORDS[normalized];
  return String(normalized);
}

export function generateArabicPhrases(time: TimeModel): { conversational: string; numeric: string } {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const displayHour = toDisplayHour(hours);
  const hourWord = HOUR_WORDS[displayHour];

  if (minutes === 0) return { conversational: `الساعة ${hourWord}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 15) return { conversational: `${hourWord} و ربع`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 30) return { conversational: `${hourWord} و نصف`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 45) {
    const nextHour = toDisplayHour(hours + 1);
    return { conversational: `${HOUR_WORDS[nextHour]} إلا ربع`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  }
  if (minutes < 30) return { conversational: `${hourWord} و ${minuteWord(minutes)} دقيقة`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  const nextHour = toDisplayHour(hours + 1);
  const remaining = 60 - minutes;
  return { conversational: `${HOUR_WORDS[nextHour]} إلا ${minuteWord(remaining)} دقيقة`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
}

export const arClockPack = { locale: 'ar', phraseTime: (time: TimeModel) => generateArabicPhrases(time).conversational, ui: { title: 'Clock Master' } };
