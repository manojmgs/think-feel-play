// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md

/**
 * Sentence Templates for Tier-0 Foundation Words
 *
 * Age-appropriate sentences for fill-in-the-blank games
 * - Maximum 6 words per sentence (age 8 working memory limit)
 * - Present/past/future tense (age 8 allowed)
 * - Concrete, real-life contexts
 * - Culturally neutral
 *
 * Learning Stage: Usage (sentence context)
 * Maps to: LOGIC_CAUSE_EFFECT, LOGIC_PATTERNS
 *
 * @see doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md
 * @see doc/languagebee/LANGUAGE_AGE_RULES.md
 */

export interface SentenceTemplate {
  wordId: string;
  templates: string[];
  difficulty: 'easy' | 'medium';
}

/**
 * Sentence templates for Tier-0 words
 * Format: Use {word} as placeholder
 */
export const SENTENCE_TEMPLATES: SentenceTemplate[] = [
  // A
  { wordId: 'about', templates: ['We talk {about} the weather.', 'Tell me {about} your day.'], difficulty: 'easy' },
  { wordId: 'above', templates: ['The bird flies {above} the tree.', 'Look {above} at the stars.'], difficulty: 'easy' },
  { wordId: 'across', templates: ['Walk {across} the street safely.', 'Swim {across} the pool.'], difficulty: 'easy' },
  { wordId: 'action', templates: ['Jump is an {action} word.', 'What {action} will you take?'], difficulty: 'medium' },
  { wordId: 'activity', templates: ['Reading is a fun {activity}.', 'Choose an {activity} to do.'], difficulty: 'easy' },
  { wordId: 'actor', templates: ['The {actor} is in the movie.', 'My favorite {actor} can sing.'], difficulty: 'easy' },
  { wordId: 'actress', templates: ['The {actress} is on stage.', 'An {actress} tells stories.'], difficulty: 'easy' },
  { wordId: 'address', templates: ['Write your {address} on the form.', 'My {address} is on the letter.'], difficulty: 'medium' },
  { wordId: 'adult', templates: ['An {adult} can help you.', 'Ask an {adult} for help.'], difficulty: 'easy' },
  { wordId: 'afraid', templates: ['Don\'t be {afraid} of the dark.', 'I was {afraid} at first.'], difficulty: 'easy' },
  { wordId: 'after', templates: ['We eat {after} playing outside.', 'Come home {after} school.'], difficulty: 'easy' },
  { wordId: 'afternoon', templates: ['In the {afternoon}, we play.', 'The {afternoon} feels warm.'], difficulty: 'easy' },
  { wordId: 'again', templates: ['Let\'s try that {again} together.', 'Can you say that {again}?'], difficulty: 'easy' },
  { wordId: 'airport', templates: ['We go to the {airport} today.', 'The {airport} has airplanes.'], difficulty: 'easy' },
  { wordId: 'also', templates: ['I {also} want a turn.', 'She likes cats and dogs {also}.'], difficulty: 'medium' },
  { wordId: 'always', templates: ['Mom {always} loves me very much.', 'I {always} brush my teeth.'], difficulty: 'easy' },
  { wordId: 'amazing', templates: ['You did an {amazing} job!', 'That is {amazing} work today.'], difficulty: 'easy' },
  { wordId: 'angry', templates: ['He felt {angry} but stayed calm.', 'Take a breath when {angry}.'], difficulty: 'easy' },
  { wordId: 'animal', templates: ['A dog is my favorite {animal}.', 'What {animal} do you like?'], difficulty: 'easy' },
  { wordId: 'another', templates: ['Can I have {another} turn?', 'Please give me {another} apple.'], difficulty: 'easy' },
  { wordId: 'answer', templates: ['Raise your hand to {answer} the question.', 'What\'s the {answer} to this?'], difficulty: 'easy' },
  { wordId: 'apartment', templates: ['We live in an {apartment}.', 'The {apartment} is on top.'], difficulty: 'easy' },
  { wordId: 'apple', templates: ['I ate a red {apple} today.', 'An {apple} is very healthy.'], difficulty: 'easy' },
  { wordId: 'april', templates: ['{April} comes after March.', 'My birthday is in {April}.'], difficulty: 'medium' },
  { wordId: 'area', templates: ['This {area} is for games.', 'Stay in this {area} please.'], difficulty: 'easy' },
  { wordId: 'around', templates: ['Run {around} the playground twice.', 'Look {around} before you cross.'], difficulty: 'easy' },
  { wordId: 'arrive', templates: ['We {arrive} at school early.', 'I will {arrive} after lunch.'], difficulty: 'easy' },
  { wordId: 'artist', templates: ['An {artist} makes art.', 'The {artist} paints a cat.'], difficulty: 'easy' },
  { wordId: 'aunt', templates: ['My {aunt} visits our home.', 'I hug my {aunt} hello.'], difficulty: 'easy' },
  { wordId: 'autumn', templates: ['Leaves fall in {autumn}.', '{Autumn} comes after summer.'], difficulty: 'easy' },
  { wordId: 'away', templates: ['Put the toys {away} now please.', 'The bird flew {away} home.'], difficulty: 'easy' },

  // B
  { wordId: 'baby', templates: ['The {baby} is sleeping now quietly.', 'Hold the {baby} very gently.'], difficulty: 'easy' },
  { wordId: 'back', templates: ['Come {back} home before dinner time.', 'My {back} feels tired today.'], difficulty: 'easy' },
  { wordId: 'bathroom', templates: ['Wash your hands in the {bathroom}.', 'The {bathroom} is very clean.'], difficulty: 'easy' },
  { wordId: 'beach', templates: ['We played at the {beach} yesterday.', 'The {beach} has soft sand.'], difficulty: 'easy' },
  { wordId: 'because', templates: ['I smiled {because} I was happy.', 'We stay inside {because} of rain.'], difficulty: 'medium' },
  { wordId: 'behind', templates: ['Hide {behind} the big tree trunk.', 'Look {behind} you right now.'], difficulty: 'easy' },
  { wordId: 'between', templates: ['Stand {between} your two best friends.', 'Choose {between} red or blue.'], difficulty: 'easy' },
  { wordId: 'bike', templates: ['I ride my {bike} every day.', 'Your {bike} is very cool.'], difficulty: 'easy' },
  { wordId: 'birthday', templates: ['Today is my {birthday} party!', 'Happy {birthday} to you today!'], difficulty: 'easy' },
  { wordId: 'blanket', templates: ['Wrap up in the warm {blanket}.', 'This {blanket} keeps me warm.'], difficulty: 'easy' },
  { wordId: 'bored', templates: ['I feel {bored} with nothing to do.', 'I get {bored} on long trips.'], difficulty: 'easy' },
  { wordId: 'boring', templates: ['That game is {boring} today.', 'Waiting can feel {boring}.'], difficulty: 'easy' },

  // C
  { wordId: 'cake', templates: ['We ate chocolate {cake} at lunch.', 'Birthday {cake} tastes so good.'], difficulty: 'easy' },
  { wordId: 'camera', templates: ['Take a photo with the {camera}.', 'My {camera} takes pictures.'], difficulty: 'easy' },
  { wordId: 'cat', templates: ['The {cat} purrs when I pet her.', 'Our {cat} loves to play.'], difficulty: 'easy' },
  { wordId: 'child', templates: ['Every {child} loves to play.', 'Each {child} can learn.'], difficulty: 'easy' },
  { wordId: 'city', templates: ['The {city} has many buildings.', 'We visit the {city} today.'], difficulty: 'easy' },
  { wordId: 'clean', templates: ['Keep your room {clean} and tidy.', 'My hands are {clean} now.'], difficulty: 'easy' },
  { wordId: 'computer', templates: ['I learn things on the {computer}.', 'I play a game on the {computer}.'], difficulty: 'easy' },

  // D
  { wordId: 'dangerous', templates: ['Fire is {dangerous} so stay away.', 'A tall wall can be {dangerous}.'], difficulty: 'medium' },
  { wordId: 'day', templates: ['Today is a sunny {day}.', 'Have a great {day} at school.'], difficulty: 'easy' },
  { wordId: 'doctor', templates: ['The {doctor} helps people feel better.', 'We visit the {doctor} today.'], difficulty: 'easy' },
  { wordId: 'dog', templates: ['My {dog} wags his tail.', 'The {dog} runs fast.'], difficulty: 'easy' },
  { wordId: 'draw', templates: ['I love to {draw} pictures.', 'Can you {draw} a house?'], difficulty: 'easy' },
  { wordId: 'drink', templates: ['Always {drink} water when thirsty.', 'I {drink} water every day.'], difficulty: 'easy' },

  // E
  { wordId: 'eat', templates: ['We {eat} dinner together.', 'I {eat} an apple at lunch.'], difficulty: 'easy' },

  // F
  { wordId: 'family', templates: ['My {family} loves me.', 'We help our {family} at home.'], difficulty: 'easy' },
  { wordId: 'friend', templates: ['You are my best {friend}.', 'A {friend} helps you.'], difficulty: 'easy' },

  // G
  { wordId: 'game', templates: ['Let\'s play a {game} together.', 'That {game} is fun to play.'], difficulty: 'easy' },

  // H
  { wordId: 'happy', templates: ['I feel so {happy} today.', 'My {friend} looks {happy}.'], difficulty: 'easy' },
  { wordId: 'home', templates: ['Come {home} before dark.', 'I feel safe at {home}.'], difficulty: 'easy' },

  // S
  { wordId: 'school', templates: ['I learn at {school} every day.', 'We walk to {school} safely.'], difficulty: 'easy' },

  // T
  { wordId: 'teacher', templates: ['My {teacher} helps me learn.', 'The {teacher} says "Good work".'], difficulty: 'easy' },
  { wordId: 'toy', templates: ['Put your {toy} away after play.', 'Share your {toy} with a friend.'], difficulty: 'easy' },

  // W
  { wordId: 'water', templates: ['Drink {water} every day.', 'Plants need {water} to grow.'], difficulty: 'easy' },
  { wordId: 'weather', templates: ['The {weather} is sunny today.', 'We check the {weather} first.'], difficulty: 'easy' },
  { wordId: 'work', templates: ['Good {work} takes time.', 'I {work} hard at school.'], difficulty: 'easy' },

  // Y
  { wordId: 'yesterday', templates: ['We played outside {yesterday}.', 'I read a book {yesterday}.'], difficulty: 'medium' },
  { wordId: 'young', templates: ['I am still {young}.', '{Young} kids can learn too.'], difficulty: 'easy' },
];

/**
 * Get sentence templates for a specific word
 */
export function getSentenceTemplates(wordId: string): string[] {
  const found = SENTENCE_TEMPLATES.find(t => t.wordId === wordId);
  return found ? found.templates : [];
}

/**
 * Get random sentence template for a word
 */
export function getRandomSentenceTemplate(wordId: string): string | null {
  const templates = getSentenceTemplates(wordId);
  if (templates.length === 0) return null;
  return templates[Math.floor(Math.random() * templates.length)];
}

/**
 * Fill template with word (for display)
 */
export function fillTemplate(template: string, word: string): string {
  return template.replace('{' + word + '}', word);
}

/**
 * Create blank template (for game)
 */
export function createBlankTemplate(template: string, word: string): string {
  return template.replace('{' + word + '}', '_____');
}

/**
 * Get words with sentence templates available
 */
export function getWordsWithTemplates(): string[] {
  return SENTENCE_TEMPLATES.map(t => t.wordId);
}

/**
 * Check if word has sentence templates
 */
export function hasSentenceTemplates(wordId: string): boolean {
  return SENTENCE_TEMPLATES.some(t => t.wordId === wordId);
}

/**
 * Total templates count
 */
export const TOTAL_SENTENCE_TEMPLATES = SENTENCE_TEMPLATES.reduce(
  (sum, t) => sum + t.templates.length,
  0
);
