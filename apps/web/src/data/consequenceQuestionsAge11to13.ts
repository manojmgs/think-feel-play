/**
 * Consequence Questions for Ages 11-13 (Preteens/Middle School)
 * Added January 24, 2026 - Phase 1 Implementation
 *
 * Per MASTER_DESIGN_FRAMEWORK requirements:
 * - Multi-step consequences
 * - Systems thinking required
 * - Hidden variables introduced
 * - Long-term hints about choices
 * - 4-5 nuanced options
 */

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const consequenceQuestionsAge11to13: ConsequenceQuestion[] = [
  // ============================================
  // Academic Integrity
  // ============================================
  {
    id: 'preteens-cheating-1',
    scenario: {
      setup: "During a math test, you notice your friend copying answers from someone's paper. Your friend is usually a good student but has been stressed about grades lately. The teacher hasn't noticed.",
      character: "You",
      emotion: "conflicted",
      otherCharacters: ["Friend", "Teacher"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Focus on your own test and don't get involved",
        consequence: {
          immediate: "You finish your test. Later, your friend gets caught on a different test and faces serious consequences. They wonder why you didn't say anything.",
          characterReaction: "guilty",
          situationChange: "worsens",
          longTermHint: "Your friend learns the hard way, and your friendship feels strained",
        },
        thinkingPattern: "Avoidance + Bystander effect",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'b',
        action: "Raise your hand and tell the teacher what you saw",
        consequence: {
          immediate: "The teacher investigates. Your friend gets a zero and everyone knows you reported them. Your friend stops talking to you.",
          characterReaction: "hurt",
          situationChange: "worsens",
          longTermHint: "You did the 'right' thing but lost a friendship. You wonder if there was a better way.",
        },
        thinkingPattern: "Rule enforcement without relationship repair",
        helpfulness: 3,
        emoji: "🚨",
      },
      {
        id: 'c',
        action: "After the test, talk to your friend privately about what you saw",
        consequence: {
          immediate: "Your friend is defensive at first, then admits they panicked. You encourage them to talk to the teacher before grades are posted. They do, and face consequences but keep their integrity.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Your friend thanks you later for caring enough to have a hard conversation",
        },
        thinkingPattern: "Ethical intervention + Supportive accountability",
        helpfulness: 5,
        emoji: "💭",
      },
      {
        id: 'd',
        action: "Help your friend study better so they don't feel the need to cheat in the future",
        consequence: {
          immediate: "You start studying together. But your friend still cheated on this test and got away with it. The behavior might continue.",
          characterReaction: "worried",
          situationChange: "stays-same",
          longTermHint: "Preventing future problems doesn't address the current ethical issue",
        },
        thinkingPattern: "Prevention without addressing current violation",
        helpfulness: 3,
        emoji: "📚",
      },
    ],
    reflection: {
      prompt: "What's the difference between 'snitching' and ethical responsibility? How do you balance friendship and integrity?",
      insightToReveal: "Real friends help each other make good choices, even when it's uncomfortable. Integrity matters more than convenience.",
    },
    skill: "problem-solving",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["academic-integrity", "friendship", "ethics", "courage"],
  },

  // ============================================
  // Social Media Responsibility
  // ============================================
  {
    id: 'preteens-social-media-post-1',
    scenario: {
      setup: "You see a funny video of someone from your school tripping and falling. It's embarrassing but kind of hilarious. Your friends are sharing it and saying you should post it too. The person in the video hasn't seen it yet.",
      character: "You",
      emotion: "conflicted",
      otherCharacters: ["Person in Video", "Friends", "Social Circle"],
    },
    challenge: "What do you do with the video?",
    choices: [
      {
        id: 'a',
        action: "Post it - everyone else is, and it's just for fun",
        consequence: {
          immediate: "You get likes and comments. But the next day, the person in the video is crying in the bathroom. They're humiliated and some people are calling them names.",
          characterReaction: "guilty",
          situationChange: "worsens",
          longTermHint: "What seemed harmless contributed to real pain. The video follows them for years.",
        },
        thinkingPattern: "Going along with the crowd + Short-term thinking",
        helpfulness: 1,
        emoji: "📱",
      },
      {
        id: 'b',
        action: "Delete the video and don't share it",
        consequence: {
          immediate: "Your friends ask why you didn't post it. You say it didn't feel right. Some friends respect it, others call you 'too sensitive.' The video still spreads from others.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "You don't contribute to the harm, but you wonder if you could have done more",
        },
        thinkingPattern: "Personal boundary-setting + Non-participation",
        helpfulness: 3,
        emoji: "🗑️",
      },
      {
        id: 'c',
        action: "Tell your friends this could really hurt someone and ask them not to share it",
        consequence: {
          immediate: "Some friends think you're overreacting, but a few agree and delete it. The spread slows down. The person in the video hears you tried to stop it and feels less alone.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Being the one who speaks up gives others permission to do the right thing",
        },
        thinkingPattern: "Social leadership + Empathetic influence",
        helpfulness: 5,
        emoji: "🛡️",
      },
      {
        id: 'd',
        action: "Message the person in the video privately to warn them and offer support",
        consequence: {
          immediate: "They're grateful you told them. It still hurts, but they know not everyone thinks it's funny. They ask you to help them talk to a teacher.",
          characterReaction: "nervous",
          situationChange: "improves",
          longTermHint: "Your kindness makes a real difference in how they handle the situation",
        },
        thinkingPattern: "Direct support + Allyship",
        helpfulness: 4,
        emoji: "💌",
      },
    ],
    reflection: {
      prompt: "How does digital permanence change the ethics of what we share? What responsibility do we have for content we spread?",
      insightToReveal: "What's 'just funny' to some is deeply painful to others. Digital actions have real-world consequences. Choose kindness.",
    },
    skill: "empathy",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["social-media", "cyberbullying", "empathy", "digital-citizenship"],
  },

  // ============================================
  // Peer Pressure - Stealing
  // ============================================
  {
    id: 'preteens-peer-pressure-stealing-1',
    scenario: {
      setup: "A group of kids you want to be friends with dares you to steal a candy bar from the convenience store. They say 'everyone does it' and call you scared when you hesitate. You've never stolen anything before.",
      character: "You",
      emotion: "nervous",
      otherCharacters: ["Peer Group", "Store Owner"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Steal the candy bar to prove you're not scared",
        consequence: {
          immediate: "You do it and they cheer. You feel sick to your stomach. Later that day, the store owner reviews cameras and calls your school. You face consequences and feel ashamed.",
          characterReaction: "regretful",
          situationChange: "worsens",
          longTermHint: "One bad decision creates a record that affects you for years. The 'friends' disappear when you face consequences.",
        },
        thinkingPattern: "Conformity + Values compromise",
        helpfulness: 1,
        emoji: "😔",
      },
      {
        id: 'b',
        action: "Say 'No thanks' and walk away from the situation",
        consequence: {
          immediate: "They call you names and exclude you from the group. It stings. But at lunch, a different kid approaches you and says they respect what you did.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Standing up for your values attracts better friends. A month later, one of the 'cool' kids gets in serious trouble.",
        },
        thinkingPattern: "Values-based decision + Self-respect",
        helpfulness: 5,
        emoji: "🚶",
      },
      {
        id: 'c',
        action: "Offer to buy the candy for everyone instead",
        consequence: {
          immediate: "You spend your allowance. They accept but still pressure you to steal next time. You've delayed the problem but not solved it.",
          characterReaction: "worried",
          situationChange: "stays-same",
          longTermHint: "Trying to please everyone by compromising your values just postpones difficult decisions",
        },
        thinkingPattern: "Compromise without boundary-setting",
        helpfulness: 2,
        emoji: "💰",
      },
      {
        id: 'd',
        action: "Say 'I don't need to prove anything' and suggest doing something else",
        consequence: {
          immediate: "One person laughs at you, but another says 'actually, yeah, this is stupid.' You all end up playing basketball instead. The pressure dissolves.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Offering an alternative gives people an 'out' from peer pressure. You become known as someone with backbone.",
        },
        thinkingPattern: "Confident refusal + Alternative suggestion",
        helpfulness: 5,
        emoji: "💪",
      },
    ],
    reflection: {
      prompt: "What's the difference between 'looking cool' and actually being confident? What kind of friends are worth having?",
      insightToReveal: "Real confidence comes from knowing your values and sticking to them. Anyone who pressures you to do something you know is wrong isn't a real friend.",
    },
    skill: "problem-solving",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["peer-pressure", "integrity", "courage", "friendship"],
  },

  // ============================================
  // Time Management & Priorities
  // ============================================
  {
    id: 'preteens-time-management-1',
    scenario: {
      setup: "You have a big history project due Monday (it's Friday), basketball practice Saturday morning, your best friend's birthday party Saturday afternoon, and you promised to help your younger sibling with their science fair Sunday. You're already exhausted.",
      character: "You",
      emotion: "overwhelmed",
      otherCharacters: ["Coach", "Best Friend", "Younger Sibling", "Parents"],
    },
    challenge: "How do you handle all these commitments?",
    choices: [
      {
        id: 'a',
        action: "Try to do everything and hope you can manage",
        consequence: {
          immediate: "You rush through all of it. Your project is mediocre, you're exhausted at the party, and you barely help your sibling. By Sunday night you're in tears and nothing feels done well.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "Overcommitting means you can't do anything with quality. You learn to say no.",
        },
        thinkingPattern: "People-pleasing + Lack of prioritization",
        helpfulness: 1,
        emoji: "😰",
      },
      {
        id: 'b',
        action: "Tell your best friend you can't make the party because of your project",
        consequence: {
          immediate: "Your friend is hurt but understands. You finish your project well. Later your friend says they get it, but you still feel like you let them down.",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "Sometimes you have to disappoint people, but communication helps them understand",
        },
        thinkingPattern: "Academic prioritization + Relationship sacrifice",
        helpfulness: 3,
        emoji: "📚",
      },
      {
        id: 'c',
        action: "Talk to each person and create a realistic plan together",
        consequence: {
          immediate: "Coach lets you come late to practice. You go to part of the party. Your sibling agrees to work while you're at the party. You spend Sunday morning on your project. Everything gets done well enough.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "People are often flexible when you communicate honestly and ask for help",
        },
        thinkingPattern: "Collaborative problem-solving + Honest communication",
        helpfulness: 5,
        emoji: "📅",
      },
      {
        id: 'd',
        action: "Skip your commitments and spend the weekend playing video games to de-stress",
        consequence: {
          immediate: "It feels good temporarily. By Sunday night you're panicked - nothing is done. You stay up all night and bomb your project. Everyone is disappointed.",
          characterReaction: "regretful",
          situationChange: "worsens",
          longTermHint: "Avoidance makes problems bigger. You learn that rest needs to be planned, not escape.",
        },
        thinkingPattern: "Avoidance + Procrastination",
        helpfulness: 1,
        emoji: "🎮",
      },
    ],
    reflection: {
      prompt: "How do you know when you're overcommitted? What's the difference between being busy and being overwhelmed?",
      insightToReveal: "You can't do everything perfectly. Learning to prioritize, communicate, and ask for flexibility is a crucial life skill. It's okay to say no.",
    },
    skill: "problem-solving",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["time-management", "priorities", "stress", "communication"],
  },

  // ============================================
  // Exclusion & Allyship
  // ============================================
  {
    id: 'preteens-exclusion-1',
    scenario: {
      setup: "Your friend group is planning a sleepover. Everyone is invited except Riley, who is part of your larger friend circle. When you ask why, they say Riley is 'annoying' and 'weird.' You actually like Riley and think they're funny.",
      character: "You",
      emotion: "conflicted",
      otherCharacters: ["Riley", "Friend Group"],
    },
    challenge: "What do you do?",
    choices: [
      {
        id: 'a',
        action: "Go to the sleepover and don't say anything about Riley",
        consequence: {
          immediate: "You have fun, but you see Riley at school Monday looking sad. They know about the sleepover from social media. You avoid eye contact with them.",
          characterReaction: "guilty",
          situationChange: "worsens",
          longTermHint: "Riley slowly drifts away from the whole group. You wonder if you could have been a better friend.",
        },
        thinkingPattern: "Passive bystanding + Prioritizing popularity",
        helpfulness: 1,
        emoji: "😶",
      },
      {
        id: 'b',
        action: "Tell your friends that excluding Riley isn't cool and you won't come if they're not invited",
        consequence: {
          immediate: "There's awkward silence. Then one friend says 'actually, yeah, that's mean.' They invite Riley. Your friend group learns to be more inclusive.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Standing up for someone earns respect. Riley becomes a good friend. Your group becomes known for being welcoming.",
        },
        thinkingPattern: "Courageous allyship + Values-driven leadership",
        helpfulness: 5,
        emoji: "🦸",
      },
      {
        id: 'c',
        action: "Hang out with Riley separately so they don't feel left out",
        consequence: {
          immediate: "Riley appreciates it, but they still know they were excluded. You feel like you're living a double life between two friend groups.",
          characterReaction: "conflicted",
          situationChange: "stays-same",
          longTermHint: "Private support helps but doesn't address the larger exclusion problem",
        },
        thinkingPattern: "Individual support without systemic change",
        helpfulness: 3,
        emoji: "🤐",
      },
      {
        id: 'd',
        action: "Go to the sleepover but text Riley to apologize and explain",
        consequence: {
          immediate: "Riley thanks you for being honest but is still hurt. You feel conflicted all night. Riley starts hanging out with different people and seems happier.",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "Acknowledging the hurt helps, but doesn't change the fact that you chose the group over the person",
        },
        thinkingPattern: "Acknowledgment without action",
        helpfulness: 2,
        emoji: "📱",
      },
    ],
    reflection: {
      prompt: "What makes someone 'cool enough' to include? How do group dynamics create exclusion? What does real friendship look like?",
      insightToReveal: "Exclusion hurts. Being the one who stands up and includes others takes courage, but it defines what kind of person - and friend - you want to be.",
    },
    skill: "empathy",
    ageGroup: "11-13",
    difficulty: "hard",
    tags: ["exclusion", "allyship", "friendship", "courage", "inclusion"],
  },
];

export default consequenceQuestionsAge11to13;
