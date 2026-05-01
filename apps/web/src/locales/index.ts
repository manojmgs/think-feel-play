import { common as commonEn } from './en/common';
import { game as gameEn } from './en/game';
import { admin as adminEn } from './en/admin';
import { yoga as yogaEn } from './en/yoga';

import { common as commonEs } from './es/common';
import { game as gameEs } from './es/game';
import { admin as adminEs } from './es/admin';
import { yoga as yogaEs } from './es/yoga';

import { common as commonHi } from './hi/common';
import { game as gameHi } from './hi/game';
import { admin as adminHi } from './hi/admin';
import { yoga as yogaHi } from './hi/yoga';

import { common as commonAr } from './ar/common';
import { game as gameAr } from './ar/game';
import { admin as adminAr } from './ar/admin';
import { yoga as yogaAr } from './ar/yoga';

import { common as commonDe } from './de/common';
import { game as gameDe } from './de/game';
import { admin as adminDe } from './de/admin';
import { yoga as yogaDe } from './de/yoga';
import { common as commonFr } from './fr/common';
import { game as gameFr } from './fr/game';
import { admin as adminFr } from './fr/admin';
import { yoga as yogaFr } from './fr/yoga';

import { SupportedLanguage } from '@/contexts/i18n';

export const translations: Record<SupportedLanguage, {
  common: typeof commonEn;
  // Use unknown instead of any to satisfy lint rules while allowing flexible game shapes
  game: Record<string, unknown>;
  admin: typeof adminEn;
}> = {
  en: { common: commonEn, game: { ...gameEn, yoga: yogaEn }, admin: adminEn },
  es: { common: commonEs, game: { ...gameEs, yoga: yogaEs }, admin: adminEs },
  de: { common: commonDe, game: { ...gameDe, yoga: yogaDe }, admin: adminDe },
  hi: { common: commonHi, game: { ...gameHi, yoga: yogaHi }, admin: adminHi },
  ar: { common: commonAr, game: { ...gameAr, yoga: yogaAr }, admin: adminAr },
  fr: { common: commonFr, game: { ...gameFr, yoga: yogaFr }, admin: adminFr },
};
