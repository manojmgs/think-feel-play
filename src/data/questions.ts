export interface QuestionOption {
  text: string;
  emoji: string;
  isCorrect: boolean;
  feedback: string;
  wrongReason?: string; // Why this answer is wrong (for incorrect options)
}

export interface Question {
  id: string;
  story: string;
  question: string;
  options: QuestionOption[];
  skill: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GameSettings {
  timeLimits: {
    easy: number;
    medium: number;
    hard: number;
  };
  questionsPerRound: number;
  multiplayerEnabled: boolean;
}

export const defaultGameSettings: GameSettings = {
  timeLimits: {
    easy: 30,
    medium: 20,
    hard: 15,
  },
  questionsPerRound: 5,
  multiplayerEnabled: true,
};

export const defaultQuestions: Question[] = [
  // EASY QUESTIONS
  {
    id: 'easy-1',
    story: '🧸 Tommy lost his favorite teddy bear at the park.',
    question: 'How do you think Tommy feels?',
    options: [
      { text: 'Happy', emoji: '😊', isCorrect: false, feedback: 'Think about how you would feel if you lost something special.', wrongReason: 'Losing something special makes us feel sad, not happy. Tommy loved his teddy bear!' },
      { text: 'Sad', emoji: '😢', isCorrect: true, feedback: 'Great job! Losing something we love makes us feel sad.' },
      { text: 'Angry', emoji: '😠', isCorrect: false, feedback: 'He might feel a little angry, but mostly he would feel...', wrongReason: 'While Tommy might be a little upset, losing a loved toy mostly makes us feel sad and miss it.' },
      { text: 'Sleepy', emoji: '😴', isCorrect: false, feedback: 'Losing a teddy bear would make him feel something different.', wrongReason: 'Being sleepy is about being tired. Losing something special creates a different feeling in our heart.' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },
  {
    id: 'easy-2',
    story: "🎂 It's Maya's birthday and she got a big cake with candles!",
    question: 'How does Maya probably feel?',
    options: [
      { text: 'Excited', emoji: '🤩', isCorrect: true, feedback: 'Yes! Birthdays are exciting and make us feel happy!' },
      { text: 'Scared', emoji: '😨', isCorrect: false, feedback: 'Birthday cakes are fun, not scary!', wrongReason: 'Birthday cakes with candles are meant for celebration! There is nothing to be scared of.' },
      { text: 'Bored', emoji: '😐', isCorrect: false, feedback: 'Getting a cake is usually very exciting!', wrongReason: 'Birthdays are special days with cake and celebrations. Most kids find this exciting, not boring!' },
      { text: 'Worried', emoji: '😟', isCorrect: false, feedback: 'Birthday surprises are usually happy moments.', wrongReason: 'Getting a birthday cake is a happy surprise! There is no reason to worry.' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },
  {
    id: 'easy-3',
    story: '🚌 Sam sees a new kid sitting alone on the school bus.',
    question: 'What would be a kind thing to do?',
    options: [
      { text: 'Ignore them', emoji: '🙈', isCorrect: false, feedback: 'The new kid might feel lonely. What could help?', wrongReason: 'Ignoring someone who is alone can make them feel invisible and sad. Being new is already hard!' },
      { text: 'Say hello and sit with them', emoji: '👋', isCorrect: true, feedback: 'Perfect! Being friendly helps new friends feel welcome!' },
      { text: 'Laugh at them', emoji: '😆', isCorrect: false, feedback: 'That would hurt their feelings. Try being kind instead!', wrongReason: 'Laughing at someone who is alone is mean and can hurt their feelings. How would you feel if someone laughed at you?' },
      { text: 'Move away', emoji: '🚶', isCorrect: false, feedback: 'Moving away might make them feel unwanted.', wrongReason: 'Moving away from someone tells them you do not want to be near them. This can make them feel rejected.' },
    ],
    skill: 'empathy',
    difficulty: 'easy',
  },
  {
    id: 'easy-4',
    story: '🍎 You have 3 apples. Your friend gives you 2 more apples.',
    question: 'How many apples do you have now?',
    options: [
      { text: '4 apples', emoji: '🍎', isCorrect: false, feedback: 'Count again: 3 plus 2 equals...', wrongReason: 'Let us count together: 3 apples + 2 apples. Count on your fingers: 3... 4... 5! The answer is 5.' },
      { text: '5 apples', emoji: '🍎', isCorrect: true, feedback: 'Excellent counting! 3 + 2 = 5 apples!' },
      { text: '6 apples', emoji: '🍎', isCorrect: false, feedback: "That's a bit too many. Try again!", wrongReason: 'You counted one extra! 3 + 2 = 5, not 6. Try counting on your fingers.' },
      { text: '3 apples', emoji: '🍎', isCorrect: false, feedback: "Don't forget to add the 2 your friend gave you!", wrongReason: 'You forgot to add the apples your friend gave you! 3 + 2 = 5 apples total.' },
    ],
    skill: 'logic',
    difficulty: 'easy',
  },
  {
    id: 'easy-5',
    story: '🐕 Your dog is wagging its tail and jumping around.',
    question: 'What is the dog probably feeling?',
    options: [
      { text: 'Sick', emoji: '🤒', isCorrect: false, feedback: 'Sick dogs usually rest, not jump around.', wrongReason: 'When dogs are sick, they lie down and rest. They do not have energy to jump! Jumping shows energy and happiness.' },
      { text: 'Hungry', emoji: '🍽️', isCorrect: false, feedback: 'Tail wagging usually means something different!', wrongReason: 'Hungry dogs might go to their food bowl or look at you. Wagging tails and jumping shows excitement and joy!' },
      { text: 'Happy', emoji: '🐕', isCorrect: true, feedback: 'You got it! Dogs wag their tails when they are happy!' },
      { text: 'Scared', emoji: '😰', isCorrect: false, feedback: 'Scared dogs usually hide, not jump around.', wrongReason: 'Scared dogs hide, put their tail between their legs, or run away. Jumping and wagging means the dog is happy!' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },

  // MEDIUM QUESTIONS
  {
    id: 'medium-1',
    story: "🏫 During art class, Lisa accidentally spilled paint on Ben's drawing.",
    question: 'What should Lisa do?',
    options: [
      { text: 'Blame someone else', emoji: '👉', isCorrect: false, feedback: 'Being honest is always the better choice.', wrongReason: 'Blaming others for our mistakes is dishonest. It can get an innocent person in trouble and breaks trust.' },
      { text: 'Say sorry and help clean up', emoji: '🙏', isCorrect: true, feedback: 'Great thinking! Apologizing and helping makes things better.' },
      { text: 'Pretend nothing happened', emoji: '🤷', isCorrect: false, feedback: "Ignoring the problem won't help Ben feel better.", wrongReason: 'Pretending nothing happened does not fix the problem. Ben knows his drawing is ruined and will feel hurt that Lisa did not apologize.' },
      { text: 'Walk away quickly', emoji: '🚶', isCorrect: false, feedback: "Running away doesn't solve the problem.", wrongReason: 'Walking away from a problem we caused is not responsible. It leaves Ben feeling sad and the mess unfixed.' },
    ],
    skill: 'empathy',
    difficulty: 'medium',
  },
  {
    id: 'medium-2',
    story: '🎮 Your friend wants to play video games, but you promised to help mom with chores.',
    question: 'What is the BEST thing to do?',
    options: [
      { text: 'Break your promise to mom', emoji: '🎮', isCorrect: false, feedback: "Keeping promises is important, even when it's hard.", wrongReason: 'Breaking promises hurts the people who trust us. Mom is counting on your help! You can play games after.' },
      { text: 'Help mom first, then play later', emoji: '✅', isCorrect: true, feedback: 'Perfect! Keep your promise, then have fun!' },
      { text: 'Ignore your friend', emoji: '🙉', isCorrect: false, feedback: 'You can still be nice and explain to your friend.', wrongReason: 'Ignoring your friend is not kind. You can explain that you have chores first and ask to play later!' },
      { text: 'Get upset at everyone', emoji: '😤', isCorrect: false, feedback: "Getting upset won't help anyone feel better.", wrongReason: 'Getting upset does not solve anything. Take a breath and find a solution that makes everyone happy!' },
    ],
    skill: 'problem-solving',
    difficulty: 'medium',
  },
  {
    id: 'medium-3',
    story: '📚 Emma studied hard but got a bad grade on her test.',
    question: 'What might she be feeling?',
    options: [
      { text: 'Proud', emoji: '🏆', isCorrect: false, feedback: "A bad grade usually doesn't make us feel proud.", wrongReason: 'We feel proud when we succeed. Getting a bad grade after trying hard would make Emma feel sad, not proud.' },
      { text: 'Disappointed', emoji: '😔', isCorrect: true, feedback: 'Yes! Trying hard but not succeeding can feel disappointing.' },
      { text: 'Excited', emoji: '🎉', isCorrect: false, feedback: "Bad grades usually don't make us excited.", wrongReason: 'Getting excited about a bad grade does not make sense. Emma worked hard and wanted to do well!' },
      { text: 'Relaxed', emoji: '😌', isCorrect: false, feedback: 'Getting a bad grade can make us feel worried.', wrongReason: 'After studying hard and getting a bad grade, Emma would feel worried about what went wrong, not relaxed.' },
    ],
    skill: 'emotion',
    difficulty: 'medium',
  },
  {
    id: 'medium-4',
    story: "🌧️ It's raining outside and you can't go to the playground.",
    question: "What's a good way to handle this?",
    options: [
      { text: 'Cry all day', emoji: '😭', isCorrect: false, feedback: "It's okay to be sad, but we can find other fun things to do!", wrongReason: 'It is okay to feel disappointed, but crying all day will not change the weather. Finding something fun to do will make you feel better!' },
      { text: 'Find a fun indoor activity', emoji: '🎨', isCorrect: true, feedback: 'Awesome! Finding something else fun shows great thinking!' },
      { text: 'Be mean to everyone', emoji: '😠', isCorrect: false, feedback: "Being mean won't make the rain stop.", wrongReason: 'Being mean to others because we are upset is not fair. Other people did not make it rain!' },
      { text: 'Do nothing all day', emoji: '😑', isCorrect: false, feedback: 'There are lots of fun things to do inside!', wrongReason: 'Doing nothing all day is boring! There are so many fun indoor activities like drawing, reading, or playing games.' },
    ],
    skill: 'problem-solving',
    difficulty: 'medium',
  },
  {
    id: 'medium-5',
    story: '🧩 There are 10 puzzle pieces. You put 4 together. Your sister helps with 3 more.',
    question: 'How many pieces are left?',
    options: [
      { text: '2 pieces', emoji: '🧩', isCorrect: false, feedback: 'Count how many you used: 4 + 3 = 7. Now subtract from 10.', wrongReason: 'Let us count: 4 + 3 = 7 pieces used. 10 - 7 = 3 pieces left, not 2.' },
      { text: '3 pieces', emoji: '🧩', isCorrect: true, feedback: 'Brilliant math! 10 - 4 - 3 = 3 pieces left!' },
      { text: '4 pieces', emoji: '🧩', isCorrect: false, feedback: "You used 4 + 3 = 7 pieces. What's 10 minus 7?", wrongReason: 'You used 4 pieces, and your sister used 3 more. That is 7 total. 10 - 7 = 3, not 4.' },
      { text: '5 pieces', emoji: '🧩', isCorrect: false, feedback: 'Try again: 10 minus (4 + 3) = ?', wrongReason: 'Let us try again: 4 + 3 = 7 pieces used. 10 - 7 = 3 pieces left, not 5.' },
    ],
    skill: 'logic',
    difficulty: 'medium',
  },

  // HARD QUESTIONS
  {
    id: 'hard-1',
    story: '🎁 You have one cookie left. Both your friend and little sister want it.',
    question: "What's the fairest thing to do?",
    options: [
      { text: 'Keep it for yourself', emoji: '🍪', isCorrect: false, feedback: 'That might not be fair to others who also want it.', wrongReason: 'Keeping it all for yourself when others want it too is not sharing. Being fair means thinking about everyone!' },
      { text: 'Give it all to your sister', emoji: '👧', isCorrect: false, feedback: 'What about your friend? Is there a fairer way?', wrongReason: 'Giving it only to your sister leaves your friend with nothing. Can you think of a way to make both happy?' },
      { text: 'Break it in half to share', emoji: '✂️', isCorrect: true, feedback: 'Excellent! Sharing equally is the fairest solution!' },
      { text: 'Throw it away', emoji: '🗑️', isCorrect: false, feedback: 'That wastes food and makes everyone sad.', wrongReason: 'Throwing away food wastes it and makes everyone sad. No one gets to enjoy the cookie!' },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
  },
  {
    id: 'hard-2',
    story: '👧 A friend tells you a secret, then another friend asks you about it.',
    question: 'What should you do?',
    options: [
      { text: 'Tell the secret anyway', emoji: '🗣️', isCorrect: false, feedback: 'Telling secrets can break trust with friends.', wrongReason: 'When someone trusts you with a secret, they expect you to keep it safe. Telling others breaks that trust.' },
      { text: 'Keep the secret private', emoji: '🤐', isCorrect: true, feedback: 'Great choice! Keeping promises builds trust!' },
      { text: 'Make up a different story', emoji: '📖', isCorrect: false, feedback: "Lying isn't the right solution.", wrongReason: 'Making up stories is lying. It is better to simply say "I cannot tell you" than to lie.' },
      { text: 'Get angry at both friends', emoji: '😠', isCorrect: false, feedback: "There's no need to get angry here.", wrongReason: 'Neither friend did anything wrong. One trusted you, and the other just asked a question. No need to be angry!' },
    ],
    skill: 'empathy',
    difficulty: 'hard',
  },
  {
    id: 'hard-3',
    story: '🏃 In a race, you see your friend trip and fall behind.',
    question: 'You want to win, but what would be kind?',
    options: [
      { text: 'Keep running to win', emoji: '🏆', isCorrect: false, feedback: 'Winning is nice, but helping friends is important too.', wrongReason: 'Winning feels good, but your friend might be hurt. True friends help each other, even if it means not winning.' },
      { text: 'Laugh and run faster', emoji: '😂', isCorrect: false, feedback: "Laughing at others' struggles is not kind.", wrongReason: 'Laughing when someone falls is mean and hurtful. How would you feel if someone laughed when you fell?' },
      { text: 'Stop and help them up', emoji: '🤝', isCorrect: true, feedback: 'Beautiful! Helping a friend shows true kindness!' },
      { text: "Pretend you didn't see", emoji: '🙈', isCorrect: false, feedback: "Ignoring someone who needs help isn't kind.", wrongReason: 'Pretending not to see someone who needs help is like walking away. Good friends look out for each other.' },
    ],
    skill: 'empathy',
    difficulty: 'hard',
  },
  {
    id: 'hard-4',
    story: "🎨 You made a drawing but someone says it's not very good.",
    question: 'How can you respond in a good way?',
    options: [
      { text: 'Cry and give up', emoji: '😢', isCorrect: false, feedback: "It's okay to feel sad, but don't give up!", wrongReason: 'Feeling sad is okay, but giving up means you stop trying. Everyone starts somewhere, and practice makes you better!' },
      { text: '"Thanks, I\'m still learning!"', emoji: '🌟', isCorrect: true, feedback: 'Amazing attitude! Everyone improves with practice!' },
      { text: 'Yell at them', emoji: '😤', isCorrect: false, feedback: "Yelling doesn't help anyone feel better.", wrongReason: 'Yelling will not make your drawing better or change their opinion. Staying calm shows maturity!' },
      { text: 'Never draw again', emoji: '✋', isCorrect: false, feedback: "Don't stop doing what you love!", wrongReason: 'Giving up something you enjoy because of one comment means they win. Keep practicing and you will improve!' },
    ],
    skill: 'emotion',
    difficulty: 'hard',
  },
  {
    id: 'hard-5',
    story: '📱 Your friend is playing on a phone and ignoring you during playdate.',
    question: 'What would you do?',
    options: [
      { text: 'Grab the phone away', emoji: '✋', isCorrect: false, feedback: "Taking things isn't respectful.", wrongReason: 'Grabbing things from others is rude and could start a fight. Use your words instead!' },
      { text: 'Kindly ask to play together', emoji: '💬', isCorrect: true, feedback: 'Perfect! Using words to express feelings is the best way!' },
      { text: 'Go home without saying anything', emoji: '🚶', isCorrect: false, feedback: 'Try talking first before leaving.', wrongReason: 'Leaving without saying why does not solve the problem. Your friend might not even realize they were ignoring you!' },
      { text: 'Start yelling', emoji: '📢', isCorrect: false, feedback: 'Yelling might make things worse.', wrongReason: 'Yelling will make your friend upset and will not help. Speaking calmly works much better!' },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
  },
];

// Get questions from localStorage or use defaults
export const getStoredQuestions = (): Question[] => {
  const stored = localStorage.getItem('thinkfeel_questions');
  if (stored) {
    return JSON.parse(stored);
  }
  return defaultQuestions;
};

// Save questions to localStorage
export const saveQuestions = (questions: Question[]) => {
  localStorage.setItem('thinkfeel_questions', JSON.stringify(questions));
};

// Get game settings from localStorage or use defaults
export const getStoredSettings = (): GameSettings => {
  const stored = localStorage.getItem('thinkfeel_settings');
  if (stored) {
    return JSON.parse(stored);
  }
  return defaultGameSettings;
};

// Save game settings to localStorage
export const saveSettings = (settings: GameSettings) => {
  localStorage.setItem('thinkfeel_settings', JSON.stringify(settings));
};

export const getQuestionsByDifficulty = (difficulty: 'easy' | 'medium' | 'hard'): Question[] => {
  const questions = getStoredQuestions();
  return questions.filter(q => q.difficulty === difficulty);
};

export const getRandomQuestions = (difficulty: 'easy' | 'medium' | 'hard', count: number): Question[] => {
  const filtered = getQuestionsByDifficulty(difficulty);
  const shuffled = [...filtered].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};
