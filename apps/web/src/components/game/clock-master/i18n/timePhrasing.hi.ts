/**
 * Clock Master — Hindi Time Phrase Generator (timePhrasing.hi.ts)
 *
 * Generates conversational and numeric Hindi time phrases.
 * Follows the same interface as timePhrasing.en.ts / timePhrasing.es.ts.
 */
import type { TimeModel } from '../types/core';
import { normalizeHours24, normalizeMinutes, toDisplayHour } from '../clock/timeMath';

const HOUR_WORDS: Record<number, string> = {
  1: 'एक',
  2: 'दो',
  3: 'तीन',
  4: 'चार',
  5: 'पाँच',
  6: 'छह',
  7: 'सात',
  8: 'आठ',
  9: 'नौ',
  10: 'दस',
  11: 'ग्यारह',
  12: 'बारह',
};

const MINUTE_WORDS: Record<number, string> = {
  1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच',
  6: 'छह', 7: 'सात', 8: 'आठ', 9: 'नौ', 10: 'दस',
  11: 'ग्यारह', 12: 'बारह', 13: 'तेरह', 14: 'चौदह', 15: 'पंद्रह',
  16: 'सोलह', 17: 'सत्रह', 18: 'अठारह', 19: 'उन्नीस', 20: 'बीस',
  21: 'इक्कीस', 22: 'बाईस', 23: 'तेईस', 24: 'चौबीस', 25: 'पच्चीस',
  26: 'छब्बीस', 27: 'सत्ताईस', 28: 'अट्ठाईस', 29: 'उनतीस', 30: 'तीस',
};

function minuteWord(minutes: number): string {
  const normalized = normalizeMinutes(minutes);
  if (MINUTE_WORDS[normalized]) return MINUTE_WORDS[normalized];
  return String(normalized);
}

/**
 * Generate Hindi time phrases.
 *
 * Hindi conventions:
 * - :00 → "X बजे" (X baje)
 * - :15 → "सवा X" (savā X)
 * - :30 → "साढ़े X" (sāḍhe X) — except 1:30 = "डेढ़" (ḍeḍh), 2:30 = "ढाई" (ḍhāī)
 * - :45 → "पौने X+1" (paune X+1)
 * - Other minutes: "X बजकर Y मिनट" (X bajkar Y minute)
 */
export function generateHindiPhrases(time: TimeModel): {
  conversational: string;
  numeric: string;
} {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const displayHour = toDisplayHour(hours);
  const hourWord = HOUR_WORDS[displayHour];

  if (minutes === 0) {
    return {
      conversational: `${hourWord} बजे`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 15) {
    return {
      conversational: `सवा ${hourWord}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 30) {
    // Special cases for 1:30 and 2:30
    if (displayHour === 1) {
      return { conversational: 'डेढ़ बजे', numeric: `${displayHour}:30` };
    }
    if (displayHour === 2) {
      return { conversational: 'ढाई बजे', numeric: `${displayHour}:30` };
    }
    return {
      conversational: `साढ़े ${hourWord}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes === 45) {
    const nextHour = toDisplayHour(hours + 1);
    return {
      conversational: `पौने ${HOUR_WORDS[nextHour]}`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  if (minutes < 30) {
    return {
      conversational: `${hourWord} बजकर ${minuteWord(minutes)} मिनट`,
      numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
    };
  }

  // minutes > 30 → "X+1 बजने में Y मिनट" (Y minutes to X+1)
  const nextHour = toDisplayHour(hours + 1);
  const remaining = 60 - minutes;
  return {
    conversational: `${HOUR_WORDS[nextHour]} बजने में ${minuteWord(remaining)} मिनट`,
    numeric: `${displayHour}:${String(minutes).padStart(2, '0')}`,
  };
}

