import { contentRepository } from '@/services/storage/contentRepository';
import type { SkillType } from '@pequemente/shared/types/skillType';

export interface QuestionOption {
  text: string;
  emoji: string;
  isCorrect: boolean;
  feedback: string;
  wrongReason?: string;
}

export interface Question {
  id: string;
  story: string;
  question: string;
  options: QuestionOption[];
  // Backwards-compatible single 'skill' string for code that expects it
  skill: SkillType; // previously union; now dynamic

  // New: optional multiple skills/sub-skills support
  skills?: string[];
  subSkills?: string[];

  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  ageGroup?: '3-5' | '5-7' | '8-10' | '11-13' | '14-17' | 'college' | string;
  isPremium?: boolean;
  imageUrl?: string;
  competitionId?: string;

  // Translation/provenance metadata for backward-compatibility
  originalLanguage?: string;
  availableLanguages?: string[];
  translationStatus?: 'original-only' | 'pending-review' | 'approved';
  provenance?: 'human' | 'ai' | 'mixed';
  version?: number;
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
  // ==================== EASY QUESTIONS ====================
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
  {
    id: 'easy-6',
    story: '🌈 After the rain stops, a beautiful rainbow appears in the sky.',
    question: 'What makes a rainbow appear?',
    options: [
      { text: 'Magic paint', emoji: '🎨', isCorrect: false, feedback: 'Rainbows are made by nature, not paint!', wrongReason: 'Rainbows are not painted. They happen when sunlight shines through water drops in the air.' },
      { text: 'Sun and rain together', emoji: '☀️', isCorrect: true, feedback: 'Correct! Sunlight shining through raindrops makes a rainbow!' },
      { text: 'Clouds', emoji: '☁️', isCorrect: false, feedback: 'Clouds hold rain, but something else makes colors.', wrongReason: 'Clouds carry rain but do not make the colors. We need sunlight to create rainbow colors!' },
      { text: 'Wind', emoji: '💨', isCorrect: false, feedback: 'Wind blows things but does not make colors.', wrongReason: 'Wind moves air around but cannot create colors. Rainbows need both sunlight and water drops.' },
    ],
    skill: 'logic',
    difficulty: 'easy',
  },
  {
    id: 'easy-7',
    story: '🧹 Mom asks you to help clean your room.',
    question: 'What is the best thing to do?',
    options: [
      { text: 'Hide under the bed', emoji: '🙈', isCorrect: false, feedback: 'Hiding does not help anyone.', wrongReason: 'Hiding does not make the mess go away. Mom still needs help and you will have to clean later anyway!' },
      { text: 'Say okay and help', emoji: '👍', isCorrect: true, feedback: 'Great choice! Helping makes things easier for everyone!' },
      { text: 'Say no and walk away', emoji: '🚶', isCorrect: false, feedback: 'That is not being helpful.', wrongReason: 'Saying no to help is not kind. We should help our family because they help us too!' },
      { text: 'Cry loudly', emoji: '😭', isCorrect: false, feedback: 'Crying does not clean the room.', wrongReason: 'Crying will not make the cleaning go away. It is better to help and finish quickly so you can play!' },
    ],
    skill: 'empathy',
    difficulty: 'easy',
  },
  {
    id: 'easy-8',
    story: '🍦 Your little sister drops her ice cream cone on the ground.',
    question: 'How does she probably feel?',
    options: [
      { text: 'Proud', emoji: '🏆', isCorrect: false, feedback: 'Dropping ice cream is not something to be proud of.', wrongReason: 'We feel proud when we do something good. Dropping ice cream is an accident that makes us sad.' },
      { text: 'Upset', emoji: '😢', isCorrect: true, feedback: 'Yes! Losing a yummy treat would make anyone upset.' },
      { text: 'Sleepy', emoji: '😴', isCorrect: false, feedback: 'Dropping ice cream has nothing to do with sleep.', wrongReason: 'Being sleepy is about being tired. Losing a treat makes us feel sad and disappointed.' },
      { text: 'Brave', emoji: '💪', isCorrect: false, feedback: 'Being brave is about facing scary things.', wrongReason: 'Bravery is about facing fears. Dropping ice cream makes us feel sad, not brave.' },
    ],
    skill: 'emotion',
    difficulty: 'easy',
  },
  {
    id: 'easy-9',
    story: '🎒 You see your friend forgot their lunchbox at home.',
    question: 'What would be a nice thing to do?',
    options: [
      { text: 'Laugh at them', emoji: '😂', isCorrect: false, feedback: 'Laughing would hurt their feelings.', wrongReason: 'Laughing at someone who forgot something is mean. Everyone forgets things sometimes!' },
      { text: 'Share your lunch', emoji: '🥪', isCorrect: true, feedback: 'Wonderful! Sharing shows you care about your friend!' },
      { text: 'Eat extra loudly', emoji: '🍽️', isCorrect: false, feedback: 'That would make them feel worse.', wrongReason: 'Eating loudly in front of someone with no food is unkind. It would make them feel sad and left out.' },
      { text: 'Tell everyone', emoji: '📢', isCorrect: false, feedback: 'Telling everyone might embarrass them.', wrongReason: 'Telling everyone about your friend forgetting something could embarrass them. Help instead!' },
    ],
    skill: 'empathy',
    difficulty: 'easy',
  },
  {
    id: 'easy-10',
    story: '🌙 It is bedtime but you want to keep playing.',
    question: 'What should you do?',
    options: [
      { text: 'Scream and refuse', emoji: '😤', isCorrect: false, feedback: 'Screaming will not change bedtime.', wrongReason: 'Screaming upsets everyone and does not help. Sleep helps you grow strong and have energy to play tomorrow!' },
      { text: 'Go to bed nicely', emoji: '😴', isCorrect: true, feedback: 'Good thinking! Sleep helps you grow and feel great tomorrow!' },
      { text: 'Hide your toys', emoji: '🙈', isCorrect: false, feedback: 'Hiding toys does not change bedtime.', wrongReason: 'Hiding toys does not mean you can stay up. It just makes the morning messy!' },
      { text: 'Run around the house', emoji: '🏃', isCorrect: false, feedback: 'Running makes it harder to fall asleep.', wrongReason: 'Running around makes you more awake, not sleepy. It also upsets your parents.' },
    ],
    skill: 'problem-solving',
    difficulty: 'easy',
  },

  // ==================== MEDIUM QUESTIONS ====================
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
  {
    id: 'medium-6',
    story: '🎪 At the fair, your friend is too scared to go on a ride.',
    question: 'What should you do?',
    options: [
      { text: 'Make fun of them', emoji: '😂', isCorrect: false, feedback: 'Making fun of fears is not kind.', wrongReason: 'Everyone is scared of different things. Making fun of your friend would hurt their feelings and is not being a good friend.' },
      { text: 'Respect their feelings and do something else together', emoji: '💚', isCorrect: true, feedback: 'Great empathy! Good friends respect each other\'s feelings.' },
      { text: 'Leave them alone', emoji: '👋', isCorrect: false, feedback: 'Leaving a scared friend alone is not supportive.', wrongReason: 'A scared friend needs support, not to be left alone. You can find something fun to do together.' },
      { text: 'Force them to go', emoji: '💪', isCorrect: false, feedback: 'Forcing someone does not help their fear.', wrongReason: 'Forcing someone to face their fear can make it worse and is not respectful of their feelings.' },
    ],
    skill: 'empathy',
    difficulty: 'medium',
  },
  {
    id: 'medium-7',
    story: '🏠 You broke a vase while playing ball inside.',
    question: 'What is the right thing to do?',
    options: [
      { text: 'Hide the pieces', emoji: '🙈', isCorrect: false, feedback: 'Hiding it does not fix the problem.', wrongReason: 'Hiding broken pieces is dangerous and dishonest. Someone could get hurt and the truth will come out anyway.' },
      { text: 'Tell mom or dad and say sorry', emoji: '🗣️', isCorrect: true, feedback: 'Honest! Telling the truth and apologizing is always best.' },
      { text: 'Blame the dog', emoji: '🐕', isCorrect: false, feedback: 'Blaming others for your mistakes is lying.', wrongReason: 'Blaming an innocent pet is unfair and dishonest. The dog could get in trouble for something you did!' },
      { text: 'Pretend you don\'t know', emoji: '🤷', isCorrect: false, feedback: 'Pretending is like lying.', wrongReason: 'Pretending you do not know is lying. Being honest shows you are trustworthy and responsible.' },
    ],
    skill: 'problem-solving',
    difficulty: 'medium',
  },
  {
    id: 'medium-8',
    story: '👕 Your classmate is wearing the same shirt as you.',
    question: 'What would be a nice thing to say?',
    options: [
      { text: 'Tell them to change', emoji: '😤', isCorrect: false, feedback: 'They have every right to wear their shirt.', wrongReason: 'You cannot tell others what to wear. That would be bossy and hurt their feelings.' },
      { text: '"Cool! We\'re shirt twins today!"', emoji: '👯', isCorrect: true, feedback: 'Fun attitude! Matching can be something to smile about!' },
      { text: 'Ignore them all day', emoji: '🙄', isCorrect: false, feedback: 'Ignoring is not a kind response.', wrongReason: 'Ignoring someone because of their clothes is unkind. Matching clothes can be fun!' },
      { text: 'Tell everyone they copied you', emoji: '📢', isCorrect: false, feedback: 'They probably just have the same taste.', wrongReason: 'Accusing someone of copying is not fair. They probably bought their shirt before they even met you!' },
    ],
    skill: 'empathy',
    difficulty: 'medium',
  },
  {
    id: 'medium-9',
    story: '📺 It\'s your turn to pick the TV show, but your sister wants something different.',
    question: 'What is a fair solution?',
    options: [
      { text: 'Yell until you get your way', emoji: '😤', isCorrect: false, feedback: 'Yelling is not fair or kind.', wrongReason: 'Yelling does not solve problems. It just makes everyone upset and ruins TV time for everyone.' },
      { text: 'Take turns - you pick now, she picks next', emoji: '🤝', isCorrect: true, feedback: 'Fair! Taking turns makes everyone happy!' },
      { text: 'Turn off the TV', emoji: '📵', isCorrect: false, feedback: 'Then no one gets to watch.', wrongReason: 'Turning off the TV means no one has fun. Finding a way to share is better!' },
      { text: 'Tell mom to decide', emoji: '👩', isCorrect: false, feedback: 'You can try to solve this together first.', wrongReason: 'While asking a grownup can help, learning to share and take turns on your own is an important skill!' },
    ],
    skill: 'problem-solving',
    difficulty: 'medium',
  },
  {
    id: 'medium-10',
    story: '🎁 You got a toy you already have for your birthday.',
    question: 'What is the polite thing to do?',
    options: [
      { text: 'Say you hate it', emoji: '😠', isCorrect: false, feedback: 'That would hurt the gift-giver\'s feelings.', wrongReason: 'Saying you hate a gift is very hurtful. The person tried to make you happy!' },
      { text: 'Say thank you nicely', emoji: '🙏', isCorrect: true, feedback: 'Kind and polite! We appreciate the thought behind gifts.' },
      { text: 'Throw it away', emoji: '🗑️', isCorrect: false, feedback: 'That wastes a perfectly good toy.', wrongReason: 'Throwing away a gift is wasteful and disrespectful. You could give it to someone who needs it!' },
      { text: 'Cry loudly', emoji: '😭', isCorrect: false, feedback: 'Crying would make everyone feel bad.', wrongReason: 'Crying about a gift makes the giver feel terrible. They wanted to make you happy!' },
    ],
    skill: 'empathy',
    difficulty: 'medium',
  },

  // ==================== HARD QUESTIONS ====================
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
  {
    id: 'hard-6',
    story: '🎭 You see a kid being mean to another kid at the playground.',
    question: 'What should you do?',
    options: [
      { text: 'Join in the teasing', emoji: '😈', isCorrect: false, feedback: 'Joining mean behavior is never right.', wrongReason: 'Joining in makes you a bully too. Think about how the other kid feels!' },
      { text: 'Tell an adult or help the kid', emoji: '🦸', isCorrect: true, feedback: 'Brave! Standing up for others is heroic!' },
      { text: 'Walk away and ignore it', emoji: '🚶', isCorrect: false, feedback: 'Ignoring bullying lets it continue.', wrongReason: 'Walking away means the bullying continues. You can help by telling an adult or being kind to the kid being bullied.' },
      { text: 'Record it on a phone', emoji: '📱', isCorrect: false, feedback: 'Recording does not help the situation.', wrongReason: 'Recording someone being bullied does not help them. It could even make them feel worse!' },
    ],
    skill: 'empathy',
    difficulty: 'hard',
  },
  {
    id: 'hard-7',
    story: '⏰ You have homework to do but your favorite show is starting.',
    question: 'What is the most responsible choice?',
    options: [
      { text: 'Skip homework and watch TV', emoji: '📺', isCorrect: false, feedback: 'Homework is important for learning.', wrongReason: 'Skipping homework means you might not learn important things and could get in trouble at school.' },
      { text: 'Do homework first, watch later', emoji: '📚', isCorrect: true, feedback: 'Responsible choice! Work first, then fun is sweeter!' },
      { text: 'Do half of each', emoji: '🤔', isCorrect: false, feedback: 'Splitting focus means neither gets done well.', wrongReason: 'Doing both at once means you will not focus well on either. Better to finish one thing at a time!' },
      { text: 'Ask someone else to do homework', emoji: '👫', isCorrect: false, feedback: 'Your homework helps YOU learn.', wrongReason: 'Having someone else do your homework is cheating. You will not learn anything and could get in big trouble!' },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
  },
  {
    id: 'hard-8',
    story: '🎂 You forgot your best friend\'s birthday.',
    question: 'What should you do?',
    options: [
      { text: 'Pretend you remembered', emoji: '🎭', isCorrect: false, feedback: 'Pretending is like lying.', wrongReason: 'Pretending you remembered when you did not is dishonest. Your friend will probably know you are not being truthful.' },
      { text: 'Apologize and celebrate late', emoji: '🎉', isCorrect: true, feedback: 'Honest and thoughtful! Late is better than never!' },
      { text: 'Say birthdays are not important', emoji: '🤷', isCorrect: false, feedback: 'That would hurt your friend\'s feelings.', wrongReason: 'Saying birthdays do not matter dismisses your friend\'s feelings. To them, it is special!' },
      { text: 'Avoid your friend', emoji: '🙈', isCorrect: false, feedback: 'Avoiding does not fix anything.', wrongReason: 'Avoiding your friend will hurt them even more. They will wonder why you are not talking to them!' },
    ],
    skill: 'empathy',
    difficulty: 'hard',
  },
  {
    id: 'hard-9',
    story: '🧮 A store gives you extra change by mistake.',
    question: 'What is the honest thing to do?',
    options: [
      { text: 'Keep it quietly', emoji: '🤫', isCorrect: false, feedback: 'Keeping extra money is like taking something that is not yours.', wrongReason: 'The extra money is not yours. Keeping it is like stealing, even if it was their mistake.' },
      { text: 'Return the extra money', emoji: '💰', isCorrect: true, feedback: 'Honest and kind! The cashier will be grateful!' },
      { text: 'Ask for even more', emoji: '🤑', isCorrect: false, feedback: 'That would be taking advantage.', wrongReason: 'Asking for more when you know it is wrong is greedy and dishonest.' },
      { text: 'Run away quickly', emoji: '🏃', isCorrect: false, feedback: 'Running away does not make it right.', wrongReason: 'Running away shows you know it was wrong. Being honest is always the right choice!' },
    ],
    skill: 'logic',
    difficulty: 'hard',
  },
  {
    id: 'hard-10',
    story: '🤔 Two friends want you to play with them at the same time, but in different places.',
    question: 'How can you handle this fairly?',
    options: [
      { text: 'Choose one and ignore the other', emoji: '👆', isCorrect: false, feedback: 'Ignoring a friend would hurt their feelings.', wrongReason: 'Completely ignoring one friend will make them feel left out and sad. Both friends matter!' },
      { text: 'Suggest all three play together', emoji: '👫', isCorrect: true, feedback: 'Creative solution! Including everyone is great!' },
      { text: 'Go home instead', emoji: '🏠', isCorrect: false, feedback: 'Then no one gets to play with you.', wrongReason: 'Going home means you miss out on fun and both friends are disappointed. There are better solutions!' },
      { text: 'Get angry at both', emoji: '😤', isCorrect: false, feedback: 'They both just want to play with you!', wrongReason: 'Both friends care about you! Getting angry at them for wanting to play is unfair.' },
    ],
    skill: 'problem-solving',
    difficulty: 'hard',
  },
];

// Get questions from localStorage or use defaults
export const getStoredQuestions = (): Question[] => {
  return contentRepository.getQuestions();
};

// Save questions to localStorage
export const saveQuestions = (questions: Question[]) => {
  contentRepository.saveQuestions(questions);
};

// Get game settings from localStorage or use defaults
export const getStoredSettings = (): GameSettings => {
  return contentRepository.getSettings();
};

// Save game settings to localStorage
export const saveGameSettings = (settings: GameSettings) => {
  contentRepository.saveSettings(settings);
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
