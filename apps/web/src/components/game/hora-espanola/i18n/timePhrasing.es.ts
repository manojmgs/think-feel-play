import type { TimeModel } from '../types/core';
import { normalizeHours24, normalizeMinutes } from '../clock/timeMath';

const HOUR_WORDS: Record<number, string> = {
  0: 'doce',
  1: 'una',
  2: 'dos',
  3: 'tres',
  4: 'cuatro',
  5: 'cinco',
  6: 'seis',
  7: 'siete',
  8: 'ocho',
  9: 'nueve',
  10: 'diez',
  11: 'once',
  12: 'doce',
};

const MINUTE_SPECIAL: Record<number, string> = {
  0: 'cero',
  1: 'uno',
  2: 'dos',
  3: 'tres',
  4: 'cuatro',
  5: 'cinco',
  6: 'seis',
  7: 'siete',
  8: 'ocho',
  9: 'nueve',
  10: 'diez',
  11: 'once',
  12: 'doce',
  13: 'trece',
  14: 'catorce',
  15: 'quince',
  16: 'dieciséis',
  17: 'diecisiete',
  18: 'dieciocho',
  19: 'diecinueve',
  20: 'veinte',
  21: 'veintiuno',
  22: 'veintidós',
  23: 'veintitrés',
  24: 'veinticuatro',
  25: 'veinticinco',
  26: 'veintiséis',
  27: 'veintisiete',
  28: 'veintiocho',
  29: 'veintinueve',
};

const TENS: Record<number, string> = {
  30: 'treinta',
  40: 'cuarenta',
  50: 'cincuenta',
};

export function minuteNumberToSpanish(minutes: number): string {
  const normalized = normalizeMinutes(minutes);
  if (normalized in MINUTE_SPECIAL) {
    return MINUTE_SPECIAL[normalized];
  }

  const tens = Math.floor(normalized / 10) * 10;
  const units = normalized % 10;
  const tensWord = TENS[tens] || String(normalized);
  return units === 0 ? tensWord : `${tensWord} y ${MINUTE_SPECIAL[units]}`;
}

function hourNumberToSpanish(hours24: number): string {
  const normalized12 = normalizeHours24(hours24) % 12;
  return HOUR_WORDS[normalized12];
}

function getArticle(hours24: number): string {
  return normalizeHours24(hours24) % 12 === 1 ? 'Es la' : 'Son las';
}

function getNumericArticle(hours24: number): string {
  return normalizeHours24(hours24) % 12 === 1 ? 'La' : 'Las';
}

export function generateSpanishPhrases(time: TimeModel): {
  conversational: string;
  numeric: string;
} {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const hourWord = hourNumberToSpanish(hours);

  if (minutes === 0) {
    return {
      conversational: `${getArticle(hours)} ${hourWord}`,
      numeric: `${getNumericArticle(hours)} ${hourWord}`,
    };
  }

  if (minutes === 15) {
    return {
      conversational: `${getArticle(hours)} ${hourWord} y cuarto`,
      numeric: `${getNumericArticle(hours)} ${hourWord} y quince`,
    };
  }

  if (minutes === 30) {
    return {
      conversational: `${getArticle(hours)} ${hourWord} y media`,
      numeric: `${getNumericArticle(hours)} ${hourWord} y treinta`,
    };
  }

  if (minutes < 30) {
    return {
      conversational: `${getArticle(hours)} ${hourWord} y ${minuteNumberToSpanish(minutes)}`,
      numeric: `${getNumericArticle(hours)} ${hourWord} y ${minuteNumberToSpanish(minutes)}`,
    };
  }

  const nextHour = (hours + 1) % 12;
  const remaining = 60 - minutes;
  const nextHourWord = HOUR_WORDS[nextHour];
  const lessPhrase = remaining === 15 ? 'cuarto' : minuteNumberToSpanish(remaining);

  return {
    conversational: `${getArticle(nextHour)} ${nextHourWord} menos ${lessPhrase}`,
    numeric: `${getNumericArticle(hours)} ${hourWord} y ${minuteNumberToSpanish(minutes)}`,
  };
}

