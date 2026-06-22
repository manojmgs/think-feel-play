import type { ClockMasterTimeModel, ClockMasterUiLanguage as LocaleCode } from '../types/core';
import { arClockPack } from './packs/ar';
import { deClockPack } from './packs/de';
import { enClockPack } from './packs/en';
import { esClockPack } from './packs/es';
import { hiClockPack } from './packs/hi';

export interface ClockLanguagePack {
  readonly locale: LocaleCode;
  phraseTime(time: ClockMasterTimeModel): string;
  parseTime?(input: string): ClockMasterTimeModel | null;
  readonly ui: {
    readonly title: string;
  };
}

const PACKS: Record<string, ClockLanguagePack> = {
  en: enClockPack,
  es: esClockPack,
  ar: arClockPack,
  de: deClockPack,
  hi: hiClockPack,
};

function normalizeLocale(locale: string): string {
  return locale.trim().toLowerCase();
}

export function getClockPack(locale: string): ClockLanguagePack {
  const normalized = normalizeLocale(locale);
  const direct = PACKS[normalized];
  if (direct) return direct;

  const baseLocale = normalized.split('-')[0] ?? 'en';
  return PACKS[baseLocale] ?? PACKS.en;
}
