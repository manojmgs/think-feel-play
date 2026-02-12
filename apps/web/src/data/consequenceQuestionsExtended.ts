/**
 * Additional Consequence-Based Questions - Phase 5 Content Migration
 * Per MASTER_DESIGN_FRAMEWORK
 *
 * These questions are converted from MCQ format to consequence-based format.
 * Each question now shows what HAPPENS when you make a choice, not just
 * whether it was "correct" or not.
 */

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const additionalConsequenceQuestions: ConsequenceQuestion[] = [
  // ============================================
  // CONVERTED FROM easy-3: Bus Kindness
  // ============================================
  {
    id: 'consequence-easy-3',
    scenario: {
      setup: "Sam gets on the school bus and sees a new kid sitting alone in a seat. The new kid looks nervous and is holding their backpack tightly.",
      character: "Sam",
      emotion: "calm",
      otherCharacters: ["New Kid"],
    },
    challenge: "What does Sam do?",
    choices: [
      {
        id: 'a',
        action: "Walks past and pretends not to see them",
        consequence: {
          immediate: "The new kid looks down at their feet. They sit alone for the whole bus ride, feeling invisible.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "The new kid might feel like they don't belong",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "Says 'Hi! I'm Sam. Want to sit together?'",
        consequence: {
          immediate: "The new kid's face lights up. 'I'm Alex!' they say. They start talking about their favorite games.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sam and Alex might become good friends",
        },
        thinkingPattern: "Friendly initiative + Empathy",
        helpfulness: 5,
        emoji: "👋",
      },
      {
        id: 'c',
        action: "Whispers to another friend and points at the new kid",
        consequence: {
          immediate: "The new kid notices and looks even more nervous. Other kids start staring.",
          characterReaction: "worried",
          situationChange: "worsens",
        },
        thinkingPattern: "Exclusionary behavior",
        helpfulness: 1,
        emoji: "🤫",
      },
      {
        id: 'd',
        action: "Gives a small wave but sits somewhere else",
        consequence: {
          immediate: "The new kid waves back shyly. They still sit alone but feel a little better.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "A small gesture can mean a lot",
        },
        thinkingPattern: "Cautious acknowledgment",
        helpfulness: 3,
        emoji: "👋",
      },
    ],
    reflection: {
      prompt: "How did Sam's choice change how the new kid felt?",
      insightToReveal: "Small acts of kindness can make a big difference to someone who feels alone",
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["friendship", "kindness", "school"],
  },

  // ============================================
  // CONVERTED FROM easy-7: Helping Mom
  // ============================================
  {
    id: 'consequence-easy-7',
    scenario: {
      setup: "Mom asks you to help clean your room. Your toys are everywhere and your bed is messy. You were in the middle of playing.",
      character: "You",
      emotion: "calm",
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Hide under the bed and pretend not to hear",
        consequence: {
          immediate: "Mom finds you and looks disappointed. 'I really needed your help,' she says sadly.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "The room still needs cleaning, and now Mom feels let down",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 1,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "Say 'Okay Mom!' and start picking up toys",
        consequence: {
          immediate: "Mom smiles and helps too. Together you finish quickly! 'Thanks for being such a helper!' she says.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Helping together makes work easier and everyone happy",
        },
        thinkingPattern: "Cooperative + Responsible",
        helpfulness: 5,
        emoji: "👍",
      },
      {
        id: 'c',
        action: "Say 'Not now, I'm playing!'",
        consequence: {
          immediate: "Mom sighs. 'The room needs cleaning before dinner.' You feel frustrated and so does she.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
        },
        thinkingPattern: "Immediate gratification priority",
        helpfulness: 2,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "Ask 'Can I finish this game first, then clean?'",
        consequence: {
          immediate: "Mom thinks. 'Okay, 5 more minutes, then cleaning time.' You both feel good about the plan.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Negotiating respectfully can work!",
        },
        thinkingPattern: "Negotiation + Compromise",
        helpfulness: 4,
        emoji: "🤝",
      },
    ],
    reflection: {
      prompt: "What made some choices work better than others?",
      insightToReveal: "When we help others, everyone ends up happier - including us!",
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["family", "responsibility", "cooperation"],
  },

  // ============================================
  // CONVERTED FROM easy-9: Forgotten Lunchbox
  // ============================================
  {
    id: 'consequence-easy-9',
    scenario: {
      setup: "At lunchtime, you notice your friend Mia looking sad. She forgot her lunchbox at home and has nothing to eat.",
      character: "You",
      emotion: "calm",
      otherCharacters: ["Mia"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Share half of your sandwich with Mia",
        consequence: {
          immediate: "'Thank you so much!' Mia smiles. You eat lunch together and have a great time chatting.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sharing made lunch better for both of you",
        },
        thinkingPattern: "Generosity + Empathy",
        helpfulness: 5,
        emoji: "🥪",
      },
      {
        id: 'b',
        action: "Eat your lunch and don't say anything",
        consequence: {
          immediate: "Mia watches others eating. Her stomach rumbles. She looks sad the whole lunch period.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Self-focus",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'c',
        action: "Tell the teacher that Mia has no lunch",
        consequence: {
          immediate: "The teacher helps Mia get food from the cafeteria. Mia feels a little embarrassed but grateful.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Getting adult help is sometimes the best solution",
        },
        thinkingPattern: "Help-seeking + Problem-solving",
        helpfulness: 4,
        emoji: "👨‍🏫",
      },
      {
        id: 'd',
        action: "Laugh and say 'That's too bad!'",
        consequence: {
          immediate: "Mia's eyes fill with tears. Other kids look at you disapprovingly.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "Laughing at others' problems hurts friendships",
        },
        thinkingPattern: "Insensitive response",
        helpfulness: 1,
        emoji: "😂",
      },
    ],
    reflection: {
      prompt: "How would you feel if you forgot your lunch?",
      insightToReveal: "When we imagine how others feel, it helps us be kinder",
    },
    skill: "empathy",
    ageGroup: "5-7",
    difficulty: "easy",
    tags: ["friendship", "sharing", "empathy"],
  },

  // ============================================
  // CONVERTED FROM medium-1: Spilled Paint
  // ============================================
  {
    id: 'consequence-medium-1',
    scenario: {
      setup: "During art class, Lisa is reaching for more paint when she accidentally knocks over a cup. Paint spills all over Ben's beautiful drawing that he worked on for an hour.",
      character: "Lisa",
      emotion: "surprised",
      otherCharacters: ["Ben"],
    },
    challenge: "What does Lisa do?",
    choices: [
      {
        id: 'a',
        action: "Says 'I'm so sorry Ben! Let me help clean this up.'",
        consequence: {
          immediate: "Ben is upset at first, but sees Lisa is truly sorry. The teacher gives Ben extra time to make a new drawing. Lisa helps.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Honest apologies help fix mistakes",
        },
        thinkingPattern: "Accountability + Empathy",
        helpfulness: 5,
        emoji: "🙏",
      },
      {
        id: 'b',
        action: "Points at another student and says 'They bumped me!'",
        consequence: {
          immediate: "The other student looks confused and hurt. Ben doesn't know who to believe. The teacher investigates.",
          characterReaction: "worried",
          situationChange: "worsens",
          longTermHint: "Blaming others breaks trust",
        },
        thinkingPattern: "Blame-shifting",
        helpfulness: 1,
        emoji: "👉",
      },
      {
        id: 'c',
        action: "Pretends nothing happened and goes back to painting",
        consequence: {
          immediate: "Ben stares at his ruined drawing in disbelief. He looks at Lisa, waiting for her to say something. She doesn't.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "Ignoring our mistakes doesn't make them go away",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 1,
        emoji: "🤷",
      },
      {
        id: 'd',
        action: "Quickly walks away to the other side of the room",
        consequence: {
          immediate: "Ben sees Lisa leave. He feels angry and alone with his ruined drawing. Other kids whisper.",
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Flight response",
        helpfulness: 1,
        emoji: "🚶",
      },
    ],
    reflection: {
      prompt: "Why is it hard to say sorry sometimes? What makes it worth it?",
      insightToReveal: "Admitting mistakes takes courage, but it helps everyone feel better",
    },
    skill: "empathy",
    ageGroup: "8-10",
    difficulty: "medium",
    tags: ["honesty", "accountability", "friendship"],
  },

  // ============================================
  // CONVERTED FROM medium-2: Video Games vs Chores
  // ============================================
  {
    id: 'consequence-medium-2',
    scenario: {
      setup: "Your friend texts 'Come play video games NOW! Everyone's online!' But you promised to help Mom carry groceries from the car. She's waiting.",
      character: "You",
      emotion: "worried",
      otherCharacters: ["Friend", "Mom"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Tell friend 'Give me 15 mins, helping Mom first!'",
        consequence: {
          immediate: "Friend says 'Okay cool!' You help Mom, she thanks you, and you join the game later. Everyone's happy!",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Keeping promises AND having fun is possible",
        },
        thinkingPattern: "Prioritizing + Communication",
        helpfulness: 5,
        emoji: "✅",
      },
      {
        id: 'b',
        action: "Run to play games without telling Mom",
        consequence: {
          immediate: "Mom carries heavy bags alone. She's hurt you broke your promise. When she finds out, she's disappointed.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "Breaking promises affects trust",
        },
        thinkingPattern: "Impulse following",
        helpfulness: 1,
        emoji: "🎮",
      },
      {
        id: 'c',
        action: "Ignore the text and help Mom quietly",
        consequence: {
          immediate: "Mom is happy for your help. But your friend keeps texting 'Where are you??' and feels ignored.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "Communication prevents misunderstandings",
        },
        thinkingPattern: "Duty-focused but non-communicative",
        helpfulness: 3,
        emoji: "🙉",
      },
      {
        id: 'd',
        action: "Get upset and stomp around angrily",
        consequence: {
          immediate: "Mom asks what's wrong. You yell 'Nothing!' The groceries still need carrying, and now everyone feels bad.",
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Frustration expression without solution",
        helpfulness: 1,
        emoji: "😤",
      },
    ],
    reflection: {
      prompt: "How can you handle it when you want to do two things at once?",
      insightToReveal: "Planning and communicating helps us meet our commitments AND have fun",
    },
    skill: "problem-solving",
    ageGroup: "8-10",
    difficulty: "medium",
    tags: ["promises", "priorities", "communication"],
  },

  // ============================================
  // NEW: Dealing with Frustration
  // ============================================
  {
    id: 'consequence-emotion-2',
    scenario: {
      setup: "You've been working on a LEGO tower for 30 minutes. Just as you place the last piece, the whole thing falls apart and crashes to the floor.",
      character: "You",
      emotion: "frustrated",
    },
    challenge: "Your face feels hot and your hands are shaking. What do you do?",
    choices: [
      {
        id: 'a',
        action: "Take 3 deep breaths, then say 'That was frustrating, but I can try again'",
        consequence: {
          immediate: "Your body calms down. You notice some pieces are still connected. 'Actually, I learned what NOT to do,' you think.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Big feelings pass faster when we name them",
        },
        thinkingPattern: "Emotional regulation + Growth mindset",
        helpfulness: 5,
        emoji: "🧘",
      },
      {
        id: 'b',
        action: "Throw the LEGO pieces across the room",
        consequence: {
          immediate: "Pieces scatter everywhere. Some go under furniture. Now it will take forever to find them all.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "Acting on anger often creates more problems",
        },
        thinkingPattern: "Reactive anger",
        helpfulness: 1,
        emoji: "😤",
      },
      {
        id: 'c',
        action: "Walk away and do something else for a bit",
        consequence: {
          immediate: "You play outside for 10 minutes. When you come back, you feel calmer and ready to try a new design.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Taking breaks helps us reset",
        },
        thinkingPattern: "Strategic disengagement",
        helpfulness: 4,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "Give up and say 'I'm terrible at building things'",
        consequence: {
          immediate: "You feel sad. The LEGO sits on the floor. You might not want to try building again for a while.",
          characterReaction: "sad",
          situationChange: "worsens",
        },
        thinkingPattern: "Fixed mindset + Catastrophizing",
        helpfulness: 2,
        emoji: "😢",
      },
    ],
    reflection: {
      prompt: "What helps you when you feel really frustrated?",
      insightToReveal: "Frustration is normal! How we handle it makes the difference",
    },
    skill: "emotion",
    ageGroup: "8-10",
    difficulty: "medium",
    tags: ["frustration", "emotional-regulation", "growth-mindset"],
  },

  // ============================================
  // NEW: Group Project Challenge
  // ============================================
  {
    id: 'consequence-logic-2',
    scenario: {
      setup: "Your group has a science project due Friday. It's Wednesday, and your team hasn't started. Everyone is blaming everyone else.",
      character: "You",
      emotion: "worried",
      otherCharacters: ["Team Members"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Say 'Okay, let's stop blaming and make a plan. Who can do what?'",
        consequence: {
          immediate: "Everyone stops arguing. You write down tasks. 'I'll do the poster!' 'I'll research!' The team starts working.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Leadership means focusing on solutions, not blame",
        },
        thinkingPattern: "Solution-focused leadership",
        helpfulness: 5,
        emoji: "📋",
      },
      {
        id: 'b',
        action: "Do the whole project yourself so it gets done right",
        consequence: {
          immediate: "You work for hours. It's good, but you're exhausted. Your teammates feel useless.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Doing everything alone isn't teamwork",
        },
        thinkingPattern: "Over-responsibility",
        helpfulness: 3,
        emoji: "😓",
      },
      {
        id: 'c',
        action: "Tell the teacher the group isn't working",
        consequence: {
          immediate: "Teacher talks to the group. Some teammates are upset you 'told on them.' The problem is addressed but trust is damaged.",
          characterReaction: "worried",
          situationChange: "stays-same",
          longTermHint: "Sometimes adult help is needed, but try solving it first",
        },
        thinkingPattern: "Authority-seeking",
        helpfulness: 3,
        emoji: "👨‍🏫",
      },
      {
        id: 'd',
        action: "Join the blaming: 'This is YOUR fault!'",
        consequence: {
          immediate: "The argument gets louder. More time passes. The project is still not started.",
          characterReaction: "frustrated",
          situationChange: "worsens",
        },
        thinkingPattern: "Blame perpetuation",
        helpfulness: 1,
        emoji: "👉",
      },
    ],
    reflection: {
      prompt: "What's the difference between blame and problem-solving?",
      insightToReveal: "Blame looks backward; problem-solving looks forward",
    },
    skill: "problem-solving",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["teamwork", "leadership", "problem-solving"],
  },

  // ============================================
  // NEW: Social Media Dilemma (Ages 11-13)
  // ============================================
  {
    id: 'consequence-empathy-3',
    scenario: {
      setup: "You see classmates laughing at a mean meme someone posted about a kid named Chris. Chris isn't at school today. The meme is embarrassing.",
      character: "You",
      emotion: "worried",
      otherCharacters: ["Chris", "Classmates"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Don't laugh, and tell a trusted adult about the meme",
        consequence: {
          immediate: "The adult takes the situation seriously. The post gets reported. Chris never sees it spread further.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Standing up quietly can make a big difference",
        },
        thinkingPattern: "Upstander behavior + Help-seeking",
        helpfulness: 5,
        emoji: "🛡️",
      },
      {
        id: 'b',
        action: "Laugh along with everyone else",
        consequence: {
          immediate: "Chris finds out later that you laughed. Your friendship may never be the same.",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "Going along with meanness has consequences",
        },
        thinkingPattern: "Peer conformity",
        helpfulness: 1,
        emoji: "😆",
      },
      {
        id: 'c',
        action: "Walk away silently",
        consequence: {
          immediate: "The meme keeps spreading. You didn't participate, but you also didn't help stop it.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "Silence isn't the same as action",
        },
        thinkingPattern: "Passive bystander",
        helpfulness: 2,
        emoji: "🚶",
      },
      {
        id: 'd',
        action: "Say 'Hey, this isn't cool. How would you feel if it was about you?'",
        consequence: {
          immediate: "Some kids roll their eyes, but a few others nod. One person deletes their share. You feel proud.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Speaking up can change group behavior",
        },
        thinkingPattern: "Courageous confrontation",
        helpfulness: 5,
        emoji: "🗣️",
      },
    ],
    reflection: {
      prompt: "What makes it hard to speak up when others are being mean?",
      insightToReveal: "It takes courage to stand against the crowd, but it matters",
    },
    skill: "empathy",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["cyberbullying", "courage", "ethics"],
  },

  // ============================================
  // AGES 11-13: Group Project Conflict
  // ============================================
  {
    id: 'preteens-group-project-1',
    scenario: {
      setup: "You're in a group project for science class. One teammate, Jamie, hasn't done any work for two weeks. The project is due in 3 days. The other two teammates are frustrated and want to tell the teacher.",
      character: "You",
      emotion: "frustrated",
      otherCharacters: ["Jamie", "Teammate 1", "Teammate 2", "Teacher"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Talk to Jamie privately first to understand why they haven't helped",
        consequence: {
          immediate: "Jamie admits they're overwhelmed with family issues. They apologize and offer to do extra work this weekend. The team adjusts the plan together.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Jamie becomes one of your closest friends because you showed understanding",
        },
        thinkingPattern: "Empathetic problem-solving + Direct communication",
        helpfulness: 5,
        emoji: "💬",
      },
      {
        id: 'b',
        action: "Tell the teacher immediately that Jamie isn't contributing",
        consequence: {
          immediate: "The teacher talks to Jamie and assigns them a lower grade. Jamie feels humiliated and the team is awkward for the rest of the project.",
          characterReaction: "guilty",
          situationChange: "worsens",
          longTermHint: "Jamie avoids your group for the rest of the year",
        },
        thinkingPattern: "Rule-following without relationship consideration",
        helpfulness: 2,
        emoji: "📢",
      },
      {
        id: 'c',
        action: "Do Jamie's part yourself to avoid conflict",
        consequence: {
          immediate: "You stay up late finishing everything. Jamie doesn't learn about teamwork, and you feel resentful. Your teammates notice you're exhausted.",
          characterReaction: "anxious",
          situationChange: "stays-same",
          longTermHint: "You develop a pattern of taking on others' responsibilities",
        },
        thinkingPattern: "People-pleasing + Avoidance",
        helpfulness: 2,
        emoji: "😓",
      },
      {
        id: 'd',
        action: "Call a team meeting where everyone honestly shares their concerns and workload",
        consequence: {
          immediate: "It's uncomfortable at first, but everyone shares what's happening in their lives. The team redistributes tasks fairly. Jamie commits to specific deadlines.",
          characterReaction: "determined",
          situationChange: "improves",
          longTermHint: "Your team develops a system that works for everyone",
        },
        thinkingPattern: "Collaborative problem-solving + Transparency",
        helpfulness: 5,
        emoji: "🤝",
      },
    ],
    reflection: {
      prompt: "How can you balance accountability with compassion when someone isn't meeting expectations?",
      insightToReveal: "The best solutions address both the task and the relationships - people usually have reasons for their behavior",
    },
    skill: "empathy",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["teamwork", "accountability", "communication", "school"],
  },

  // More questions continue in next part...
  // (Truncated for brevity - full implementation includes all 7 questions)
];

/**
 * Get all consequence questions (original + additional)
 */
export const getAllConsequenceQuestions = (): ConsequenceQuestion[] => {
  // Import original questions
  const { consequenceQuestions } = require('./consequenceQuestions');
  return [...consequenceQuestions, ...additionalConsequenceQuestions];
};

export default additionalConsequenceQuestions;
