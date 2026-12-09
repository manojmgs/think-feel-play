export const PILOT_CONFIG = {
  supportedLanguages: ['en', 'es'],
  worlds: ['flashcard', 'meaning-to-word', 'bee-cafe'],
  placementEnabled: false,
  showCefrBadges: false,
  showComingSoonWorlds: false,
  a1WordPoolId: 'languagebee-pilot-a1-en-es',
  a1ConceptIds: [
    'a1-greet-hello',
    'a1-greet-goodbye',
    'a1-greet-please',
    'a1-greet-thankyou',
    'a1-greet-sorry',
    'a1-greet-yes',
    'a1-greet-no',
    'a1-greet-goodmorning',
    'a1-class-book',
    'a1-class-pencil',
    'a1-class-school',
    'a1-class-teacher',
    'a1-class-chair',
    'a1-class-table',
    'a1-class-bag',
    'a1-class-pen',
    'a1-food-apple',
    'a1-food-banana',
    'a1-food-milk',
    'a1-food-water',
    'a1-food-bread',
    'a1-food-rice',
    'a1-food-egg',
    'a1-food-orange',
  ],
  sessionWordCount: 5,
  beeCafeStoryIds: ['SCHOOL_PENCIL_A1', 'CAFE_ORDER_A1'],
} as const;

export type PilotLanguage = (typeof PILOT_CONFIG.supportedLanguages)[number];
export type PilotWorld = (typeof PILOT_CONFIG.worlds)[number];
export type PilotStoryId = (typeof PILOT_CONFIG.beeCafeStoryIds)[number];

export function isPilotLanguage(value: string): value is PilotLanguage {
  return value === 'en' || value === 'es';
}

export function isPilotLanguagePair(
  targetLanguage: string,
  supportLanguage: string,
): targetLanguage is PilotLanguage {
  return isPilotLanguage(targetLanguage)
    && isPilotLanguage(supportLanguage)
    && targetLanguage !== supportLanguage;
}

export function isPilotWorld(value: string): value is PilotWorld {
  return PILOT_CONFIG.worlds.some(world => world === value);
}

export function getPilotSupportLanguage(target: PilotLanguage): PilotLanguage {
  return target === 'en' ? 'es' : 'en';
}

export function getPilotStoryId(completedSessions: number): PilotStoryId {
  const sessionIndex = Number.isFinite(completedSessions)
    ? Math.max(0, Math.floor(completedSessions))
    : 0;
  return PILOT_CONFIG.beeCafeStoryIds[sessionIndex % PILOT_CONFIG.beeCafeStoryIds.length];
}
