import type { ClockMasterTimeModel as TimeModel } from '../../types/core';
import { normalizeHours24, normalizeMinutes, toDisplayHour } from '../../clock/timeMath';

const HOUR_WORDS: Record<number, string> = { 1: 'eins', 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs', 7: 'sieben', 8: 'acht', 9: 'neun', 10: 'zehn', 11: 'elf', 12: 'zwölf' };
function hourWordForOclock(displayHour: number): string { return displayHour === 1 ? 'ein' : HOUR_WORDS[displayHour]; }
const MINUTE_WORDS: Record<number, string> = { 1: 'eins', 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs', 7: 'sieben', 8: 'acht', 9: 'neun', 10: 'zehn', 11: 'elf', 12: 'zwölf', 13: 'dreizehn', 14: 'vierzehn', 15: 'Viertel', 16: 'sechzehn', 17: 'siebzehn', 18: 'achtzehn', 19: 'neunzehn', 20: 'zwanzig', 21: 'einundzwanzig', 22: 'zweiundzwanzig', 23: 'dreiundzwanzig', 24: 'vierundzwanzig', 25: 'fünfundzwanzig', 26: 'sechsundzwanzig', 27: 'siebenundzwanzig', 28: 'achtundzwanzig', 29: 'neunundzwanzig', 30: 'halb' };
function minuteWord(minutes: number): string { const normalized = normalizeMinutes(minutes); return MINUTE_WORDS[normalized] ?? String(normalized); }
export function generateGermanPhrases(time: TimeModel): { conversational: string; numeric: string } {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const displayHour = toDisplayHour(hours);
  if (minutes === 0) return { conversational: `${hourWordForOclock(displayHour)} Uhr`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 15) return { conversational: `Viertel nach ${HOUR_WORDS[displayHour]}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 30) return { conversational: `halb ${HOUR_WORDS[toDisplayHour(hours + 1)]}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 45) return { conversational: `Viertel vor ${HOUR_WORDS[toDisplayHour(hours + 1)]}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes < 30) return { conversational: `${minuteWord(minutes)} nach ${HOUR_WORDS[displayHour]}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  const nextHour = toDisplayHour(hours + 1);
  return { conversational: `${minuteWord(60 - minutes)} vor ${HOUR_WORDS[nextHour]}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
}
export const deClockPack = { locale: 'de', phraseTime: (time: TimeModel) => generateGermanPhrases(time).conversational, ui: { title: 'Clock Master' } };
