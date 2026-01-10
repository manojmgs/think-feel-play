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

import { SupportedLanguage } from '@/contexts/i18n';

export const translations: Record<SupportedLanguage, {
  common: typeof commonEn;
  game: typeof gameEn & { yoga?: typeof yogaEn };
  admin: typeof adminEn;
}> = {
  en: { common: commonEn, game: { ...gameEn, yoga: yogaEn }, admin: adminEn },
  es: { common: commonEs, game: { ...gameEs, yoga: yogaEs }, admin: adminEs },
  hi: { common: commonHi, game: { ...gameHi, yoga: yogaHi }, admin: adminHi },
  ar: { common: commonAr, game: { ...gameAr, yoga: yogaAr }, admin: adminAr },
};
