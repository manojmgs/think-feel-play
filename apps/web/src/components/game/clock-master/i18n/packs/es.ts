import type { ClockMasterTimeModel as TimeModel } from '../../types/core';
import { normalizeHours24, normalizeMinutes } from '../../clock/timeMath';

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

export function generateSpanishPhrases(time: TimeModel): { conversational: string; numeric: string } {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const hourWord = hourNumberToSpanish(hours);

  if (minutes === 0) {
    return { conversational: `${getArticle(hours)} ${hourWord}`, numeric: `${getNumericArticle(hours)} ${hourWord}` };
  }

  if (minutes === 15) {
    return { conversational: `${getArticle(hours)} ${hourWord} y cuarto`, numeric: `${getNumericArticle(hours)} ${hourWord} y quince` };
  }

  if (minutes === 30) {
    return { conversational: `${getArticle(hours)} ${hourWord} y media`, numeric: `${getNumericArticle(hours)} ${hourWord} y treinta` };
  }

  if (minutes < 30) {
    return { conversational: `${getArticle(hours)} ${hourWord} y ${minuteNumberToSpanish(minutes)}`, numeric: `${getNumericArticle(hours)} ${hourWord} y ${minuteNumberToSpanish(minutes)}` };
  }

  const nextHour = (hours + 1) % 12;
  const remaining = 60 - minutes;
  const nextHourWord = HOUR_WORDS[nextHour];
  const lessPhrase = remaining === 15 ? 'cuarto' : minuteNumberToSpanish(remaining);

  return { conversational: `${getArticle(nextHour)} ${nextHourWord} menos ${lessPhrase}`, numeric: `${getNumericArticle(hours)} ${hourWord} y ${minuteNumberToSpanish(minutes)}` };
}

function normalizePhrase(phrase: string): string {
  return phrase
    .trim()
    .toLowerCase()
    .replace(/[¡!¿?.,]/g, '')
    .replace(/\s+/g, ' ');
}

function parseHour(word: string): number | null {
  return ({ una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 0 } as Record<string, number>)[word] ?? null;
}

function parseMinute(words: string): number | null {
  const lookup: Record<string, number> = {
    cero: 0,
    uno: 1,
    dos: 2,
    tres: 3,
    cuatro: 4,
    cinco: 5,
    seis: 6,
    siete: 7,
    ocho: 8,
    nueve: 9,
    diez: 10,
    once: 11,
    doce: 12,
    trece: 13,
    catorce: 14,
    quince: 15,
    cuarto: 15,
    dieciseis: 16,
    'dieciséis': 16,
    diecisiete: 17,
    dieciocho: 18,
    diecinueve: 19,
    veinte: 20,
    veintiuno: 21,
    veintidos: 22,
    'veintidós': 22,
    veintitres: 23,
    'veintitrés': 23,
    veinticuatro: 24,
    veinticinco: 25,
    veintiseis: 26,
    'veintiséis': 26,
    veintisiete: 27,
    veintiocho: 28,
    veintinueve: 29,
    treinta: 30,
    'treinta y uno': 31,
    'treinta y dos': 32,
    'treinta y tres': 33,
    'treinta y cuatro': 34,
    'treinta y cinco': 35,
    'treinta y seis': 36,
    'treinta y siete': 37,
    'treinta y ocho': 38,
    'treinta y nueve': 39,
    cuarenta: 40,
    'cuarenta y uno': 41,
    'cuarenta y dos': 42,
    'cuarenta y tres': 43,
    'cuarenta y cuatro': 44,
    'cuarenta y cinco': 45,
    'cuarenta y seis': 46,
    'cuarenta y siete': 47,
    'cuarenta y ocho': 48,
    'cuarenta y nueve': 49,
    cincuenta: 50,
    'cincuenta y uno': 51,
    'cincuenta y dos': 52,
    'cincuenta y tres': 53,
    'cincuenta y cuatro': 54,
    'cincuenta y cinco': 55,
    'cincuenta y seis': 56,
    'cincuenta y siete': 57,
    'cincuenta y ocho': 58,
    'cincuenta y nueve': 59,
    media: 30,
  };

  return lookup[words] ?? null;
}

export function parseSpanishTimePhrase(phrase: string): TimeModel | null {
  const normalized = normalizePhrase(phrase)
    .replace(/^son las /, '')
    .replace(/^es la /, '')
    .replace(/^las /, '')
    .replace(/^la /, '');

  if (!normalized) return null;

  if (!normalized.includes(' y ') && !normalized.includes(' menos ')) {
    const hour = parseHour(normalized);
    if (hour === null) return null;
    return { hours: hour, minutes: 0, seconds: 0 };
  }

  const menosParts = normalized.split(' menos ');
  if (menosParts.length === 2) {
    const [nextHourWord, minuteWords] = menosParts;
    const nextHour = parseHour(nextHourWord);
    const remaining = parseMinute(minuteWords);
    if (nextHour === null || remaining === null) return null;
    const hour = (nextHour + 11) % 12;
    return { hours: hour, minutes: 60 - remaining, seconds: 0 };
  }

  const yParts = normalized.split(' y ');
  if (yParts.length === 2) {
    const [hourWord, minuteWords] = yParts;
    const hour = parseHour(hourWord);
    const minute = parseMinute(minuteWords);
    if (hour === null || minute === null) return null;
    return { hours: hour, minutes: minute, seconds: 0 };
  }

  return null;
}

export const esClockPack = {
  locale: 'es',
  phraseTime(time: TimeModel): string {
    return generateSpanishPhrases(time).conversational;
  },
  parseTime(input: string): TimeModel | null {
    return parseSpanishTimePhrase(input);
  },
  ui: {
    title: 'Hora Española',
  },
};
