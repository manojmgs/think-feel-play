import type { TimeModel } from '../types/core';

const HOUR_LOOKUP: Record<string, number> = {
  una: 1,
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
  doce: 0,
};

const MINUTE_LOOKUP: Record<string, number> = {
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
  dieciséis: 16,
  diecisiete: 17,
  dieciocho: 18,
  diecinueve: 19,
  veinte: 20,
  veintiuno: 21,
  veintidos: 22,
  veintidós: 22,
  veintitres: 23,
  veintitrés: 23,
  veinticuatro: 24,
  veinticinco: 25,
  veintiseis: 26,
  veintiséis: 26,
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

function normalizePhrase(phrase: string): string {
  return phrase
    .trim()
    .toLowerCase()
    .replace(/[¡!¿?.,]/g, '')
    .replace(/\s+/g, ' ');
}

function parseHour(word: string): number | null {
  return HOUR_LOOKUP[word] ?? null;
}

function parseMinute(words: string): number | null {
  return MINUTE_LOOKUP[words] ?? null;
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

