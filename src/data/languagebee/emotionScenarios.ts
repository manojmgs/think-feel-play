// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Emotion Scenarios for EmotionMatchingGame
 *
 * Age-appropriate scenarios for emotion words from Tier-0 vocabulary
 * Maps to EQ_EMOTION_AWARENESS skill
 *
 * Requirements:
 * - Real-life situations children can relate to
 * - Positive or neutrally-resolved scenarios
 * - Culturally neutral
 * - Emoji representations
 *
 * @see doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md
 * @see doc/AGE_COGNITIVE_PROFILES.md (Age 8-10)
 */

export interface EmotionScenario {
  emotionWord: string;
  emoji: string;
  scenarios: string[];
  positiveResponse?: string; // Optional: What to do when feeling this way
}

/**
 * Emotion scenarios for Tier-0 emotion words
 */
export const EMOTION_SCENARIOS: EmotionScenario[] = [
  {
    emotionWord: 'happy',
    emoji: '😊',
    scenarios: [
      'You get a gift on your birthday',
      'You play with your best friend',
      'Mom says "Great job!" on your homework',
      'You win a game you practiced',
      'Your pet comes running to greet you',
      'You learn something new and fun',
    ],
    positiveResponse: 'Smile and share your happiness with others!',
  },
  {
    emotionWord: 'angry',
    emoji: '😠',
    scenarios: [
      'Someone breaks your favorite thing',
      'A friend doesn\'t share with you',
      'Someone calls you a mean name',
      'You lose a game because someone cheated',
      'Someone doesn\'t listen when you talk',
      'You can\'t find your toy',
    ],
    positiveResponse: 'Take deep breaths. Count to 10. Talk about it calmly.',
  },
  {
    emotionWord: 'afraid',
    emoji: '😨',
    scenarios: [
      'You hear a loud noise at night',
      'You see a big dog barking',
      'You watch a scary movie',
      'You have to speak in front of class',
      'There\'s a thunderstorm outside',
      'You try something new for the first time',
    ],
    positiveResponse: 'Ask for help. Remember you\'re safe. Be brave!',
  },
  {
    emotionWord: 'bored',
    emoji: '😐',
    scenarios: [
      'It\'s raining and you\'re stuck inside',
      'Waiting in line takes a long time',
      'You finished your homework fast',
      'You\'ve watched the same show many times',
      'Your friends are all busy today',
      'You don\'t know what game to play',
    ],
    positiveResponse: 'Find something creative to do. Read or draw!',
  },
];

/**
 * Get scenarios for a specific emotion word
 */
export function getEmotionScenarios(emotionWord: string): EmotionScenario | null {
  return EMOTION_SCENARIOS.find(e => e.emotionWord === emotionWord) || null;
}

/**
 * Get all emotion words available
 */
export function getEmotionWords(): string[] {
  return EMOTION_SCENARIOS.map(e => e.emotionWord);
}

/**
 * Get random scenario for an emotion
 */
export function getRandomScenario(emotionWord: string): string | null {
  const emotion = getEmotionScenarios(emotionWord);
  if (!emotion || emotion.scenarios.length === 0) return null;

  const randomIndex = Math.floor(Math.random() * emotion.scenarios.length);
  return emotion.scenarios[randomIndex];
}

/**
 * Get emoji for an emotion
 */
export function getEmotionEmoji(emotionWord: string): string {
  const emotion = getEmotionScenarios(emotionWord);
  return emotion?.emoji || '❓';
}

/**
 * Validate emotion word exists in scenarios
 */
export function isValidEmotionWord(word: string): boolean {
  return EMOTION_SCENARIOS.some(e => e.emotionWord === word);
}

/**
 * Get random emotion words for a game session
 */
export function getRandomEmotionWords(count: number = 5): EmotionScenario[] {
  const shuffled = [...EMOTION_SCENARIOS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, EMOTION_SCENARIOS.length));
}

/**
 * Total emotion scenarios count
 */
export const TOTAL_EMOTION_SCENARIOS = EMOTION_SCENARIOS.reduce(
  (sum, e) => sum + e.scenarios.length,
  0
);

/**
 * Total unique emotions
 */
export const TOTAL_EMOTIONS = EMOTION_SCENARIOS.length;
