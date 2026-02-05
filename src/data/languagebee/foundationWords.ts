// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md

/**
 * Tier-0 Foundation Vocabulary
 *
 * These words MUST be taught before any advanced vocabulary.
 * They MUST be reused across multiple games and sessions.
 * They MUST reach mastery before new word sets are promoted.
 *
 * Source: doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md
 * Target Age: 8 years (Concrete Operational)
 *
 * Learning Sequence (per word):
 * 1. Recognition (word ↔ meaning, multiple choice, matching)
 * 2. Recall (definition → word, sentence → word)
 * 3. Usage (complete sentence, real-life context)
 * 4. Confidence (mixed games, light time pressure, streaks)
 *
 * Mastery Signal:
 * - Seen ≥ 3 times
 * - Correct ≥ 2 times
 * - Used in a sentence ≥ 1 time
 */

export interface FoundationWord {
  id: string;
  term: string;
  definition: string;
  category?: 'emotion' | 'action' | 'thing' | 'place' | 'time' | 'person' | 'description';
  primarySkill: string; // Maps to LOGIC or EQ sub-skill
  secondarySkill?: string;
}

/**
 * Tier-0 Foundation Words (A-Z)
 * Simple, concrete, emotionally neutral or positive
 * High-frequency foundational words for 8-year-olds
 */
export const TIER_0_WORDS: FoundationWord[] = [
  // A
  { id: 'about', term: 'about', definition: 'talking about something', category: 'action', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'above', term: 'above', definition: 'higher than', category: 'description', primarySkill: 'LOGIC_COMPARING' },
  { id: 'across', term: 'across', definition: 'from one side to the other', category: 'description', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'action', term: 'action', definition: 'something you do', category: 'action', primarySkill: 'LOGIC_CAUSE_EFFECT' },
  { id: 'activity', term: 'activity', definition: 'something fun you do', category: 'action', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'actor', term: 'actor', definition: 'man in movies or plays', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'actress', term: 'actress', definition: 'woman in movies or plays', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'address', term: 'address', definition: 'where you live', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'adult', term: 'adult', definition: 'grown-up person', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'afraid', term: 'afraid', definition: 'scared', category: 'emotion', primarySkill: 'EQ_EMOTION_AWARENESS' },
  { id: 'after', term: 'after', definition: 'later', category: 'time', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'afternoon', term: 'afternoon', definition: 'time after lunch', category: 'time', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'again', term: 'again', definition: 'one more time', category: 'time', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'airport', term: 'airport', definition: 'place for airplanes', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'also', term: 'also', definition: 'too', category: 'description', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'always', term: 'always', definition: 'every time', category: 'time', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'amazing', term: 'amazing', definition: 'very good', category: 'description', primarySkill: 'EQ_EMOTION_AWARENESS' },
  { id: 'angry', term: 'angry', definition: 'mad', category: 'emotion', primarySkill: 'EQ_EMOTION_AWARENESS' },
  { id: 'animal', term: 'animal', definition: 'living thing like a dog', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'another', term: 'another', definition: 'one more', category: 'description', primarySkill: 'LOGIC_COMPARING' },
  { id: 'answer', term: 'answer', definition: 'what you say to a question', category: 'action', primarySkill: 'LOGIC_CAUSE_EFFECT' },
  { id: 'apartment', term: 'apartment', definition: 'home in a building', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'apple', term: 'apple', definition: 'fruit', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'april', term: 'April', definition: 'fourth month', category: 'time', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'area', term: 'area', definition: 'place', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'around', term: 'around', definition: 'all sides', category: 'description', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'arrive', term: 'arrive', definition: 'get to a place', category: 'action', primarySkill: 'LOGIC_CAUSE_EFFECT' },
  { id: 'artist', term: 'artist', definition: 'person who makes art', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'aunt', term: 'aunt', definition: "parent's sister", category: 'person', primarySkill: 'LOGIC_CLASSIFICATION', secondarySkill: 'EQ_SOCIAL_SKILLS' },
  { id: 'autumn', term: 'autumn', definition: 'season after summer', category: 'time', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'away', term: 'away', definition: 'not here', category: 'description', primarySkill: 'LOGIC_COMPARING' },

  // B
  { id: 'baby', term: 'baby', definition: 'very small child', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'back', term: 'back', definition: 'part of body', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'bathroom', term: 'bathroom', definition: 'room to wash', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'beach', term: 'beach', definition: 'sand by the sea', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'because', term: 'because', definition: 'gives reason', category: 'action', primarySkill: 'LOGIC_CAUSE_EFFECT' },
  { id: 'behind', term: 'behind', definition: 'at the back', category: 'description', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'between', term: 'between', definition: 'in the middle', category: 'description', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'bike', term: 'bike', definition: 'bicycle', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'birthday', term: 'birthday', definition: 'day you were born', category: 'time', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'blanket', term: 'blanket', definition: 'keeps you warm', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'bored', term: 'bored', definition: 'nothing to do', category: 'emotion', primarySkill: 'EQ_EMOTION_AWARENESS' },
  { id: 'boring', term: 'boring', definition: 'not fun', category: 'description', primarySkill: 'EQ_EMOTION_AWARENESS' },

  // C
  { id: 'cake', term: 'cake', definition: 'sweet food', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'camera', term: 'camera', definition: 'takes pictures', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'cat', term: 'cat', definition: 'small animal', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'child', term: 'child', definition: 'young person', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'city', term: 'city', definition: 'big town', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'clean', term: 'clean', definition: 'not dirty', category: 'description', primarySkill: 'LOGIC_COMPARING' },
  { id: 'computer', term: 'computer', definition: 'machine to learn and play', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },

  // D
  { id: 'dangerous', term: 'dangerous', definition: 'can hurt you', category: 'description', primarySkill: 'LOGIC_CAUSE_EFFECT', secondarySkill: 'EQ_EMOTION_AWARENESS' },
  { id: 'day', term: 'day', definition: '24 hours', category: 'time', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'doctor', term: 'doctor', definition: 'helps sick people', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION', secondarySkill: 'EQ_SOCIAL_SKILLS' },
  { id: 'dog', term: 'dog', definition: 'animal', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'draw', term: 'draw', definition: 'make a picture', category: 'action', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'drink', term: 'drink', definition: 'liquid you drink', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },

  // E
  { id: 'eat', term: 'eat', definition: 'put food in mouth', category: 'action', primarySkill: 'LOGIC_CLASSIFICATION' },

  // F
  { id: 'family', term: 'family', definition: 'parents and children', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION', secondarySkill: 'EQ_SOCIAL_SKILLS' },
  { id: 'friend', term: 'friend', definition: 'person you like', category: 'person', primarySkill: 'EQ_SOCIAL_SKILLS' },

  // G
  { id: 'game', term: 'game', definition: 'something you play', category: 'action', primarySkill: 'LOGIC_CLASSIFICATION' },

  // H
  { id: 'happy', term: 'happy', definition: 'feeling good', category: 'emotion', primarySkill: 'EQ_EMOTION_AWARENESS' },
  { id: 'home', term: 'home', definition: 'where you live', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },

  // S
  { id: 'school', term: 'school', definition: 'place to learn', category: 'place', primarySkill: 'LOGIC_CLASSIFICATION' },

  // T
  { id: 'teacher', term: 'teacher', definition: 'person who teaches', category: 'person', primarySkill: 'LOGIC_CLASSIFICATION', secondarySkill: 'EQ_SOCIAL_SKILLS' },
  { id: 'toy', term: 'toy', definition: 'thing to play with', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },

  // W
  { id: 'water', term: 'water', definition: 'drink', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'weather', term: 'weather', definition: 'sun, rain, wind', category: 'thing', primarySkill: 'LOGIC_CLASSIFICATION' },
  { id: 'work', term: 'work', definition: 'job or task', category: 'action', primarySkill: 'LOGIC_CLASSIFICATION' },

  // Y
  { id: 'yesterday', term: 'yesterday', definition: 'day before today', category: 'time', primarySkill: 'LOGIC_PATTERNS' },
  { id: 'young', term: 'young', definition: 'not old', category: 'description', primarySkill: 'LOGIC_COMPARING' },
];

/**
 * Get words by category
 */
export function getWordsByCategory(category: FoundationWord['category']): FoundationWord[] {
  return TIER_0_WORDS.filter(word => word.category === category);
}

/**
 * Get words by primary skill
 */
export function getWordsBySkill(skillId: string): FoundationWord[] {
  return TIER_0_WORDS.filter(word =>
    word.primarySkill === skillId || word.secondarySkill === skillId
  );
}

/**
 * Get emotion words (maps to EQ_EMOTION_AWARENESS)
 */
export function getEmotionWords(): FoundationWord[] {
  return getWordsByCategory('emotion');
}

/**
 * Get random words for practice (maintains Tier-0 priority)
 */
export function getRandomWords(count: number, excludeIds: string[] = []): FoundationWord[] {
  const available = TIER_0_WORDS.filter(word => !excludeIds.includes(word.id));
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, available.length));
}

/**
 * Validate if a word is in Tier-0 foundation list
 */
export function isTier0Word(term: string): boolean {
  return TIER_0_WORDS.some(word =>
    word.term.toLowerCase() === term.toLowerCase()
  );
}

/**
 * Get total word count
 */
export const TIER_0_WORD_COUNT = TIER_0_WORDS.length;

/**
 * Categories for UI organization
 */
export const WORD_CATEGORIES = [
  'emotion',
  'action',
  'thing',
  'place',
  'time',
  'person',
  'description'
] as const;
