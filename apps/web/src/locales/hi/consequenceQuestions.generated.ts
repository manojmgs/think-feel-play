import { ConsequenceQuestion } from '@pequemente/shared/types/consequence';

export const consequenceQuestionsHIGen: Record<string, any> = {
  'empathy-001': {
    scenario: {
      setup: "[TODO HI] Max is playing with his favorite toy car. His friend Leo comes over and grabs it without asking.",
    },
    challenge: "[TODO HI] Max feels his face getting hot. What does Max do next?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Takes a deep breath and says 'Leo, I was playing with that. Can you ask first?'",
      },
      {
        id: 'b',
        action: "[TODO HI] calm",
      },
      {
        id: 'c',
        action: "[TODO HI] Grabs the toy back quickly",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
      {
        id: 'e',
        action: "[TODO HI] Walks away and finds a grown-up",
      },
    ],
  },
  'a': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Takes a deep breath and says 'Leo, I was playing with that. Can you ask first?'",
      },
      {
        id: 'b',
        action: "[TODO HI] calm",
      },
      {
        id: 'c',
        action: "[TODO HI] Grabs the toy back quickly",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
      {
        id: 'e',
        action: "[TODO HI] Walks away and finds a grown-up",
      },
      {
        id: 'f',
        action: "[TODO HI] relieved",
      },
    ],
  },
  'b': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Grabs the toy back quickly",
      },
      {
        id: 'b',
        action: "[TODO HI] frustrated",
      },
      {
        id: 'c',
        action: "[TODO HI] Walks away and finds a grown-up",
      },
      {
        id: 'd',
        action: "[TODO HI] relieved",
      },
      {
        id: 'e',
        action: "[TODO HI] Says nothing but feels angry inside",
      },
      {
        id: 'f',
        action: "[TODO HI] sad",
      },
    ],
  },
  'c': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Walks away and finds a grown-up",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Says nothing but feels angry inside",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
    ],
  },
  'd': {
    scenario: {
      setup: "[TODO HI] Sara's mom says they can't go to the park today because it's raining outside.",
    },
    challenge: "[TODO HI] Sara feels disappointed. What does Sara do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Says nothing but feels angry inside",
      },
      {
        id: 'b',
        action: "[TODO HI] sad",
      },
      {
        id: 'c',
        action: "[TODO HI] Says 'I'm sad we can't go, but maybe we can do something fun inside?'",
      },
    ],
  },
  'emotion-001': {
    scenario: {
      setup: "[TODO HI] Sara's mom says they can't go to the park today because it's raining outside.",
    },
    challenge: "[TODO HI] Sara feels disappointed. What does Sara do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Says 'I'm sad we can't go, but maybe we can do something fun inside?'",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Stomps feet and yells 'That's not fair!'",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
      {
        id: 'e',
        action: "[TODO HI] Goes to her room and draws a picture of the park",
      },
    ],
  },
  'problem-001': {
    scenario: {
      setup: "[TODO HI] Jamie has a big project due tomorrow, but just realized an important piece is missing from the supplies.",
    },
    challenge: "[TODO HI] Jamie only has one hour before the store closes. What does Jamie do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Makes a list of what's needed and asks a parent to drive to the store",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Decides to use different materials that are already at home",
      },
      {
        id: 'd',
        action: "[TODO HI] proud",
      },
    ],
  },
  'logic-001': {
    scenario: {
      setup: "[TODO HI] Alex needs to water 4 plants, feed the fish, and finish homework before dinner in 45 minutes. Watering takes 5 minutes per plant, fish takes 5 minutes, homework takes 20 minutes.",
    },
    challenge: "[TODO HI] How should Alex organize the tasks?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Does homework first (20 min), then plants (20 min), then fish (5 min) = 45 min exactly",
      },
      {
        id: 'b',
        action: "[TODO HI] proud",
      },
      {
        id: 'c',
        action: "[TODO HI] Starts with plants, gets distracted looking at bugs, forgets the time",
      },
      {
        id: 'd',
        action: "[TODO HI] worried",
      },
    ],
  },
  'empathy-002': {
    scenario: {
      setup: "[TODO HI] Taylor notices that their friend Jordan has been sitting alone at lunch for the past week. Other classmates are spreading rumors about Jordan.",
    },
    challenge: "[TODO HI] Taylor has to decide what to do about the situation.",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Sits with Jordan and asks 'Hey, I've noticed you've been alone. Want to talk?'",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Tells a teacher about the rumors without talking to Jordan first",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
    ],
  },
  'preteens-cheating-1': {
    scenario: {
      setup: "[TODO HI] During a math test, you notice your friend copying answers from someone's paper. Your friend is usually a good student but has been stressed about grades lately. The teacher hasn't noticed.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Focus on your own test and don't get involved",
      },
      {
        id: 'b',
        action: "[TODO HI] guilty",
      },
      {
        id: 'c',
        action: "[TODO HI] Raise your hand and tell the teacher what you saw",
      },
      {
        id: 'd',
        action: "[TODO HI] hurt",
      },
    ],
  },
  'preteens-social-media-post-1': {
    scenario: {
      setup: "[TODO HI] You see a funny video of someone from your school tripping and falling. It's embarrassing but kind of hilarious. Your friends are sharing it and saying you should post it too. The person in the video hasn't seen it yet.",
    },
    challenge: "[TODO HI] What do you do with the video?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Post it - everyone else is, and it's just for fun",
      },
      {
        id: 'b',
        action: "[TODO HI] guilty",
      },
      {
        id: 'c',
        action: "[TODO HI] Delete the video and don't share it",
      },
    ],
  },
  'preteens-peer-pressure-stealing-1': {
    scenario: {
      setup: "[TODO HI] A group of kids you want to be friends with dares you to steal a candy bar from the convenience store. They say 'everyone does it' and call you scared when you hesitate. You've never stolen anything before.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Steal the candy bar to prove you're not scared",
      },
      {
        id: 'b',
        action: "[TODO HI] regretful",
      },
      {
        id: 'c',
        action: "[TODO HI] Say 'No thanks' and walk away from the situation",
      },
    ],
  },
  'preteens-time-management-1': {
    scenario: {
      setup: "[TODO HI] You have a big history project due Monday (it's Friday), basketball practice Saturday morning, your best friend's birthday party Saturday afternoon, and you promised to help your younger sibling with their science fair Sunday. You're already exhausted.",
    },
    challenge: "[TODO HI] How do you handle all these commitments?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Try to do everything and hope you can manage",
      },
      {
        id: 'b',
        action: "[TODO HI] frustrated",
      },
      {
        id: 'c',
        action: "[TODO HI] Tell your best friend you can't make the party because of your project",
      },
    ],
  },
  'preteens-exclusion-1': {
    scenario: {
      setup: "[TODO HI] Your friend group is planning a sleepover. Everyone is invited except Riley, who is part of your larger friend circle. When you ask why, they say Riley is 'annoying' and 'weird.' You actually like Riley and think they're funny.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Go to the sleepover and don't say anything about Riley",
      },
      {
        id: 'b',
        action: "[TODO HI] guilty",
      },
      {
        id: 'c',
        action: "[TODO HI] Tell your friends that excluding Riley isn't cool and you won't come if they're not invited",
      },
    ],
  },
  'teen-ethics-1': {
    scenario: {
      setup: "[TODO HI] You discover that your best friend copied your assignment word-for-word and submitted it as their own. The teacher hasn't noticed yet. Your friend has been struggling with mental health issues and falling behind in school.",
    },
    challenge: "[TODO HI] You have 24 hours before grades are posted. What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Talk to your friend privately and give them a chance to come clean to the teacher themselves",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Report it to the teacher immediately - academic integrity must be upheld",
      },
    ],
  },
  'teen-systems-1': {
    scenario: {
      setup: "[TODO HI] You're leading a school club and considering whether to create a TikTok account to increase membership and engagement. Some members are excited, others are concerned about privacy and the time it would require.",
    },
    challenge: "[TODO HI] The club votes next week. How do you approach this decision?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Create a structured pros/cons analysis, survey all members anonymously, and present both sides before the vote",
      },
      {
        id: 'b',
        action: "[TODO HI] proud",
      },
      {
        id: 'c',
        action: "[TODO HI] Push for TikTok because you personally think it's a good idea and you're the president",
      },
    ],
  },
  'teen-perspective-1': {
    scenario: {
      setup: "[TODO HI] Your town is debating whether to allow a large retail company to build a new store. It would create 200 jobs but potentially close several small local businesses. Your family owns one of those small businesses.",
    },
    challenge: "[TODO HI] You're asked to speak at the town hall meeting. What perspective do you share?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Acknowledge the complexity - jobs matter, but so does community character - and suggest conditions that might balance both",
      },
      {
        id: 'b',
        action: "[TODO HI] proud",
      },
      {
        id: 'c',
        action: "[TODO HI] Speak only against the store because it affects your family directly",
      },
    ],
  },
  'teen-future-1': {
    scenario: {
      setup: "[TODO HI] You've been accepted to two universities: one has a prestigious program in a practical field (engineering) that your parents prefer, the other has a strong arts program that aligns with your passion. Both cost similar amounts.",
    },
    challenge: "[TODO HI] You need to decide in two weeks. How do you approach this?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Research both paths deeply - talk to students and professionals in each field, understand what daily life looks like, then make YOUR decision",
      },
      {
        id: 'b',
        action: "[TODO HI] calm",
      },
      {
        id: 'c',
        action: "[TODO HI] Choose engineering to make your parents happy - you can always pursue art as a hobby",
      },
    ],
  },
  'teen-social-media-1': {
    scenario: {
      setup: "[TODO HI] You've been curating your social media to show only the highlights. A close friend posts vulnerably about their struggles with anxiety. Your post about 'perfect summer vibes' goes up the same day. You notice the contrast and wonder if you're being authentic.",
    },
    challenge: "[TODO HI] How do you approach your online presence going forward?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Delete the 'perfect' post and share something honest about your own challenges",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Keep posting highlights but add occasional 'real talk' posts for balance",
      },
    ],
  },
  'teen-environment-1': {
    scenario: {
      setup: "[TODO HI] You've learned about climate change and want to make a difference. You notice your school uses tons of single-use plastics. You could change your own habits, organize a student campaign, or acknowledge that individual action feels meaningless compared to corporate pollution.",
    },
    challenge: "[TODO HI] Where do you focus your energy?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Start a student-led campaign to make your school zero-waste",
      },
      {
        id: 'b',
        action: "[TODO HI] proud",
      },
      {
        id: 'c',
        action: "[TODO HI] Focus on your own choices - bring reusable containers, bike to school, reduce consumption",
      },
    ],
  },
  'teen-mental-health-1': {
    scenario: {
      setup: "[TODO HI] You've been feeling overwhelmed for weeks - trouble sleeping, losing interest in things you used to love, feeling like you're just going through motions. You know you should probably talk to someone but feel like you 'should' be able to handle it yourself.",
    },
    challenge: "[TODO HI] What do you do about how you've been feeling?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Tell a parent honestly: 'I think I need to talk to someone professional about how I'm feeling'",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Talk to the school counselor first to see if it's 'serious enough' for therapy",
      },
    ],
  },
  'teen-diversity-1': {
    scenario: {
      setup: "[TODO HI] During lunch, someone at your table makes a casually racist joke. People laugh uncomfortably. You notice your friend who's the target of the stereotype looks down and quiet. No one says anything.",
    },
    challenge: "[TODO HI] What do you do in this moment?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Say immediately: 'That's not cool' and change the subject",
      },
      {
        id: 'b',
        action: "[TODO HI] nervous",
      },
      {
        id: 'c',
        action: "[TODO HI] Check in with your friend privately after lunch",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
    ],
  },
  'teen-relationships-1': {
    scenario: {
      setup: "[TODO HI] You've been dating someone for 3 months. They're great most of the time, but lately they text constantly, get upset if you don't respond quickly, and make comments about your friends 'taking you away from them.' It feels like affection but also... pressure?",
    },
    challenge: "[TODO HI] How do you handle this situation?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Have a direct conversation: 'I care about you, but I need some space to have my own life too'",
      },
      {
        id: 'b',
        action: "[TODO HI] nervous",
      },
      {
        id: 'c',
        action: "[TODO HI] Talk to a trusted adult or friend about whether this behavior is normal",
      },
    ],
  },
  'teen-substance-1': {
    scenario: {
      setup: "[TODO HI] You're at a party where people are drinking. Your close friends aren't pressuring you, but it's there. You've never drunk before. Part of you is curious, part feels like you should know your own mind, and part worries about consequences.",
    },
    challenge: "[TODO HI] How do you navigate this situation?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Decide clearly ahead of time: 'I'm not drinking tonight' and stick to it",
      },
      {
        id: 'b',
        action: "[TODO HI] proud",
      },
      {
        id: 'c',
        action: "[TODO HI] Have one drink to see what it's like, but set a clear limit",
      },
    ],
  },
    'tiny-sharing-1': {
    scenario: {
      setup: "टेडी बियर के पास एक गैलेटा (कुकी) है। बनी उसे देख रहा है और उदास दिखता है।",
      character: "Teddy Bear",
      emotion: "calm",
      otherCharacters: ['Bunny'],
      visualAsset: "teddy-cookie",
    },
    challenge: "टेडी बियर क्या करता है?",
    choices: [
      {
        id: 'a',
        action: "कुकी आधी में बाँटकर बनी को दे देता है",
        consequence: {
          immediate: "बनी बहुत खुश हुआ और दोनों साथ में कुकी खा रहे हैं।",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "बाँटने से दोस्ती बढ़ती है।",
        },
        thinkingPattern: "Sharing",
        helpfulness: 5,
        emoji: "🍪",
      },
      {
        id: 'b',
        action: "पूरी कुकी अकेले खा लेना",
        consequence: {
          immediate: "बनी उदास हो गया और वहाँ से चला गया।",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "कभी-कभी साझा करना ज़रूरी होता है।",
        },
        thinkingPattern: "Selfishness",
        helpfulness: 1,
        emoji: "😕",
      },
      {
        id: 'c',
        action: "पूरी कुकी बनी को दे देना",
        consequence: {
          immediate: "बनी बहुत खुश हुआ, पर टेडी अकेला रह गया।",
          characterReaction: "mixed",
          situationChange: "improves",
          longTermHint: "संतुलन सहायक होता है।",
        },
        thinkingPattern: "Generosity",
        helpfulness: 4,
        emoji: "🤝",
      },
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['sharing','empathy'],
    },
    'tiny-feelings-1': {
    scenario: {
      setup: "पप्पी की गेंद सोफे के नीचे चली गई। पप्पी उसे नहीं पकड़ पा रही!",
      character: "Puppy",
      emotion: "upset",
      otherCharacters: [],
      visualAsset: "ball-under-sofa",
    },
    challenge: "पप्पी कैसा महसूस कर रही है?",
    choices: [
      {
        id: 'a',
        action: "पप्पी उदास महसूस कर रही है क्योंकि गेंद फँसी है",
        consequence: {
          immediate: "पप्पी थोड़ा निराश हुआ।",
          characterReaction: "sad",
          situationChange: "same",
          longTermHint: "भावनाओं को पहचानना पहला कदम है।",
        },
        thinkingPattern: "Emotion recognition",
        helpfulness: 5,
        emoji: "😔",
      },
      {
        id: 'b',
        action: "पप्पी खुश महसूस कर रही है",
        consequence: {
          immediate: "यह विकल्प गलत है—पप्पी वास्तव में नाखुश है।",
          characterReaction: "confused",
          situationChange: "same",
          longTermHint: "स्थिति को ध्यान से देखो।",
        },
        thinkingPattern: "Misread",
        helpfulness: 1,
        emoji: "🙂",
      },
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['emotion-recognition'],
    },
    'tiny-helping-1': {
    scenario: {
      setup: "बिल्ली के बच्चे ने अपनी सारी रंगीन क्रेयॉन्स फर्श पर गिरा दीं। क्रेयॉन्स हर जगह बिखरे हुए हैं!",
      character: "Kitten",
      emotion: "upset",
      otherCharacters: [],
      visualAsset: "crayons-scatter",
    },
    challenge: "तुम क्या करोगे?",
    choices: [
      {
        id: 'a',
        action: "किटन की मदद करके क्रेयॉन्स उठाना",
        consequence: {
          immediate: "किटन मुस्कुराया और धन्यवाद कहा।",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "दूसरों की मदद करने से मित्रता बढ़ती है।",
        },
        thinkingPattern: "Helping",
        helpfulness: 5,
        emoji: "🧸",
      },
      {
        id: 'b',
        action: "अपने खिलौनों से खेलना जारी रखना",
        consequence: {
          immediate: "किटन उदास दिखा और अकेला महसूस किया।",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "कभी-कभी साझा करना अच्छा होता है।",
        },
        thinkingPattern: "Self-focus",
        helpfulness: 2,
        emoji: "🎯",
      },
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['empathy','helping'],
    },
    'tiny-turns-1': {
    scenario: {
      setup: "डक और फ्रॉग दोनों स्लाइड पर जाना चाहते हैं। सिर्फ एक ही जगह है!",
      character: "Duck & Frog",
      emotion: "curious",
      otherCharacters: [],
      visualAsset: "slide-queue",
    },
    challenge: "क्या होना चाहिए?",
    choices: [
      {
        id: 'a',
        action: "पहले डक जाएगा, फिर फ्रॉग।",
        consequence: {
          immediate: "दोनों खुश हैं और खेल के नियम मानते हैं।",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "बारी लेने से खेल मज़ेदार रहता है।",
        },
        thinkingPattern: "Fairness",
        helpfulness: 5,
        emoji: "🤝",
      },
      {
        id: 'b',
        action: "दोनों एक साथ जाने की कोशिश करते हैं",
        consequence: {
          immediate: "धक्कामुक्की से कोई चोट लग सकती है।",
          characterReaction: "hurt",
          situationChange: "worsens",
          longTermHint: "कभी-कभी इंतज़ार करना बेहतर होता है।",
        },
        thinkingPattern: "Impulsivity",
        helpfulness: 1,
        emoji: "⚠️",
      },
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['turn-taking','social-rules'],
    },
    'tiny-sorry-1': {
    scenario: {
      setup: "हाथी दौड़ते हुए चूहा की ब्लॉक्स की टावर गिरा देता है!",
      character: "Elephant",
      emotion: "apologetic",
      otherCharacters: ['Mouse'],
      visualAsset: "blocks-tower",
    },
    challenge: "हाथी को क्या करना चाहिए?",
    choices: [
      {
        id: 'a',
        action: "कहना 'मुझे माफ़ कर दो' और टावर दोबारा बनाना",
        consequence: {
          immediate: "चूहा खुश हुआ और दोनों ने मिलकर टावर बनाया।",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "माफी माँगने से रिश्ते बेहतर होते हैं।",
        },
        thinkingPattern: "Apology",
        helpfulness: 5,
        emoji: "🙏",
      },
      {
        id: 'b',
        action: "बिना कुछ कहे भागना",
        consequence: {
          immediate: "चूहा उदास हुआ और दोस्ती खराब हो सकती है।",
          characterReaction: "sad",
          situationChange: "worsens",
          longTermHint: "जिम्मेदारी लेना ज़रूरी है।",
        },
        thinkingPattern: "Avoidance",
        helpfulness: 1,
        emoji: "😔",
      },
    ],
    difficulty: 'tiny',
    ageGroup: '3-5',
    skills: ['apologizing','responsibility'],
    },
  'easy-sharing-crayons-1': {
    scenario: {
      setup: "[TODO HI] Mia has 3 crayons. Her friend asks, 'Can I use one?'",
    },
    challenge: "[TODO HI] What does Mia do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Mia shares a crayon and smiles",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Mia says 'No, they're all mine!'",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
      {
        id: 'e',
        action: "[TODO HI] Mia says 'Let's take turns!'",
      },
      {
        id: 'f',
        action: "[TODO HI] happy",
      },
    ],
  },
  'easy-turns-swing-1': {
    scenario: {
      setup: "[TODO HI] Two kids both want to use the swing. There's only one swing.",
    },
    challenge: "[TODO HI] What's the fair thing to do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Sam says 'Let's take turns! You go first'",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Sam runs and grabs the swing first",
      },
      {
        id: 'd',
        action: "[TODO HI] guilty",
      },
      {
        id: 'e',
        action: "[TODO HI] Sam suggests 'Let's find another game together'",
      },
    ],
  },
    'easy-ask-help-1': {
    scenario: {
      setup: "लियो का खिलौना ऊँची शेल्फ पर अटक गया है। वह उसे नहीं पहुँच पा रहा है।",
      character: "Leo",
      emotion: "frustrated",
      otherCharacters: [],
      visualAsset: "toy-shelf",
    },
    challenge: "लियो को क्या करना चाहिए?",
    choices: [
      {
        id: 'a',
        action: "किसी बड़े से मदद माँगना — 'मम्मी, क्या आप मेरी मदद कर सकती/सकते हो?'",
        consequence: {
          immediate: "बड़ों ने एक सुरक्षित सीढ़ी दी। लियो ने खिलौना सुरक्षित रूप से उठा लिया।",
          characterReaction: "happy",
          situationChange: "improves",
          longTermHint: "मदद माँगना सुरक्षित और समझदारी भरा होता है।",
        },
        thinkingPattern: "Ask for help",
        helpfulness: 5,
        emoji: "🪜",
      },
      {
        id: 'b',
        action: "सीढ़ी/अलमारी पर चढ़ने की कोशिश करना",
        consequence: {
          immediate: "शेल्फ हिलने लगा; लियो ने संतुलन खो दिया और गिर सकता था।",
          characterReaction: "scared",
          situationChange: "dangerous",
          longTermHint: "ऊँची जगहों पर चढ़ना खतरनाक हो सकता है।",
        },
        thinkingPattern: "Risky behaviour",
        helpfulness: 1,
        emoji: "⚠️",
      },
      {
        id: 'c',
        action: "रोना और हार मान लेना",
        consequence: {
          immediate: "लियो रोने लगा; खिलौना वहीं अटका रहा।",
          characterReaction: "sad",
          situationChange: "same",
          longTermHint: "समस्याओं का समाधान करने के बेहतर तरीके हैं।",
        },
        thinkingPattern: "Giving up",
        helpfulness: 2,
        emoji: "😢",
      },
    ],
    difficulty: 'easy',
    ageGroup: '3-5',
    skills: ['problem-solving','safety-awareness','asking-for-help'],
    },
  'easy-sorry-bump-1': {
    scenario: {
      setup: "[TODO HI] Zoe is running and bumps into her friend by accident. Friend falls down.",
    },
    challenge: "[TODO HI] What should Zoe do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Zoe says 'I'm sorry! Are you okay?' and helps friend up",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Zoe runs away without saying anything",
      },
      {
        id: 'd',
        action: "[TODO HI] guilty",
      },
      {
        id: 'e',
        action: "[TODO HI] Zoe says 'It was an accident' but doesn't say sorry",
      },
    ],
  },
  'easy-kind-sad-1': {
    scenario: {
      setup: "[TODO HI] Emma sees her friend sitting alone on the bench. Friend looks sad.",
    },
    challenge: "[TODO HI] What can Emma do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Emma sits next to friend and asks 'Are you okay?'",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Emma goes to play without saying anything",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
      {
        id: 'e',
        action: "[TODO HI] Emma waves and says 'Want to play with me?'",
      },
    ],
  },
  'easy-wait-lunch-1': {
    scenario: {
      setup: "[TODO HI] It's almost lunchtime. Ben is very hungry but lunch isn't ready yet.",
    },
    challenge: "[TODO HI] What should Ben do while waiting?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Ben plays with toys quietly while waiting",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Ben whines 'I'm hungry NOW!' over and over",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
      {
        id: 'e',
        action: "[TODO HI] Ben asks 'Can I help you, Mom?'",
      },
    ],
  },
  'easy-cleanup-toys-1': {
    scenario: {
      setup: "[TODO HI] Toys are all over the floor. Mom says 'Time to clean up!'",
    },
    challenge: "[TODO HI] What does Alex do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Alex starts putting toys in the toy box",
      },
      {
        id: 'b',
        action: "[TODO HI] proud",
      },
      {
        id: 'c',
        action: "[TODO HI] Alex says 'I don't want to!' and keeps playing",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
      {
        id: 'e',
        action: "[TODO HI] Alex says 'Can we make it a game?'",
      },
    ],
  },
  'easy-new-friend-1': {
    scenario: {
      setup: "[TODO HI] There's a new kid at the park. They're sitting alone.",
    },
    challenge: "[TODO HI] What can Maya do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Maya walks over and says 'Hi! I'm Maya. Want to play?'",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Maya stares but doesn't say anything",
      },
      {
        id: 'd',
        action: "[TODO HI] worried",
      },
      {
        id: 'e',
        action: "[TODO HI] Maya asks her friend to come meet the new kid together",
      },
    ],
  },
  'easy-lost-game-1': {
    scenario: {
      setup: "[TODO HI] Jack and his friend play a game. Jack loses.",
    },
    challenge: "[TODO HI] What does Jack do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Jack says 'Good game!' and smiles",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Jack gets mad and says 'You cheated!'",
      },
      {
        id: 'd',
        action: "[TODO HI] angry",
      },
      {
        id: 'e',
        action: "[TODO HI] Jack says 'I'll try harder next time!'",
      },
    ],
  },
  'easy-help-carry-1': {
    scenario: {
      setup: "[TODO HI] Dad is carrying heavy grocery bags. He looks tired.",
    },
    challenge: "[TODO HI] What can Lily do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Lily asks 'Can I help carry something, Dad?'",
      },
      {
        id: 'b',
        action: "[TODO HI] proud",
      },
      {
        id: 'c',
        action: "[TODO HI] Lily runs inside to watch TV",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
      {
        id: 'e',
        action: "[TODO HI] Lily opens the door wide for Dad",
      },
    ],
  },
  'consequence-easy-3': {
    scenario: {
      setup: "[TODO HI] Sam gets on the school bus and sees a new kid sitting alone in a seat. The new kid looks nervous and is holding their backpack tightly.",
    },
    challenge: "[TODO HI] What does Sam do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Walks past and pretends not to see them",
      },
      {
        id: 'b',
        action: "[TODO HI] sad",
      },
      {
        id: 'c',
        action: "[TODO HI] Says 'Hi! I'm Sam. Want to sit together?'",
      },
      {
        id: 'd',
        action: "[TODO HI] happy",
      },
    ],
  },
  'consequence-easy-7': {
    scenario: {
      setup: "[TODO HI] Mom asks you to help clean your room. Your toys are everywhere and your bed is messy. You were in the middle of playing.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Hide under the bed and pretend not to hear",
      },
      {
        id: 'b',
        action: "[TODO HI] sad",
      },
      {
        id: 'c',
        action: "[TODO HI] Say 'Okay Mom!' and start picking up toys",
      },
      {
        id: 'd',
        action: "[TODO HI] happy",
      },
      {
        id: 'e',
        action: "[TODO HI] Say 'Not now, I'm playing!'",
      },
    ],
  },
  'consequence-easy-9': {
    scenario: {
      setup: "[TODO HI] At lunchtime, you notice your friend Mia looking sad. She forgot her lunchbox at home and has nothing to eat.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Share half of your sandwich with Mia",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Eat your lunch and don't say anything",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
      {
        id: 'e',
        action: "[TODO HI] Tell the teacher that Mia has no lunch",
      },
    ],
  },
  'consequence-medium-1': {
    scenario: {
      setup: "[TODO HI] During art class, Lisa is reaching for more paint when she accidentally knocks over a cup. Paint spills all over Ben's beautiful drawing that he worked on for an hour.",
    },
    challenge: "[TODO HI] What does Lisa do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Says 'I'm so sorry Ben! Let me help clean this up.'",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Points at another student and says 'They bumped me!'",
      },
      {
        id: 'd',
        action: "[TODO HI] worried",
      },
    ],
  },
  'consequence-medium-2': {
    scenario: {
      setup: "[TODO HI] Your friend texts 'Come play video games NOW! Everyone's online!' But you promised to help Mom carry groceries from the car. She's waiting.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Tell friend 'Give me 15 mins, helping Mom first!'",
      },
      {
        id: 'b',
        action: "[TODO HI] happy",
      },
      {
        id: 'c',
        action: "[TODO HI] Run to play games without telling Mom",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
    ],
  },
  'consequence-emotion-2': {
    scenario: {
      setup: "[TODO HI] You've been working on a LEGO tower for 30 minutes. Just as you place the last piece, the whole thing falls apart and crashes to the floor.",
    },
    challenge: "[TODO HI] Your face feels hot and your hands are shaking. What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Take 3 deep breaths, then say 'That was frustrating, but I can try again'",
      },
      {
        id: 'b',
        action: "[TODO HI] calm",
      },
      {
        id: 'c',
        action: "[TODO HI] Throw the LEGO pieces across the room",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
    ],
  },
  'consequence-logic-2': {
    scenario: {
      setup: "[TODO HI] Your group has a science project due Friday. It's Wednesday, and your team hasn't started. Everyone is blaming everyone else.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Say 'Okay, let's stop blaming and make a plan. Who can do what?'",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Do the whole project yourself so it gets done right",
      },
      {
        id: 'd',
        action: "[TODO HI] frustrated",
      },
    ],
  },
  'consequence-empathy-3': {
    scenario: {
      setup: "[TODO HI] You see classmates laughing at a mean meme someone posted about a kid named Chris. Chris isn't at school today. The meme is embarrassing.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Don't laugh, and tell a trusted adult about the meme",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Laugh along with everyone else",
      },
      {
        id: 'd',
        action: "[TODO HI] sad",
      },
    ],
  },
  'preteens-group-project-1': {
    scenario: {
      setup: "[TODO HI] You're in a group project for science class. One teammate, Jamie, hasn't done any work for two weeks. The project is due in 3 days. The other two teammates are frustrated and want to tell the teacher.",
    },
    challenge: "[TODO HI] What do you do?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Talk to Jamie privately first to understand why they haven't helped",
      },
      {
        id: 'b',
        action: "[TODO HI] relieved",
      },
      {
        id: 'c',
        action: "[TODO HI] Tell the teacher immediately that Jamie isn't contributing",
      },
    ],
  },
  'think-feel': {
    scenario: {
      setup: "",
    },
  },
  'spanish-sudoku': {
    scenario: {
      setup: "",
    },
  },
  'logic-detectives': {
    scenario: {
      setup: "",
    },
  },
  'tower-hanoi': {
    scenario: {
      setup: "",
    },
  },
  'yoga-kids': {
    scenario: {
      setup: "",
    },
  },
  'clock-quest': {
    scenario: {
      setup: "",
    },
  },
  'lego': {
    scenario: {
      setup: "",
    },
  },
  'santa-delivery': {
    scenario: {
      setup: "",
    },
  },
  'daily-routine': {
    scenario: {
      setup: "",
    },
  },
  'wake-up': {
    scenario: {
      setup: "",
    },
  },
  'brush-teeth': {
    scenario: {
      setup: "",
    },
  },
  'breakfast': {
    scenario: {
      setup: "",
    },
  },
  'sleep': {
    scenario: {
      setup: "",
    },
  },
  'colors': {
    scenario: {
      setup: "",
    },
  },
  'red': {
    scenario: {
      setup: "",
    },
  },
  'blue': {
    scenario: {
      setup: "",
    },
  },
  'green': {
    scenario: {
      setup: "",
    },
  },
  'yellow': {
    scenario: {
      setup: "",
    },
  },
  'animals': {
    scenario: {
      setup: "",
    },
  },
  'dog': {
    scenario: {
      setup: "",
    },
  },
  'cat': {
    scenario: {
      setup: "",
    },
  },
  'bird': {
    scenario: {
      setup: "",
    },
  },
  'fish': {
    scenario: {
      setup: "",
    },
  },
  'numbers': {
    scenario: {
      setup: "",
    },
  },
  'one': {
    scenario: {
      setup: "",
    },
  },
  'two': {
    scenario: {
      setup: "",
    },
  },
  'three': {
    scenario: {
      setup: "",
    },
  },
  'four': {
    scenario: {
      setup: "",
    },
  },
  'five': {
    scenario: {
      setup: "",
    },
  },
  'six': {
    scenario: {
      setup: "",
    },
  },
  'family': {
    scenario: {
      setup: "",
    },
  },
  'mom': {
    scenario: {
      setup: "",
    },
  },
  'dad': {
    scenario: {
      setup: "",
    },
  },
  'brother': {
    scenario: {
      setup: "",
    },
  },
  'sister': {
    scenario: {
      setup: "",
    },
  },
  'grandpa': {
    scenario: {
      setup: "",
    },
  },
  'grandma': {
    scenario: {
      setup: "",
    },
  },
  'nature': {
    scenario: {
      setup: "",
    },
  },
  'sun': {
    scenario: {
      setup: "",
    },
  },
  'moon': {
    scenario: {
      setup: "",
    },
  },
  'rain': {
    scenario: {
      setup: "",
    },
  },
  'snow': {
    scenario: {
      setup: "",
    },
  },
  'wind': {
    scenario: {
      setup: "",
    },
  },
  'tree': {
    scenario: {
      setup: "",
    },
  },
  'flower': {
    scenario: {
      setup: "",
    },
  },
  'sea': {
    scenario: {
      setup: "",
    },
  },
  'mountain': {
    scenario: {
      setup: "",
    },
  },
  'disney': {
    scenario: {
      setup: "",
    },
  },
  'pixar': {
    scenario: {
      setup: "",
    },
  },
  'space': {
    scenario: {
      setup: "",
    },
  },
  'ariel-palace': {
    scenario: {
      setup: "",
    },
  },
  'base-1': {
    scenario: {
      setup: "",
    },
  },
  'shell-base-left': {
    scenario: {
      setup: "",
    },
  },
  'grotto': {
    scenario: {
      setup: "",
    },
  },
  'shell-base-right': {
    scenario: {
      setup: "",
    },
  },
  'shell-base-center': {
    scenario: {
      setup: "",
    },
  },
  'coral-column-left': {
    scenario: {
      setup: "",
    },
  },
  'coral-column-right': {
    scenario: {
      setup: "",
    },
  },
  'shell-wall-left': {
    scenario: {
      setup: "",
    },
  },
  'shell-wall-right': {
    scenario: {
      setup: "",
    },
  },
  'golden-arch-left': {
    scenario: {
      setup: "",
    },
  },
  'golden-arch-right': {
    scenario: {
      setup: "",
    },
  },
  'palace-door': {
    scenario: {
      setup: "",
    },
  },
  'shell-balcony': {
    scenario: {
      setup: "",
    },
  },
  'dome-roof': {
    scenario: {
      setup: "",
    },
  },
  'tower-left': {
    scenario: {
      setup: "",
    },
  },
  'tower-right': {
    scenario: {
      setup: "",
    },
  },
  'boat': {
    scenario: {
      setup: "",
    },
  },
  'ariel': {
    scenario: {
      setup: "",
    },
  },
  'flounder': {
    scenario: {
      setup: "",
    },
  },
  'sebastian': {
    scenario: {
      setup: "",
    },
  },
  'treasure-chest': {
    scenario: {
      setup: "",
    },
  },
  'magic-key': {
    scenario: {
      setup: "",
    },
  },
  'dinglehopper': {
    scenario: {
      setup: "",
    },
  },
  'easy-1': {
    scenario: {
      setup: "",
    },
  },
  'easy-2': {
    scenario: {
      setup: "",
    },
  },
  'easy-3': {
    scenario: {
      setup: "",
    },
  },
  'easy-4': {
    scenario: {
      setup: "",
    },
  },
  'easy-5': {
    scenario: {
      setup: "",
    },
  },
  'easy-6': {
    scenario: {
      setup: "",
    },
  },
  'easy-7': {
    scenario: {
      setup: "",
    },
  },
  'easy-8': {
    scenario: {
      setup: "",
    },
  },
  'easy-9': {
    scenario: {
      setup: "",
    },
  },
  'easy-10': {
    scenario: {
      setup: "",
    },
  },
  'medium-1': {
    scenario: {
      setup: "",
    },
  },
  'medium-2': {
    scenario: {
      setup: "",
    },
  },
  'medium-3': {
    scenario: {
      setup: "",
    },
  },
  'medium-4': {
    scenario: {
      setup: "",
    },
  },
  'medium-5': {
    scenario: {
      setup: "",
    },
  },
  'medium-6': {
    scenario: {
      setup: "",
    },
  },
  'medium-7': {
    scenario: {
      setup: "",
    },
  },
  'medium-8': {
    scenario: {
      setup: "",
    },
  },
  'medium-9': {
    scenario: {
      setup: "",
    },
  },
  'medium-10': {
    scenario: {
      setup: "",
    },
  },
  'hard-1': {
    scenario: {
      setup: "",
    },
  },
  'hard-2': {
    scenario: {
      setup: "",
    },
  },
  'hard-3': {
    scenario: {
      setup: "",
    },
  },
  'hard-4': {
    scenario: {
      setup: "",
    },
  },
  'hard-5': {
    scenario: {
      setup: "",
    },
  },
  'hard-6': {
    scenario: {
      setup: "",
    },
  },
  'hard-7': {
    scenario: {
      setup: "",
    },
  },
  'hard-8': {
    scenario: {
      setup: "",
    },
  },
  'hard-9': {
    scenario: {
      setup: "",
    },
  },
  'hard-10': {
    scenario: {
      setup: "",
    },
  },
  'easy-logic-size-1': {
    scenario: {
      setup: "",
    },
    challenge: "[TODO HI] Which box can fit the big teddy bear?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Try the small box",
      },
    ],
  },
  'small-box': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Try the small box",
      },
      {
        id: 'b',
        action: "[TODO HI] Try the medium box",
      },
    ],
  },
  'medium-box': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Try the medium box",
      },
      {
        id: 'b',
        action: "[TODO HI] Use the large box",
      },
    ],
  },
  'large-box': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Use the large box",
      },
    ],
  },
  'easy-logic-pattern-1': {
    scenario: {
      setup: "",
    },
    challenge: "[TODO HI] What comes next in the pattern?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Put a red block next",
      },
    ],
  },
  'red-block': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Put a red block next",
      },
      {
        id: 'b',
        action: "[TODO HI] Put a blue block next",
      },
    ],
  },
  'blue-block': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Put a blue block next",
      },
      {
        id: 'b',
        action: "[TODO HI] Put a yellow block next",
      },
    ],
  },
  'yellow-block': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Put a yellow block next",
      },
    ],
  },
  'easy-logic-plan-beach-1': {
    scenario: {
      setup: "",
    },
    challenge: "[TODO HI] What do we need for the beach?",
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Bring towel, sunscreen, and beach toys",
      },
    ],
  },
  'towel-sunscreen-toys': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Bring towel, sunscreen, and beach toys",
      },
      {
        id: 'b',
        action: "[TODO HI] Bring winter coat, gloves, and boots",
      },
    ],
  },
  'coat-gloves-boots': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Bring winter coat, gloves, and boots",
      },
      {
        id: 'b',
        action: "[TODO HI] Bring books, homework, and pencils",
      },
    ],
  },
  'books-homework-pencils': {
    scenario: {
      setup: "",
    },
    choices: [
      {
        id: 'a',
        action: "[TODO HI] Bring books, homework, and pencils",
      },
    ],
  },
};

export default consequenceQuestionsHIGen;

