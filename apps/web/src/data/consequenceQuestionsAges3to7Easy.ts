/**
 * Easy-Level Consequence Questions for Ages 3-7
 * Perfect for children just starting their learning journey
 *
 * Design Principles:
 * - 2-3 choices maximum (not overwhelming)
 * - Character-based stories (not "You")
 * - Very short text (1-2 sentences)
 * - Clear cause-effect
 * - Positive reinforcement focus
 */

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const consequenceQuestionsAges3to7Easy: ConsequenceQuestion[] = [
  // ============================================
  // 1. SHARING CRAYONS
  // ============================================
  {
    id: 'easy-sharing-crayons-1',
    scenario: {
      setup: "Mia has 3 crayons. Her friend asks, 'Can I use one?'",
      character: "Mia",
      emotion: "happy",
      otherCharacters: ["Friend"],
    },
    challenge: "What does Mia do?",
    choices: [
      {
        id: 'a',
        action: "Mia shares a crayon and smiles",
        consequence: {
          immediate: "Friend is happy! They color together and have fun.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sharing makes friends happy and everyone has more fun",
        },
        thinkingPattern: "Kindness + Sharing",
        helpfulness: 5,
        emoji: "🎨",
      },
      {
        id: 'b',
        action: "Mia says 'No, they're all mine!'",
        consequence: {
          immediate: "Friend feels sad and walks away. Mia colors alone.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "Not sharing can make friends feel sad",
        },
        thinkingPattern: "Keeping everything",
        helpfulness: 1,
        emoji: "😔",
      },
      {
        id: 'c',
        action: "Mia says 'Let's take turns!'",
        consequence: {
          immediate: "They take turns with the crayons. Both get to color!",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Taking turns is a great way to share fairly",
        },
        thinkingPattern: "Fair sharing + Turn-taking",
        helpfulness: 5,
        emoji: "🔄",
      },
    ],
    reflection: {
      prompt: "How do you think the friend felt?",
      insightToReveal: "Sharing makes everyone happy and we can play together",
    },
    skill: "empathy",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["sharing", "friendship", "kindness"],
  },

  // ============================================
  // 2. TURN-TAKING AT PLAYGROUND
  // ============================================
  {
    id: 'easy-turns-swing-1',
    scenario: {
      setup: "Two kids both want to use the swing. There's only one swing.",
      character: "Sam",
      emotion: "worried",
      otherCharacters: ["Other Kid"],
    },
    challenge: "What's the fair thing to do?",
    choices: [
      {
        id: 'a',
        action: "Sam says 'Let's take turns! You go first'",
        consequence: {
          immediate: "The other kid is happy! They swing, then Sam gets a turn.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Taking turns means everyone gets a chance",
        },
        thinkingPattern: "Fair play + Patience",
        helpfulness: 5,
        emoji: "⚖️",
      },
      {
        id: 'b',
        action: "Sam runs and grabs the swing first",
        consequence: {
          immediate: "The other kid cries. A teacher comes over and is disappointed.",
          characterReaction: "guilty",
          situationChange: "worsens",
          longTermHint: "Pushing ahead hurts others and isn't fair",
        },
        thinkingPattern: "Me first",
        helpfulness: 1,
        emoji: "🏃",
      },
      {
        id: 'c',
        action: "Sam suggests 'Let's find another game together'",
        consequence: {
          immediate: "They find the slide and play together! Both have fun.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sometimes finding a new activity solves the problem",
        },
        thinkingPattern: "Problem-solving + Flexibility",
        helpfulness: 4,
        emoji: "🎪",
      },
    ],
    reflection: {
      prompt: "What happens when we share and take turns?",
      insightToReveal: "Taking turns is fair and everyone gets to play",
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["turn-taking", "fairness", "sharing"],
  },

  // ============================================
  // 3. ASKING FOR HELP
  // ============================================
  {
    id: 'easy-ask-help-1',
    scenario: {
      setup: "Leo's toy is stuck on a high shelf. He can't reach it.",
      character: "Leo",
      emotion: "frustrated",
      otherCharacters: ["Mom", "Dad"],
    },
    challenge: "What should Leo do?",
    choices: [
      {
        id: 'a',
        action: "Leo asks an adult 'Can you help me, please?'",
        consequence: {
          immediate: "Mom helps Leo get the toy down. Leo says 'Thank you!'",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Asking for help is smart! Adults are happy to help",
        },
        thinkingPattern: "Asking for help + Saying thanks",
        helpfulness: 5,
        emoji: "🙋",
      },
      {
        id: 'b',
        action: "Leo tries to climb up himself",
        consequence: {
          immediate: "Leo falls and gets hurt. He cries. Mom has to help him.",
          characterReaction: "hurt",
          situationChange: "worsens",
          longTermHint: "Climbing can be dangerous - it's safer to ask for help",
        },
        thinkingPattern: "Trying alone when it's unsafe",
        helpfulness: 1,
        emoji: "🧗",
      },
      {
        id: 'c',
        action: "Leo cries and yells loudly",
        consequence: {
          immediate: "Mom comes but is worried. She asks 'What's wrong?' Leo is still upset.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Using words works better than crying",
        },
        thinkingPattern: "Getting upset instead of asking",
        helpfulness: 2,
        emoji: "😭",
      },
    ],
    reflection: {
      prompt: "When should we ask for help?",
      insightToReveal: "It's smart to ask for help when we need it",
    },
    skill: "problem-solving",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["asking-for-help", "safety", "communication"],
  },

  // ============================================
  // 4. SAYING SORRY
  // ============================================
  {
    id: 'easy-sorry-bump-1',
    scenario: {
      setup: "Zoe is running and bumps into her friend by accident. Friend falls down.",
      character: "Zoe",
      emotion: "worried",
      otherCharacters: ["Friend"],
    },
    challenge: "What should Zoe do?",
    choices: [
      {
        id: 'a',
        action: "Zoe says 'I'm sorry! Are you okay?' and helps friend up",
        consequence: {
          immediate: "Friend says 'I'm okay, it was an accident.' They're still friends.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Saying sorry helps friends feel better",
        },
        thinkingPattern: "Apologizing + Helping",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'b',
        action: "Zoe runs away without saying anything",
        consequence: {
          immediate: "Friend is hurt and confused. Friend feels sad that Zoe didn't care.",
          characterReaction: "guilty",
          situationChange: "worsens",
          longTermHint: "Running away makes it worse - friends need to hear 'sorry'",
        },
        thinkingPattern: "Avoiding",
        helpfulness: 1,
        emoji: "🏃",
      },
      {
        id: 'c',
        action: "Zoe says 'It was an accident' but doesn't say sorry",
        consequence: {
          immediate: "Friend feels a bit better but still wishes Zoe said sorry.",
          characterReaction: "confused",
          situationChange: "stays-same",
          longTermHint: "Explaining is good, but saying sorry is important too",
        },
        thinkingPattern: "Explaining without apologizing",
        helpfulness: 3,
        emoji: "🤷",
      },
    ],
    reflection: {
      prompt: "Why is it important to say sorry?",
      insightToReveal: "Saying sorry helps friends feel better and stay friends",
    },
    skill: "empathy",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["apology", "empathy", "friendship"],
  },

  // ============================================
  // 5. BEING KIND
  // ============================================
  {
    id: 'easy-kind-sad-1',
    scenario: {
      setup: "Emma sees her friend sitting alone on the bench. Friend looks sad.",
      character: "Emma",
      emotion: "worried",
      otherCharacters: ["Friend"],
    },
    challenge: "What can Emma do?",
    choices: [
      {
        id: 'a',
        action: "Emma sits next to friend and asks 'Are you okay?'",
        consequence: {
          immediate: "Friend smiles a little and says 'Thanks for asking.' They talk together.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Being there for a friend helps them feel better",
        },
        thinkingPattern: "Kindness + Caring",
        helpfulness: 5,
        emoji: "💝",
      },
      {
        id: 'b',
        action: "Emma goes to play without saying anything",
        consequence: {
          immediate: "Friend stays sad and alone. Friend wishes someone cared.",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "Ignoring sad friends makes them feel more alone",
        },
        thinkingPattern: "Ignoring",
        helpfulness: 1,
        emoji: "👋",
      },
      {
        id: 'c',
        action: "Emma waves and says 'Want to play with me?'",
        consequence: {
          immediate: "Friend smiles and joins Emma! Playing together makes friend happy.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Inviting someone to play is a kind way to help",
        },
        thinkingPattern: "Including others + Kindness",
        helpfulness: 5,
        emoji: "🎈",
      },
    ],
    reflection: {
      prompt: "How can we help when a friend is sad?",
      insightToReveal: "Being kind and including friends makes everyone happy",
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["kindness", "empathy", "friendship", "inclusion"],
  },

  // ============================================
  // 6. WAITING PATIENTLY
  // ============================================
  {
    id: 'easy-wait-lunch-1',
    scenario: {
      setup: "It's almost lunchtime. Ben is very hungry but lunch isn't ready yet.",
      character: "Ben",
      emotion: "frustrated",
      otherCharacters: ["Mom"],
    },
    challenge: "What should Ben do while waiting?",
    choices: [
      {
        id: 'a',
        action: "Ben plays with toys quietly while waiting",
        consequence: {
          immediate: "Time goes faster! Soon lunch is ready. Mom says 'Good job waiting!'",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Staying busy helps time pass faster",
        },
        thinkingPattern: "Patience + Distraction",
        helpfulness: 5,
        emoji: "🧸",
      },
      {
        id: 'b',
        action: "Ben whines 'I'm hungry NOW!' over and over",
        consequence: {
          immediate: "Mom gets stressed. Lunch still takes the same time. Ben is still hungry.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "Whining doesn't make things happen faster",
        },
        thinkingPattern: "Impatience + Complaining",
        helpfulness: 1,
        emoji: "😤",
      },
      {
        id: 'c',
        action: "Ben asks 'Can I help you, Mom?'",
        consequence: {
          immediate: "Mom is happy! Ben helps set the table. Lunch is ready soon!",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Helping makes waiting time useful and makes parents happy",
        },
        thinkingPattern: "Helpfulness + Patience",
        helpfulness: 5,
        emoji: "🍽️",
      },
    ],
    reflection: {
      prompt: "What helps us wait when we want something?",
      insightToReveal: "Playing or helping makes waiting easier and more fun",
    },
    skill: "emotion",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["patience", "waiting", "self-control"],
  },

  // ============================================
  // 7. CLEANING UP
  // ============================================
  {
    id: 'easy-cleanup-toys-1',
    scenario: {
      setup: "Toys are all over the floor. Mom says 'Time to clean up!'",
      character: "Alex",
      emotion: "calm",
      otherCharacters: ["Mom"],
    },
    challenge: "What does Alex do?",
    choices: [
      {
        id: 'a',
        action: "Alex starts putting toys in the toy box",
        consequence: {
          immediate: "The room gets clean! Mom says 'Great job!' and gives Alex a hug.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Cleaning up makes parents happy and the room nice",
        },
        thinkingPattern: "Responsibility + Following directions",
        helpfulness: 5,
        emoji: "🧹",
      },
      {
        id: 'b',
        action: "Alex says 'I don't want to!' and keeps playing",
        consequence: {
          immediate: "Mom is disappointed. Alex has to clean up anyway, but without TV time.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "Not listening means missing fun activities later",
        },
        thinkingPattern: "Refusing",
        helpfulness: 1,
        emoji: "🙅",
      },
      {
        id: 'c',
        action: "Alex says 'Can we make it a game?'",
        consequence: {
          immediate: "Mom smiles! They race to see who's faster. Cleanup is fun!",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Making work into a game makes it more fun",
        },
        thinkingPattern: "Creative problem-solving",
        helpfulness: 5,
        emoji: "🎮",
      },
    ],
    reflection: {
      prompt: "Why is it important to clean up our toys?",
      insightToReveal: "Cleaning up keeps our space nice and makes parents happy",
    },
    skill: "problem-solving",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["responsibility", "cleanup", "following-directions"],
  },

  // ============================================
  // 8. MAKING FRIENDS
  // ============================================
  {
    id: 'easy-new-friend-1',
    scenario: {
      setup: "There's a new kid at the park. They're sitting alone.",
      character: "Maya",
      emotion: "calm",
      otherCharacters: ["New Kid"],
    },
    challenge: "What can Maya do?",
    choices: [
      {
        id: 'a',
        action: "Maya walks over and says 'Hi! I'm Maya. Want to play?'",
        consequence: {
          immediate: "New kid smiles big! They say 'Yes!' and become friends.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Being friendly helps make new friends",
        },
        thinkingPattern: "Friendly + Welcoming",
        helpfulness: 5,
        emoji: "👋",
      },
      {
        id: 'b',
        action: "Maya stares but doesn't say anything",
        consequence: {
          immediate: "New kid feels uncomfortable. They stay alone and sad.",
          characterReaction: "worried",
          situationChange: "stays-same",
          longTermHint: "Just looking doesn't help - we need to say hello",
        },
        thinkingPattern: "Shy + Not acting",
        helpfulness: 2,
        emoji: "👀",
      },
      {
        id: 'c',
        action: "Maya asks her friend to come meet the new kid together",
        consequence: {
          immediate: "All three kids play together! New kid is so happy to have friends.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Including others in our group makes everyone feel welcome",
        },
        thinkingPattern: "Including + Teamwork",
        helpfulness: 5,
        emoji: "👥",
      },
    ],
    reflection: {
      prompt: "How does it feel to be the new kid?",
      insightToReveal: "Saying hello and including others helps them feel welcome",
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["making-friends", "inclusion", "welcoming"],
  },

  // ============================================
  // 9. HANDLING DISAPPOINTMENT
  // ============================================
  {
    id: 'easy-lost-game-1',
    scenario: {
      setup: "Jack and his friend play a game. Jack loses.",
      character: "Jack",
      emotion: "sad",
      otherCharacters: ["Friend"],
    },
    challenge: "What does Jack do?",
    choices: [
      {
        id: 'a',
        action: "Jack says 'Good game!' and smiles",
        consequence: {
          immediate: "Friend is happy! Friend says 'Want to play again?' They have more fun.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Being a good sport means more friends and more games",
        },
        thinkingPattern: "Good sportsmanship",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'b',
        action: "Jack gets mad and says 'You cheated!'",
        consequence: {
          immediate: "Friend feels hurt. Friend doesn't want to play with Jack anymore.",
          characterReaction: "angry",
          situationChange: "worsens",
          longTermHint: "Getting mad when we lose makes friends not want to play",
        },
        thinkingPattern: "Poor sportsmanship",
        helpfulness: 1,
        emoji: "😠",
      },
      {
        id: 'c',
        action: "Jack says 'I'll try harder next time!'",
        consequence: {
          immediate: "Jack feels better! Friend says 'You played well!' They're both happy.",
          characterReaction: "determined",
          situationChange: "improves",
          longTermHint: "Trying to improve is better than staying upset",
        },
        thinkingPattern: "Growth mindset",
        helpfulness: 5,
        emoji: "💪",
      },
    ],
    reflection: {
      prompt: "What can we learn when we lose a game?",
      insightToReveal: "Losing is okay - we can try again and have fun playing",
    },
    skill: "emotion",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["disappointment", "sportsmanship", "resilience"],
  },

  // ============================================
  // 10. HELPING OTHERS
  // ============================================
  {
    id: 'easy-help-carry-1',
    scenario: {
      setup: "Dad is carrying heavy grocery bags. He looks tired.",
      character: "Lily",
      emotion: "worried",
      otherCharacters: ["Dad"],
    },
    challenge: "What can Lily do?",
    choices: [
      {
        id: 'a',
        action: "Lily asks 'Can I help carry something, Dad?'",
        consequence: {
          immediate: "Dad smiles! Lily carries a small bag. Dad says 'Thank you, sweetie!'",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Helping family makes them happy and proud of us",
        },
        thinkingPattern: "Helpfulness + Caring",
        helpfulness: 5,
        emoji: "🛍️",
      },
      {
        id: 'b',
        action: "Lily runs inside to watch TV",
        consequence: {
          immediate: "Dad struggles alone with all the bags. Dad feels a bit sad.",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "Not helping when someone needs us can hurt their feelings",
        },
        thinkingPattern: "Not noticing others need help",
        helpfulness: 1,
        emoji: "📺",
      },
      {
        id: 'c',
        action: "Lily opens the door wide for Dad",
        consequence: {
          immediate: "Dad says 'Good thinking!' and walks in easily. He's grateful.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Small acts of help make a big difference",
        },
        thinkingPattern: "Thoughtfulness",
        helpfulness: 4,
        emoji: "🚪",
      },
    ],
    reflection: {
      prompt: "How does helping others make you feel?",
      insightToReveal: "Helping others makes them happy and makes us feel good inside",
    },
    skill: "empathy",
    ageGroup: "3-5",
    difficulty: "easy",
    tags: ["helping", "family", "kindness"],
  },
];

export default consequenceQuestionsAges3to7Easy;
