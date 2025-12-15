export interface Question {
  id: string;
  story: string;
  question: string;
  options: {
    text: string;
    emoji: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  skill: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
  difficulty: 'easy' | 'medium' | 'hard';
}

export const questions: Question[] = [
  // EASY QUESTIONS - 30 seconds
  {
    id: 'easy-1',
    story: '🧸 Tommy lost his favorite teddy bear at the park.',
    question: 'How do you think Tommy feels?',
    options: [
      { text: 'Happy', emoji: '😊', isCorrect: false, feedback: 'Think about how you would feel if you lost something special.' },
      { text: 'Sad', emoji: '😢', isCorrect: true, feedback: 'Great job! Losing something we love makes us feel sad.' },
      { text: 'Angry', emoji: '😠', isCorrect: false, feedback: 'He might feel a little angry, but mostly he would feel...' },
      { text: 'Sleepy', emoji: '😴', isCorrect: false, feedback: 'Losing a teddy bear would make him feel something different.' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },
  {
    id: 'easy-2',
    story: '🎂 It\'s Maya\'s birthday and she got a big cake with candles!',
    question: 'How does Maya probably feel?',
    options: [
      { text: 'Excited', emoji: '🤩', isCorrect: true, feedback: 'Yes! Birthdays are exciting and make us feel happy!' },
      { text: 'Scared', emoji: '😨', isCorrect: false, feedback: 'Birthday cakes are fun, not scary!' },
      { text: 'Bored', emoji: '😐', isCorrect: false, feedback: 'Getting a cake is usually very exciting!' },
      { text: 'Worried', emoji: '😟', isCorrect: false, feedback: 'Birthday surprises are usually happy moments.' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },
  {
    id: 'easy-3',
    story: '🚌 Sam sees a new kid sitting alone on the school bus.',
    question: 'What would be a kind thing to do?',
    options: [
      { text: 'Ignore them', emoji: '🙈', isCorrect: false, feedback: 'The new kid might feel lonely. What could help?' },
      { text: 'Say hello and sit with them', emoji: '👋', isCorrect: true, feedback: 'Perfect! Being friendly helps new friends feel welcome!' },
      { text: 'Laugh at them', emoji: '😆', isCorrect: false, feedback: 'That would hurt their feelings. Try being kind instead!' },
      { text: 'Move away', emoji: '🚶', isCorrect: false, feedback: 'Moving away might make them feel unwanted.' },
    ],
    skill: 'empathy',
    difficulty: 'easy',
  },
  {
    id: 'easy-4',
    story: '🍎 You have 3 apples. Your friend gives you 2 more apples.',
    question: 'How many apples do you have now?',
    options: [
      { text: '4 apples', emoji: '🍎', isCorrect: false, feedback: 'Count again: 3 plus 2 equals...' },
      { text: '5 apples', emoji: '🍎', isCorrect: true, feedback: 'Excellent counting! 3 + 2 = 5 apples!' },
      { text: '6 apples', emoji: '🍎', isCorrect: false, feedback: 'That\'s a bit too many. Try again!' },
      { text: '3 apples', emoji: '🍎', isCorrect: false, feedback: 'Don\'t forget to add the 2 your friend gave you!' },
    ],
    skill: 'logic',
    difficulty: 'easy',
  },
  {
    id: 'easy-5',
    story: '🐕 Your dog is wagging its tail and jumping around.',
    question: 'What is the dog probably feeling?',
    options: [
      { text: 'Sick', emoji: '🤒', isCorrect: false, feedback: 'Sick dogs usually rest, not jump around.' },
      { text: 'Hungry', emoji: '🍽️', isCorrect: false, feedback: 'Tail wagging usually means something different!' },
      { text: 'Happy', emoji: '🐕', isCorrect: true, feedback: 'You got it! Dogs wag their tails when they are happy!' },
      { text: 'Scared', emoji: '😰', isCorrect: false, feedback: 'Scared dogs usually hide, not jump around.' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },

  // MEDIUM QUESTIONS - 20 seconds
  {
    id: 'medium-1',
    story: '🏫 During art class, Lisa accidentally spilled paint on Ben\'s drawing.',
    question: 'What should Lisa do?',
    options: [
      { text: 'Blame someone else', emoji: '👉', isCorrect: false, feedback: 'Being honest is always the better choice.' },
      { text: 'Say sorry and help clean up', emoji: '🙏', isCorrect: true, feedback: 'Great thinking! Apologizing and helping makes things better.' },
      { text: 'Pretend nothing happened', emoji: '🤷', isCorrect: false, feedback: 'Ignoring the problem won\'t help Ben feel better.' },
      { text: 'Walk away quickly', emoji: '🚶', isCorrect: false, feedback: 'Running away doesn\'t solve the problem.' },
    ],
    skill: 'empathy',
    difficulty: 'medium',
  },
  {
    id: 'medium-2',
    story: '🎮 Your friend wants to play video games, but you promised to help mom with chores.',
    question: 'What is the BEST thing to do?',
    options: [
      { text: 'Break your promise to mom', emoji: '🎮', isCorrect: false, feedback: 'Keeping promises is important, even when it\'s hard.' },
      { text: 'Help mom first, then play later', emoji: '✅', isCorrect: true, feedback: 'Perfect! Keep your promise, then have fun!' },
      { text: 'Ignore your friend', emoji: '🙉', isCorrect: false, feedback: 'You can still be nice and explain to your friend.' },
      { text: 'Get upset at everyone', emoji: '😤', isCorrect: false, feedback: 'Getting upset won\'t help anyone feel better.' },
    ],
    skill: 'problem-solving',
    difficulty: 'medium',
  },
  {
    id: 'medium-3',
    story: '📚 Emma studied hard but got a bad grade on her test.',
    question: 'What might she be feeling?',
    options: [
      { text: 'Proud', emoji: '🏆', isCorrect: false, feedback: 'A bad grade usually doesn\'t make us feel proud.' },
      { text: 'Disappointed', emoji: '😔', isCorrect: true, feedback: 'Yes! Trying hard but not succeeding can feel disappointing.' },
      { text: 'Excited', emoji: '🎉', isCorrect: false, feedback: 'Bad grades usually don\'t make us excited.' },
      { text: 'Relaxed', emoji: '😌', isCorrect: false, feedback: 'Getting a bad grade can make us feel worried.' },
    ],
    skill: 'emotion',
    difficulty: 'medium',
  },
  {
    id: 'medium-4',
    story: '🌧️ It\'s raining outside and you can\'t go to the playground.',
    question: 'What\'s a good way to handle this?',
    options: [
      { text: 'Cry all day', emoji: '😭', isCorrect: false, feedback: 'It\'s okay to be sad, but we can find other fun things to do!' },
      { text: 'Find a fun indoor activity', emoji: '🎨', isCorrect: true, feedback: 'Awesome! Finding something else fun shows great thinking!' },
      { text: 'Be mean to everyone', emoji: '😠', isCorrect: false, feedback: 'Being mean won\'t make the rain stop.' },
      { text: 'Do nothing all day', emoji: '😑', isCorrect: false, feedback: 'There are lots of fun things to do inside!' },
    ],
    skill: 'problem-solving',
    difficulty: 'medium',
  },
  {
    id: 'medium-5',
    story: '🧩 There are 10 puzzle pieces. You put 4 together. Your sister helps with 3 more.',
    question: 'How many pieces are left?',
    options: [
      { text: '2 pieces', emoji: '🧩', isCorrect: false, feedback: 'Count how many you used: 4 + 3 = 7. Now subtract from 10.' },
      { text: '3 pieces', emoji: '🧩', isCorrect: true, feedback: 'Brilliant math! 10 - 4 - 3 = 3 pieces left!' },
      { text: '4 pieces', emoji: '🧩', isCorrect: false, feedback: 'You used 4 + 3 = 7 pieces. What\'s 10 minus 7?' },
      { text: '5 pieces', emoji: '🧩', isCorrect: false, feedback: 'Try again: 10 minus (4 + 3) = ?' },
    ],
    skill: 'logic',
    difficulty: 'medium',
  },

  // HARD QUESTIONS - 15 seconds
  {
    id: 'hard-1',
    story: '🎁 You have one cookie left. Both your friend and little sister want it.',
    question: 'What\'s the fairest thing to do?',
    options: [
      { text: 'Keep it for yourself', emoji: '🍪', isCorrect: false, feedback: 'That might not be fair to others who also want it.' },
      { text: 'Give it all to your sister', emoji: '👧', isCorrect: false, feedback: 'What about your friend? Is there a fairer way?' },
      { text: 'Break it in half to share', emoji: '✂️', isCorrect: true, feedback: 'Excellent! Sharing equally is the fairest solution!' },
      { text: 'Throw it away', emoji: '🗑️', isCorrect: false, feedback: 'That wastes food and makes everyone sad.' },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
  },
  {
    id: 'hard-2',
    story: '👧 A friend tells you a secret, then another friend asks you about it.',
    question: 'What should you do?',
    options: [
      { text: 'Tell the secret anyway', emoji: '🗣️', isCorrect: false, feedback: 'Telling secrets can break trust with friends.' },
      { text: 'Keep the secret private', emoji: '🤐', isCorrect: true, feedback: 'Great choice! Keeping promises builds trust!' },
      { text: 'Make up a different story', emoji: '📖', isCorrect: false, feedback: 'Lying isn\'t the right solution.' },
      { text: 'Get angry at both friends', emoji: '😠', isCorrect: false, feedback: 'There\'s no need to get angry here.' },
    ],
    skill: 'empathy',
    difficulty: 'hard',
  },
  {
    id: 'hard-3',
    story: '🏃 In a race, you see your friend trip and fall behind.',
    question: 'You want to win, but what would be kind?',
    options: [
      { text: 'Keep running to win', emoji: '🏆', isCorrect: false, feedback: 'Winning is nice, but helping friends is important too.' },
      { text: 'Laugh and run faster', emoji: '😂', isCorrect: false, feedback: 'Laughing at others\' struggles is not kind.' },
      { text: 'Stop and help them up', emoji: '🤝', isCorrect: true, feedback: 'Beautiful! Helping a friend shows true kindness!' },
      { text: 'Pretend you didn\'t see', emoji: '🙈', isCorrect: false, feedback: 'Ignoring someone who needs help isn\'t kind.' },
    ],
    skill: 'empathy',
    difficulty: 'hard',
  },
  {
    id: 'hard-4',
    story: '🎨 You made a drawing but someone says it\'s not very good.',
    question: 'How can you respond in a good way?',
    options: [
      { text: 'Cry and give up', emoji: '😢', isCorrect: false, feedback: 'It\'s okay to feel sad, but don\'t give up!' },
      { text: 'Say "Thanks, I\'m still learning!"', emoji: '🌟', isCorrect: true, feedback: 'Amazing attitude! Everyone improves with practice!' },
      { text: 'Yell at them', emoji: '😤', isCorrect: false, feedback: 'Yelling doesn\'t help anyone feel better.' },
      { text: 'Never draw again', emoji: '✋', isCorrect: false, feedback: 'Don\'t stop doing what you love!' },
    ],
    skill: 'emotion',
    difficulty: 'hard',
  },
  {
    id: 'hard-5',
    story: '📱 Your friend is playing on a phone and ignoring you during playdate.',
    question: 'What would you do?',
    options: [
      { text: 'Grab the phone away', emoji: '✋', isCorrect: false, feedback: 'Taking things isn\'t respectful.' },
      { text: 'Kindly ask to play together', emoji: '💬', isCorrect: true, feedback: 'Perfect! Using words to express feelings is the best way!' },
      { text: 'Go home without saying anything', emoji: '🚶', isCorrect: false, feedback: 'Try talking first before leaving.' },
      { text: 'Start yelling', emoji: '📢', isCorrect: false, feedback: 'Yelling might make things worse.' },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
  },
];

export const getQuestionsByDifficulty = (difficulty: 'easy' | 'medium' | 'hard'): Question[] => {
  return questions.filter(q => q.difficulty === difficulty);
};

export const getRandomQuestions = (difficulty: 'easy' | 'medium' | 'hard', count: number): Question[] => {
  const filtered = getQuestionsByDifficulty(difficulty);
  const shuffled = [...filtered].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};
