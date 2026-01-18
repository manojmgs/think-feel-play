/**
 * Consequence-Based Questions for Ages 14-17 (Critical Thinkers)
 * Phase 7: Extended Age Groups per MASTER_DESIGN_FRAMEWORK
 *
 * Per Framework Ages 14-17 Rules:
 * - Complex multi-stakeholder scenarios
 * - Ethical dilemmas with trade-offs
 * - Systems thinking required
 * - Abstract reasoning
 * - Real-world applications
 * - Nuanced consequences (no clearly "right" answer)
 */

import { ConsequenceQuestion } from '@/types/consequence';

export const consequenceQuestionsAge14to17: ConsequenceQuestion[] = [
  // ============================================
  // Ethical Dilemma: Academic Integrity
  // ============================================
  {
    id: 'teen-ethics-1',
    scenario: {
      setup: "You discover that your best friend copied your assignment word-for-word and submitted it as their own. The teacher hasn't noticed yet. Your friend has been struggling with mental health issues and falling behind in school.",
      character: "You",
      emotion: "worried",
      otherCharacters: ["Best Friend", "Teacher"],
    },
    challenge: "You have 24 hours before grades are posted. What do you do?",
    choices: [
      {
        id: 'a',
        action: "Talk to your friend privately and give them a chance to come clean to the teacher themselves",
        consequence: {
          immediate: "Your friend is embarrassed but grateful for the private approach. They admit they panicked. They decide to talk to the teacher together with you for support.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Giving people agency to fix their mistakes preserves dignity while maintaining integrity",
        },
        thinkingPattern: "Diplomatic accountability + Compassionate boundary-setting",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'b',
        action: "Report it to the teacher immediately - academic integrity must be upheld",
        consequence: {
          immediate: "The teacher thanks you. Your friend gets a zero and is devastated. They feel betrayed and your friendship is severely damaged.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Rules matter, but how we enforce them affects relationships",
        },
        thinkingPattern: "Rule-adherence without relationship consideration",
        helpfulness: 3,
        emoji: "👨‍🏫",
      },
      {
        id: 'c',
        action: "Say nothing - it's not worth damaging the friendship",
        consequence: {
          immediate: "Grades post. Later, the teacher notices similarities and investigates. Both of you are called in. Your silence is now also a problem.",
          characterReaction: "worried",
          situationChange: "worsens",
          longTermHint: "Avoiding conflict often creates bigger conflicts later",
        },
        thinkingPattern: "Conflict avoidance + Complicity",
        helpfulness: 2,
        emoji: "🙈",
      },
      {
        id: 'd',
        action: "Rewrite your own assignment to make them different enough to avoid detection",
        consequence: {
          immediate: "You spend hours redoing work you already completed. Your friend doesn't learn accountability. You resent having to cover for them.",
          characterReaction: "frustrated",
          situationChange: "worsens",
          longTermHint: "Enabling dishonesty hurts both people long-term",
        },
        thinkingPattern: "Enabling + Self-sacrifice without addressing root issue",
        helpfulness: 2,
        emoji: "✍️",
      },
    ],
    reflection: {
      prompt: "What factors made this decision complex? Were there any options that honored both integrity AND friendship?",
      insightToReveal: "Ethical dilemmas often require us to hold multiple values at once - honesty, loyalty, compassion. The best solutions usually involve direct communication.",
    },
    skill: "problem-solving",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["ethics", "friendship", "integrity", "communication"],
  },

  // ============================================
  // Systems Thinking: Social Media Impact
  // ============================================
  {
    id: 'teen-systems-1',
    scenario: {
      setup: "You're leading a school club and considering whether to create a TikTok account to increase membership and engagement. Some members are excited, others are concerned about privacy and the time it would require.",
      character: "You (Club President)",
      emotion: "calm",
      otherCharacters: ["Club Members", "Faculty Advisor"],
    },
    challenge: "The club votes next week. How do you approach this decision?",
    choices: [
      {
        id: 'a',
        action: "Create a structured pros/cons analysis, survey all members anonymously, and present both sides before the vote",
        consequence: {
          immediate: "Members feel heard and respected. The discussion is productive. Whatever the outcome, people feel the process was fair.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Good process leads to better outcomes and stronger buy-in",
        },
        thinkingPattern: "Democratic process + Systems analysis",
        helpfulness: 5,
        emoji: "📊",
      },
      {
        id: 'b',
        action: "Push for TikTok because you personally think it's a good idea and you're the president",
        consequence: {
          immediate: "Some members feel steamrolled. The TikTok launches but engagement is low because not everyone feels ownership.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Positional authority without consensus often leads to compliance without commitment",
        },
        thinkingPattern: "Authoritative decision-making",
        helpfulness: 2,
        emoji: "📱",
      },
      {
        id: 'c',
        action: "Delay the decision indefinitely to avoid conflict",
        consequence: {
          immediate: "The topic keeps coming up. Some members get frustrated with lack of progress. A few leave for a more decisive club.",
          characterReaction: "worried",
          situationChange: "worsens",
          longTermHint: "Avoiding decisions is itself a decision - often with costs",
        },
        thinkingPattern: "Decision paralysis",
        helpfulness: 2,
        emoji: "⏳",
      },
      {
        id: 'd',
        action: "Propose a time-limited pilot: try TikTok for one month, then evaluate with clear metrics",
        consequence: {
          immediate: "Members like the low-risk approach. The pilot provides real data. The final decision is evidence-based.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Experimentation reduces risk and builds shared understanding",
        },
        thinkingPattern: "Experimental mindset + Evidence-based decision-making",
        helpfulness: 5,
        emoji: "🧪",
      },
    ],
    reflection: {
      prompt: "What's the difference between making a decision and making a good decision process?",
      insightToReveal: "In group settings, HOW you decide is often as important as WHAT you decide. Good processes build trust even when people disagree with outcomes.",
    },
    skill: "logic",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["leadership", "decision-making", "systems-thinking"],
  },

  // ============================================
  // Perspective-Taking: Economic/Social Trade-off
  // ============================================
  {
    id: 'teen-perspective-1',
    scenario: {
      setup: "Your town is debating whether to allow a large retail company to build a new store. It would create 200 jobs but potentially close several small local businesses. Your family owns one of those small businesses.",
      character: "You",
      emotion: "worried",
      otherCharacters: ["Parents", "Unemployed Neighbors", "Small Business Owners"],
    },
    challenge: "You're asked to speak at the town hall meeting. What perspective do you share?",
    choices: [
      {
        id: 'a',
        action: "Acknowledge the complexity - jobs matter, but so does community character - and suggest conditions that might balance both",
        consequence: {
          immediate: "People on both sides feel heard. The town council decides to negotiate conditions with the company. Not everyone is happy, but most feel the process was fair.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Nuanced positions that acknowledge trade-offs often lead to better solutions",
        },
        thinkingPattern: "Systems thinking + Stakeholder analysis",
        helpfulness: 5,
        emoji: "⚖️",
      },
      {
        id: 'b',
        action: "Speak only against the store because it affects your family directly",
        consequence: {
          immediate: "Your passion is clear but some see it as self-interested. Unemployed neighbors feel you don't care about their need for jobs.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Single-perspective arguments often miss important considerations",
        },
        thinkingPattern: "Self-interested advocacy",
        helpfulness: 3,
        emoji: "🏪",
      },
      {
        id: 'c',
        action: "Stay silent because you have a conflict of interest",
        consequence: {
          immediate: "The debate happens without your input. You feel powerless. Your perspective - valid and important - wasn't heard.",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "Having a stake doesn't disqualify your voice - it's one perspective among many",
        },
        thinkingPattern: "Self-disqualification",
        helpfulness: 2,
        emoji: "🤐",
      },
      {
        id: 'd',
        action: "Interview people on all sides first, then present a summary of different perspectives even if you disagree with some",
        consequence: {
          immediate: "Your presentation is seen as fair and thoughtful. Council members ask follow-up questions. You're invited to join the planning committee.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Representing multiple perspectives builds credibility and influence",
        },
        thinkingPattern: "Journalistic approach + Intellectual humility",
        helpfulness: 5,
        emoji: "📝",
      },
    ],
    reflection: {
      prompt: "When you have a personal stake in an issue, how can you still think fairly about it?",
      insightToReveal: "Having a stake doesn't make us biased - refusing to consider other stakes does. The best thinkers acknowledge their position while still considering others.",
    },
    skill: "empathy",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["perspective-taking", "civic-engagement", "complexity"],
  },

  // ============================================
  // Future Self: Career vs. Passion Trade-off
  // ============================================
  {
    id: 'teen-future-1',
    scenario: {
      setup: "You've been accepted to two universities: one has a prestigious program in a practical field (engineering) that your parents prefer, the other has a strong arts program that aligns with your passion. Both cost similar amounts.",
      character: "You",
      emotion: "worried",
      otherCharacters: ["Parents", "Art Teacher", "Guidance Counselor"],
    },
    challenge: "You need to decide in two weeks. How do you approach this?",
    choices: [
      {
        id: 'a',
        action: "Research both paths deeply - talk to students and professionals in each field, understand what daily life looks like, then make YOUR decision",
        consequence: {
          immediate: "You learn surprising things about both paths. Your decision becomes clearer. Even your parents respect the thoughtfulness of your process.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Informed decisions, even if difficult, lead to less regret",
        },
        thinkingPattern: "Research-based + Self-directed decision-making",
        helpfulness: 5,
        emoji: "🔍",
      },
      {
        id: 'b',
        action: "Choose engineering to make your parents happy - you can always pursue art as a hobby",
        consequence: {
          immediate: "Parents are relieved. But in your first year, you feel disconnected from your studies. You keep wondering 'what if.'",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "Outsourcing major life decisions often leads to resentment",
        },
        thinkingPattern: "Compliance + Deferred dreams",
        helpfulness: 2,
        emoji: "👨‍👩‍👧",
      },
      {
        id: 'c',
        action: "Choose arts without discussing it with anyone - it's your life",
        consequence: {
          immediate: "You're excited but your parents are hurt they weren't consulted. The first semester is strained. They worry about your future.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Independence doesn't mean isolation - relationships matter in major decisions",
        },
        thinkingPattern: "Reactive independence",
        helpfulness: 3,
        emoji: "🎨",
      },
      {
        id: 'd',
        action: "Ask for a gap year to gain real-world experience in both fields before committing",
        consequence: {
          immediate: "Initially parents resist, but you present a structured plan. During the year, you discover you love aspects of both - and find a path combining them.",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "Sometimes the best decision is to gather more information before deciding",
        },
        thinkingPattern: "Strategic patience + Experiential learning",
        helpfulness: 5,
        emoji: "🌍",
      },
    ],
    reflection: {
      prompt: "How do you balance honoring others' input with making your own authentic choice?",
      insightToReveal: "The best life decisions integrate self-knowledge, research, and relationships - but ultimately, you have to live with the choice you make.",
    },
    skill: "problem-solving",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["life-decisions", "autonomy", "future-planning"],
  },
];

export default consequenceQuestionsAge14to17;
