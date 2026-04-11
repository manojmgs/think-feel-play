/**
 * Clock Master — World Clock Data
 *
 * City timezone data, ported from clock-quest/engine/clockData.ts.
 * Used by level 10-12 generators for timezone/DST questions.
 * Pure data — no React dependencies.
 */

import type { LocalizedText } from '../../types/core';

export interface CityTimeZone {
  readonly id: string;
  readonly name: LocalizedText;
  readonly country: string;
  readonly utcOffset: number;
  readonly observesDST: boolean;
  readonly dstOffset?: number;
  readonly hemisphere: 'north' | 'south' | 'equator';
  readonly emoji: string;
}

export const CITIES: readonly CityTimeZone[] = [
  // North America
  { id: 'nyc', name: { en: 'New York', es: 'Nueva York', hi: 'न्यूयॉर्क', ar: 'نيويورك', de: 'New York' }, country: 'USA', utcOffset: -5, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🗽' },
  { id: 'la', name: { en: 'Los Angeles', es: 'Los Ángeles', hi: 'लॉस एंजिल्स', ar: 'لوس أنجلوس', de: 'Los Angeles' }, country: 'USA', utcOffset: -8, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🌴' },
  { id: 'chicago', name: { en: 'Chicago', es: 'Chicago', hi: 'शिकागो', ar: 'شيكاغو', de: 'Chicago' }, country: 'USA', utcOffset: -6, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🌆' },
  // Europe
  { id: 'london', name: { en: 'London', es: 'Londres', hi: 'लंदन', ar: 'لندن', de: 'London' }, country: 'UK', utcOffset: 0, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🏰' },
  { id: 'paris', name: { en: 'Paris', es: 'París', hi: 'पेरिस', ar: 'باريس', de: 'Paris' }, country: 'France', utcOffset: 1, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🗼' },
  { id: 'berlin', name: { en: 'Berlin', es: 'Berlín', hi: 'बर्लिन', ar: 'برلين', de: 'Berlin' }, country: 'Germany', utcOffset: 1, observesDST: true, dstOffset: 1, hemisphere: 'north', emoji: '🏛️' },
  { id: 'moscow', name: { en: 'Moscow', es: 'Moscú', hi: 'मॉस्को', ar: 'موسكو', de: 'Moskau' }, country: 'Russia', utcOffset: 3, observesDST: false, hemisphere: 'north', emoji: '⛪' },
  // Asia
  { id: 'delhi', name: { en: 'New Delhi', es: 'Nueva Delhi', hi: 'नई दिल्ली', ar: 'نيودلهي', de: 'Neu-Delhi' }, country: 'India', utcOffset: 5.5, observesDST: false, hemisphere: 'north', emoji: '🕌' },
  { id: 'mumbai', name: { en: 'Mumbai', es: 'Bombay', hi: 'मुंबई', ar: 'مومباي', de: 'Mumbai' }, country: 'India', utcOffset: 5.5, observesDST: false, hemisphere: 'north', emoji: '🏙️' },
  { id: 'tokyo', name: { en: 'Tokyo', es: 'Tokio', hi: 'टोक्यो', ar: 'طوكيو', de: 'Tokio' }, country: 'Japan', utcOffset: 9, observesDST: false, hemisphere: 'north', emoji: '🗾' },
  { id: 'beijing', name: { en: 'Beijing', es: 'Pekín', hi: 'बीजिंग', ar: 'بكين', de: 'Peking' }, country: 'China', utcOffset: 8, observesDST: false, hemisphere: 'north', emoji: '🏯' },
  { id: 'singapore', name: { en: 'Singapore', es: 'Singapur', hi: 'सिंगापुर', ar: 'سنغافورة', de: 'Singapur' }, country: 'Singapore', utcOffset: 8, observesDST: false, hemisphere: 'equator', emoji: '🌃' },
  { id: 'dubai', name: { en: 'Dubai', es: 'Dubái', hi: 'दुबई', ar: 'دبي', de: 'Dubai' }, country: 'UAE', utcOffset: 4, observesDST: false, hemisphere: 'north', emoji: '🏜️' },
  // Australia & Oceania
  { id: 'sydney', name: { en: 'Sydney', es: 'Sídney', hi: 'सिडनी', ar: 'سيدني', de: 'Sydney' }, country: 'Australia', utcOffset: 10, observesDST: true, dstOffset: 1, hemisphere: 'south', emoji: '🦘' },
  { id: 'melbourne', name: { en: 'Melbourne', es: 'Melbourne', hi: 'मेलबर्न', ar: 'ملبورن', de: 'Melbourne' }, country: 'Australia', utcOffset: 10, observesDST: true, dstOffset: 1, hemisphere: 'south', emoji: '🐨' },
  { id: 'auckland', name: { en: 'Auckland', es: 'Auckland', hi: 'ऑकलैंड', ar: 'أوكلاند', de: 'Auckland' }, country: 'New Zealand', utcOffset: 12, observesDST: true, dstOffset: 1, hemisphere: 'south', emoji: '🥝' },
  // South America
  { id: 'saopaulo', name: { en: 'São Paulo', es: 'São Paulo', hi: 'साओ पाउलो', ar: 'ساو باولو', de: 'São Paulo' }, country: 'Brazil', utcOffset: -3, observesDST: false, hemisphere: 'south', emoji: '🌴' },
  { id: 'buenosaires', name: { en: 'Buenos Aires', es: 'Buenos Aires', hi: 'ब्यूनस आयर्स', ar: 'بوينس آيرس', de: 'Buenos Aires' }, country: 'Argentina', utcOffset: -3, observesDST: false, hemisphere: 'south', emoji: '💃' },
  // Africa
  { id: 'cairo', name: { en: 'Cairo', es: 'El Cairo', hi: 'काहिरा', ar: 'القاهرة', de: 'Kairo' }, country: 'Egypt', utcOffset: 2, observesDST: false, hemisphere: 'north', emoji: '🏛️' },
  { id: 'johannesburg', name: { en: 'Johannesburg', es: 'Johannesburgo', hi: 'जोहानसबर्ग', ar: 'جوهانسبرغ', de: 'Johannesburg' }, country: 'South Africa', utcOffset: 2, observesDST: false, hemisphere: 'south', emoji: '🦁' },
];

/** Resolve city name to a simple string for a given language */
export function getCityName(city: CityTimeZone, lang: string): string {
  const names = city.name as unknown as Record<string, string | undefined>;
  return names[lang] ?? city.name.en;
}

