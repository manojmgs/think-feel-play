import type { ClockMasterTimeModel as TimeModel } from '../../types/core';
import { normalizeHours24, normalizeMinutes, toDisplayHour } from '../../clock/timeMath';

const HOUR_WORDS: Record<number, string> = { 1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच', 6: 'छह', 7: 'सात', 8: 'आठ', 9: 'नौ', 10: 'दस', 11: 'ग्यारह', 12: 'बारह' };
const MINUTE_WORDS: Record<number, string> = { 1: 'एक', 2: 'दो', 3: 'तीन', 4: 'चार', 5: 'पाँच', 6: 'छह', 7: 'सात', 8: 'आठ', 9: 'नौ', 10: 'दस', 11: 'ग्यारह', 12: 'बारह', 13: 'तेरह', 14: 'चौदह', 15: 'पंद्रह', 16: 'सोलह', 17: 'सत्रह', 18: 'अठारह', 19: 'उन्नीस', 20: 'बीस', 21: 'इक्कीस', 22: 'बाईस', 23: 'तेईस', 24: 'चौबीस', 25: 'पच्चीस', 26: 'छब्बीस', 27: 'सत्ताईस', 28: 'अट्ठाईस', 29: 'उनतीस', 30: 'तीस' };
function minuteWord(minutes: number): string { const normalized = normalizeMinutes(minutes); return MINUTE_WORDS[normalized] ?? String(normalized); }
export function generateHindiPhrases(time: TimeModel): { conversational: string; numeric: string } {
  const hours = normalizeHours24(time.hours);
  const minutes = normalizeMinutes(time.minutes);
  const displayHour = toDisplayHour(hours);
  const hourWord = HOUR_WORDS[displayHour];
  if (minutes === 0) return { conversational: `${hourWord} बजे`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 15) return { conversational: `सवा ${hourWord}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes === 30) {
    if (displayHour === 1) return { conversational: 'डेढ़ बजे', numeric: `${displayHour}:30` };
    if (displayHour === 2) return { conversational: 'ढाई बजे', numeric: `${displayHour}:30` };
    return { conversational: `साढ़े ${hourWord}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  }
  if (minutes === 45) return { conversational: `पौने ${HOUR_WORDS[toDisplayHour(hours + 1)]}`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  if (minutes < 30) return { conversational: `${hourWord} बजकर ${minuteWord(minutes)} मिनट`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
  const nextHour = toDisplayHour(hours + 1);
  return { conversational: `${HOUR_WORDS[nextHour]} बजने में ${minuteWord(60 - minutes)} मिनट`, numeric: `${displayHour}:${String(minutes).padStart(2, '0')}` };
}
export const hiClockPack = { locale: 'hi', phraseTime: (time: TimeModel) => generateHindiPhrases(time).conversational, ui: { title: 'Clock Master' } };
