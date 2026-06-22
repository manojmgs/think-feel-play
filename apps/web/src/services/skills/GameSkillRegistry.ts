import { GAME_DEFINITIONS, isValidGameId, type GameTypeId } from '@/config/skillsConfig';

export type CanonicalGameId = GameTypeId | string;

export interface GameSkillMapping {
  primarySubSkillIds: string[];
  secondarySubSkillIds: string[];
  allSubSkillIds: string[];
}

export interface GameDisplayInfo {
  gameId: CanonicalGameId;
  name: string;
  emoji: string;
  description?: string;
  category?: string;
  minAge?: number;
  maxAge?: number;
}

const FALLBACK_GAME_NAME: Record<string, { name: string; emoji: string; category?: string }> = {
  'clock-master': { name: 'Clock Master', emoji: '🕐🌍', category: 'life-skills' },
  'hora-espanola': { name: 'Clock Master', emoji: '🕐', category: 'life-skills' }, // legacy alias
  // LanguageBee game ids (canonical in sessions today)
  'languagebee-flashcard': { name: 'Word Match', emoji: '🎴', category: 'language' },
  'languagebee-meaning-to-word': { name: 'Word Recall', emoji: '💭', category: 'language' },
  'languagebee-sentence-to-word': { name: 'Fill the Blank', emoji: '📝', category: 'language' },
  'languagebee-pronunciation': { name: 'Speak & Learn', emoji: '🎤', category: 'language' },
  'languagebee-emotion-matching': { name: 'Emotion Match', emoji: '😊', category: 'language' },

  // Legacy / aliases
  'tower-hanoi': { name: 'Tower of Hanoi', emoji: '🗼', category: 'logic' },
};

function normalizeGameId(gameId: string): string {
  // Alias normalization (minimal, non-breaking)
  // Canonical: 'tower-hanoi'
  if (gameId === 'tower-of-hanoi') return 'tower-hanoi';
  if (gameId === 'tower-hanoi') return 'tower-hanoi';
  return gameId;
}

export const GameSkillRegistry = {
  normalizeGameId,

  getDisplayInfo(gameId: string): GameDisplayInfo {
    const normalized = normalizeGameId(gameId);

    if (isValidGameId(normalized)) {
      const def = GAME_DEFINITIONS[normalized as GameTypeId];
      return {
        gameId: normalized,
        name: def.name,
        emoji: def.emoji,
        description: def.description,
        category: def.category,
        minAge: def.minAge,
        maxAge: def.maxAge,
      };
    }

    const fallback = FALLBACK_GAME_NAME[normalized];
    if (fallback) {
      return { gameId: normalized, name: fallback.name, emoji: fallback.emoji, category: fallback.category };
    }

    return { gameId: normalized, name: normalized.replace(/-/g, ' '), emoji: '🎮' };
  },

  getSubSkillMapping(gameId: string): GameSkillMapping {
    const normalized = normalizeGameId(gameId);

    if (!isValidGameId(normalized)) {
      return { primarySubSkillIds: [], secondarySubSkillIds: [], allSubSkillIds: [] };
    }

    const def = GAME_DEFINITIONS[normalized as GameTypeId];
    const primary = (def.primarySkills || []).map(String);
    const secondary = (def.secondarySkills || []).map(String);
    const all = Array.from(new Set([...primary, ...secondary]));

    return {
      primarySubSkillIds: primary,
      secondarySubSkillIds: secondary,
      allSubSkillIds: all,
    };
  },
};
