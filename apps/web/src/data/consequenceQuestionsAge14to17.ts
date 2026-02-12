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

import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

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

  // ============================================
  // Social Media: Authenticity vs Curated Image
  // ============================================
  {
    id: 'teen-social-media-1',
    scenario: {
      setup: "You've been curating your social media to show only the highlights. A close friend posts vulnerably about their struggles with anxiety. Your post about 'perfect summer vibes' goes up the same day. You notice the contrast and wonder if you're being authentic.",
      character: "You",
      emotion: "conflicted",
      otherCharacters: ["Friend", "Social Circle"],
    },
    challenge: "How do you approach your online presence going forward?",
    choices: [
      {
        id: 'a',
        action: "Delete the 'perfect' post and share something honest about your own challenges",
        consequence: {
          immediate: "Some people are surprised. Your friend messages 'thank you for being real.' A few others share their own struggles. You feel more connected.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Authenticity creates space for deeper connections, though it feels vulnerable at first",
        },
        thinkingPattern: "Authentic self-disclosure + Vulnerability",
        helpfulness: 5,
        emoji: "💭",
      },
      {
        id: 'b',
        action: "Keep posting highlights but add occasional 'real talk' posts for balance",
        consequence: {
          immediate: "Your feed feels more balanced. Some followers appreciate the realness, others scroll past. You maintain both sides of yourself.",
          characterReaction: "calm",
          situationChange: "improves",
          longTermHint: "Finding a middle ground allows you to be yourself while respecting your comfort zone",
        },
        thinkingPattern: "Balanced approach + Gradual authenticity",
        helpfulness: 4,
        emoji: "⚖️",
      },
      {
        id: 'c',
        action: "Continue as before - everyone knows social media isn't 'real life'",
        consequence: {
          immediate: "Your feed stays polished. But you notice feeling disconnected from friends who are being more vulnerable. You wonder if anyone knows the real you.",
          characterReaction: "worried",
          situationChange: "stays-same",
          longTermHint: "Maintaining a curated image can feel safe but may prevent authentic connection",
        },
        thinkingPattern: "Self-protection through curation",
        helpfulness: 2,
        emoji: "📸",
      },
      {
        id: 'd',
        action: "Take a break from social media to figure out who you are without it",
        consequence: {
          immediate: "The first few days feel weird. Then you notice you're more present. You realize how much mental energy went into curating your image.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Sometimes stepping back helps you reconnect with your authentic self",
        },
        thinkingPattern: "Self-awareness + Boundary-setting",
        helpfulness: 5,
        emoji: "🌱",
      },
    ],
    reflection: {
      prompt: "How does your online persona relate to your authentic self? What are you protecting or projecting?",
      insightToReveal: "The tension between authenticity and curation on social media reflects a deeper question: Who am I when no one's watching?",
    },
    skill: "empathy",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["social-media", "authenticity", "identity", "vulnerability", "mental-health"],
  },

  // ============================================
  // Environmental Ethics: Individual vs Systemic Change
  // ============================================
  {
    id: 'teen-environment-1',
    scenario: {
      setup: "You've learned about climate change and want to make a difference. You notice your school uses tons of single-use plastics. You could change your own habits, organize a student campaign, or acknowledge that individual action feels meaningless compared to corporate pollution.",
      character: "You",
      emotion: "frustrated",
      otherCharacters: ["School Administration", "Student Body", "Local Community"],
    },
    challenge: "Where do you focus your energy?",
    choices: [
      {
        id: 'a',
        action: "Start a student-led campaign to make your school zero-waste",
        consequence: {
          immediate: "You present a proposal to the principal. It's slow at first, but 15 students join. After 3 months, the cafeteria reduces plastic by 60%.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Systemic change starts with organized collective action, even if it starts small",
        },
        thinkingPattern: "Systems thinking + Collective action",
        helpfulness: 5,
        emoji: "♻️",
      },
      {
        id: 'b',
        action: "Focus on your own choices - bring reusable containers, bike to school, reduce consumption",
        consequence: {
          immediate: "Your habits change. You feel good about your choices. A few friends notice and follow. But the school waste stays the same.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "Personal choices matter for values and modeling, but don't create systemic change alone",
        },
        thinkingPattern: "Personal integrity + Modeling",
        helpfulness: 3,
        emoji: "🚴",
      },
      {
        id: 'c',
        action: "Research and share information about corporate responsibility instead",
        consequence: {
          immediate: "You post well-researched content. Some people engage. You feel informed but notice the disconnect between awareness and action.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Information is necessary but not sufficient for change",
        },
        thinkingPattern: "Education-focused approach",
        helpfulness: 2,
        emoji: "📚",
      },
      {
        id: 'd',
        action: "Do all three - change your habits, educate others, AND organize collective action",
        consequence: {
          immediate: "It's exhausting at first. But combining personal practice, education, and organizing creates momentum. Others see you 'walk the talk' and join.",
          characterReaction: "determined",
          situationChange: "improves",
          longTermHint: "Real change requires consistency across personal, social, and systemic levels",
        },
        thinkingPattern: "Multi-level systems approach",
        helpfulness: 5,
        emoji: "🌍",
      },
    ],
    reflection: {
      prompt: "How do you balance personal responsibility with the need for systemic change?",
      insightToReveal: "The most effective change happens when individual actions align with collective organizing and systemic advocacy.",
    },
    skill: "problem-solving",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["environment", "systems-thinking", "activism", "leadership", "ethics"],
  },

  // ============================================
  // Mental Health: Asking for Help
  // ============================================
  {
    id: 'teen-mental-health-1',
    scenario: {
      setup: "You've been feeling overwhelmed for weeks - trouble sleeping, losing interest in things you used to love, feeling like you're just going through motions. You know you should probably talk to someone but feel like you 'should' be able to handle it yourself.",
      character: "You",
      emotion: "worried",
      otherCharacters: ["Parent", "School Counselor", "Close Friend"],
    },
    challenge: "What do you do about how you've been feeling?",
    choices: [
      {
        id: 'a',
        action: "Tell a parent honestly: 'I think I need to talk to someone professional about how I'm feeling'",
        consequence: {
          immediate: "Your parent is worried but grateful you spoke up. They help you find a therapist. The first session is awkward, but by the third, you start feeling less alone.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Getting professional help early prevents things from getting worse and teaches you emotional literacy",
        },
        thinkingPattern: "Help-seeking + Self-advocacy",
        helpfulness: 5,
        emoji: "💚",
      },
      {
        id: 'b',
        action: "Talk to the school counselor first to see if it's 'serious enough' for therapy",
        consequence: {
          immediate: "The counselor listens and validates your feelings. They explain that what you're describing sounds like it would benefit from professional support. They help you make a plan.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "There's no threshold for 'serious enough' - if you're struggling, you deserve support",
        },
        thinkingPattern: "Cautious help-seeking",
        helpfulness: 4,
        emoji: "🗣️",
      },
      {
        id: 'c',
        action: "Try self-help first - meditation apps, exercise, better sleep habits",
        consequence: {
          immediate: "Some things help a little. Exercise feels good temporarily. But the heaviness doesn't really lift. You wonder if you're just not trying hard enough.",
          characterReaction: "frustrated",
          situationChange: "stays-same",
          longTermHint: "Self-care is important but isn't always enough for mental health challenges",
        },
        thinkingPattern: "Self-reliance approach",
        helpfulness: 2,
        emoji: "🧘",
      },
      {
        id: 'd',
        action: "Tell a close friend and see how they think you should handle it",
        consequence: {
          immediate: "Your friend is supportive but doesn't know what to say. They suggest you talk to an adult. Talking helped you feel less alone, but you still need professional support.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "Friends are important support, but trained professionals have tools that peers don't",
        },
        thinkingPattern: "Peer support seeking",
        helpfulness: 3,
        emoji: "👥",
      },
    ],
    reflection: {
      prompt: "What made it hard to ask for help? What changed when you finally did (or didn't)?",
      insightToReveal: "Asking for help isn't weakness - it's self-awareness. Mental health is health, and treating it early makes a huge difference.",
    },
    skill: "emotion",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["mental-health", "help-seeking", "self-care", "vulnerability", "wellness"],
  },

  // ============================================
  // Diversity & Inclusion: Speaking Up
  // ============================================
  {
    id: 'teen-diversity-1',
    scenario: {
      setup: "During lunch, someone at your table makes a casually racist joke. People laugh uncomfortably. You notice your friend who's the target of the stereotype looks down and quiet. No one says anything.",
      character: "You",
      emotion: "conflicted",
      otherCharacters: ["Friend", "Joke-Teller", "Lunch Group"],
    },
    challenge: "What do you do in this moment?",
    choices: [
      {
        id: 'a',
        action: "Say immediately: 'That's not cool' and change the subject",
        consequence: {
          immediate: "There's awkward silence. The joke-teller looks defensive. But your friend catches your eye and mouths 'thank you.' Others look relieved someone spoke up.",
          characterReaction: "nervous",
          situationChange: "improves",
          longTermHint: "Quick intervention stops harm and shows you won't be a bystander, even when it's uncomfortable",
        },
        thinkingPattern: "Immediate boundary-setting",
        helpfulness: 4,
        emoji: "🛑",
      },
      {
        id: 'b',
        action: "Check in with your friend privately after lunch",
        consequence: {
          immediate: "Your friend appreciates you asking, but wishes someone had said something in the moment. They felt alone when everyone laughed.",
          characterReaction: "sad",
          situationChange: "stays-same",
          longTermHint: "Private support helps but doesn't address the public harm or set group norms",
        },
        thinkingPattern: "Private support without public stance",
        helpfulness: 3,
        emoji: "💬",
      },
      {
        id: 'c',
        action: "Pull the joke-teller aside later and explain why it wasn't okay",
        consequence: {
          immediate: "They're defensive at first, but in private they listen better. They didn't realize the impact. They awkwardly apologize to your friend the next day.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Private education can work but requires the harmed person to wait for resolution",
        },
        thinkingPattern: "Educational intervention",
        helpfulness: 4,
        emoji: "👨‍🏫",
      },
      {
        id: 'd',
        action: "Say nothing - you don't want to make it worse or seem 'too sensitive'",
        consequence: {
          immediate: "The conversation continues. Your friend leaves early. That night they text: 'does anyone even care?' You feel guilty for staying silent.",
          characterReaction: "guilty",
          situationChange: "worsens",
          longTermHint: "Silence in the face of harm can feel like agreement to those being harmed",
        },
        thinkingPattern: "Bystander effect",
        helpfulness: 1,
        emoji: "🙈",
      },
    ],
    reflection: {
      prompt: "What makes it hard to speak up in the moment? What would you need to do it next time?",
      insightToReveal: "Being an ally means using your voice even when it's uncomfortable - especially when it's uncomfortable.",
    },
    skill: "empathy",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["diversity", "inclusion", "allyship", "courage", "social-justice"],
  },

  // ============================================
  // Relationships: Healthy Boundaries
  // ============================================
  {
    id: 'teen-relationships-1',
    scenario: {
      setup: "You've been dating someone for 3 months. They're great most of the time, but lately they text constantly, get upset if you don't respond quickly, and make comments about your friends 'taking you away from them.' It feels like affection but also... pressure?",
      character: "You",
      emotion: "conflicted",
      otherCharacters: ["Partner", "Close Friend", "Parent"],
    },
    challenge: "How do you handle this situation?",
    choices: [
      {
        id: 'a',
        action: "Have a direct conversation: 'I care about you, but I need some space to have my own life too'",
        consequence: {
          immediate: "They get upset and say you don't care anymore. After some tough conversations, they either respect your boundaries (healthy) or guilt-trip you (red flag).",
          characterReaction: "nervous",
          situationChange: "improves",
          longTermHint: "Healthy relationships can handle boundary conversations; toxic ones resist them",
        },
        thinkingPattern: "Boundary-setting + Direct communication",
        helpfulness: 5,
        emoji: "💬",
      },
      {
        id: 'b',
        action: "Talk to a trusted adult or friend about whether this behavior is normal",
        consequence: {
          immediate: "They help you see this is controlling behavior, not love. They support you in having the boundary conversation or ending the relationship if needed.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Outside perspective helps you see patterns you might normalize",
        },
        thinkingPattern: "Seeking perspective + Reality-testing",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'c',
        action: "Try to be more available to make them happy and reduce the tension",
        consequence: {
          immediate: "They're happy when you're available, but the demands increase. You start skipping activities with friends. You feel more isolated.",
          characterReaction: "anxious",
          situationChange: "worsens",
          longTermHint: "Accommodating controlling behavior reinforces it and erodes your sense of self",
        },
        thinkingPattern: "People-pleasing + Boundary erosion",
        helpfulness: 1,
        emoji: "😟",
      },
      {
        id: 'd',
        action: "End the relationship - you recognize these as warning signs",
        consequence: {
          immediate: "It's painful and they try to guilt you. But you feel lighter almost immediately. Friends say you seem like yourself again.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Ending an unhealthy relationship early protects your wellbeing and models self-respect",
        },
        thinkingPattern: "Self-protection + Red flag recognition",
        helpfulness: 5,
        emoji: "🚪",
      },
    ],
    reflection: {
      prompt: "How do you know the difference between healthy closeness and controlling behavior?",
      insightToReveal: "Healthy love feels secure and expansive. Controlling behavior feels anxious and restrictive. Trust your gut when something feels off.",
    },
    skill: "empathy",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["relationships", "boundaries", "red-flags", "self-respect", "healthy-relationships"],
  },

  // ============================================
  // Substance Use: Peer Pressure & Decision Making
  // ============================================
  {
    id: 'teen-substance-1',
    scenario: {
      setup: "You're at a party where people are drinking. Your close friends aren't pressuring you, but it's there. You've never drunk before. Part of you is curious, part feels like you should know your own mind, and part worries about consequences.",
      character: "You",
      emotion: "conflicted",
      otherCharacters: ["Friends", "Host", "Ride Home"],
    },
    challenge: "How do you navigate this situation?",
    choices: [
      {
        id: 'a',
        action: "Decide clearly ahead of time: 'I'm not drinking tonight' and stick to it",
        consequence: {
          immediate: "A few people offer, you say 'I'm good' and they move on. You have fun sober. You drive friends home safely. You feel good about your choice.",
          characterReaction: "proud",
          situationChange: "improves",
          longTermHint: "Pre-committing to a choice makes it easier to stick to it in the moment",
        },
        thinkingPattern: "Pre-commitment + Autonomous decision-making",
        helpfulness: 5,
        emoji: "💪",
      },
      {
        id: 'b',
        action: "Have one drink to see what it's like, but set a clear limit",
        consequence: {
          immediate: "You try it, don't like it much. You switch to soda. The experience demystifies it. You realize you can make choices without peer pressure.",
          characterReaction: "calm",
          situationChange: "stays-same",
          longTermHint: "Experimenting with clear boundaries can satisfy curiosity while maintaining control",
        },
        thinkingPattern: "Controlled experimentation + Self-monitoring",
        helpfulness: 3,
        emoji: "🤔",
      },
      {
        id: 'c',
        action: "Leave the party - you're not comfortable with the situation",
        consequence: {
          immediate: "You text a parent for a ride. Friends understand. You feel relieved at home. You realize you don't need to stay in situations that don't feel right.",
          characterReaction: "relieved",
          situationChange: "improves",
          longTermHint: "Removing yourself from pressure situations is a strong form of self-advocacy",
        },
        thinkingPattern: "Exit strategy + Self-protection",
        helpfulness: 5,
        emoji: "🚪",
      },
      {
        id: 'd',
        action: "Go along with what others are doing to avoid standing out",
        consequence: {
          immediate: "You drink more than planned. You feel sick. You can't drive home. You wake up regretting it and wondering why you didn't stick to your values.",
          characterReaction: "regretful",
          situationChange: "worsens",
          longTermHint: "Abandoning your values for social acceptance often leads to regret and lost self-trust",
        },
        thinkingPattern: "Conformity + Peer pressure response",
        helpfulness: 1,
        emoji: "😔",
      },
    ],
    reflection: {
      prompt: "What helps you make decisions that align with your values when there's social pressure?",
      insightToReveal: "Real confidence comes from knowing your values and acting on them, even when it means standing out.",
    },
    skill: "problem-solving",
    ageGroup: "14-17",
    difficulty: "expert",
    tags: ["substance-use", "peer-pressure", "decision-making", "values", "self-advocacy"],
  },
];

export default consequenceQuestionsAge14to17;
