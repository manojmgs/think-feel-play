import type { ClockMasterTimeModel as TimeModel } from '../../types/core';
import { normalizeHours24, normalizeMinutes, toDisplayHour } from '../../clock/timeMath';

const HOUR_WORDS: Record<number, string> = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  11: 'eleven',
  12: 'twelve',
};

const SPECIAL: Record<number, string> = {
  0: "o'clock",
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  11: 'eleven',
  12: 'twelve',
  13: 'thirteen',
  14: 'fourteen',
  15: 'quarter',
  16: 'sixteen',
  17: 'seventeen',
  18: 'eighteen',
  19: 'nineteen',
  20: 'twenty',
  21: 'twenty-one',
  22: 'twenty-two',
  23: 'twenty-three',
  24: 'twenty-four',
  25: 'twenty-five',
  26: 'twenty-six',
  27: 'twenty-seven',
  28: 'twenty-eight',
  29: 'twenty-nine',
  30: 'half',
};

function minuteWord(minutes: number): string {
  const normalized = normalizeMinutes(minutes);
  if (SPECIAL[normalized]) return SPECIAL[normalized];
  return String(normalized);
}

export function generateEnglishPhrases(time: TimeModel): { conversational: string; numeric: string } {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const displayHour = toDisplayHour(hours);
  const hourWord = HOUR_WORDS[displayHour];

  if (minutes === 0) {
    return { conversational: `${hourWord} o'clock`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  }

  if (minutes === 15) {
    return { conversational: `quarter past ${hourWord}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  }

  if (minutes === 30) {
    return { conversational: `half past ${hourWord}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  }

  if (minutes < 30) {
    return { conversational: `${minuteWord(minutes)} past ${hourWord}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  }

  const nextHour = toDisplayHour(hours + 1);
  return { conversational: `${minuteWord(60 - minutes)} to ${HOUR_WORDS[nextHour]}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
}

export const enClockPack = {
  locale: 'en',
  phraseTime(time: TimeModel): string {
    return generateEnglishPhrases(time).conversational;
  },
  ui: {
    title: 'Clock Master',
  },
};
