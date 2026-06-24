export const game = {
  thinkAndFeel: 'PEqUEMENTE',
  spanishSudoku: 'Spanish Sudoku',
  legoBuilder: 'LEGO Builder',
  selectMode: 'Choose a Game',
  selectGameModeToStart: 'Select a game mode to start learning',

  // --- Welcome screen labels ---
  description: 'A fun game for smart thinkers! Answer questions about feelings and thinking to win points!',
  challenge: 'Challenge! 🌟',
  bestAnswer: 'Best answer:',
  yourAnswer: 'Your answer:',
  onePlayer: '1 Player',
  twoPlayers: '2 Players',
  yourName: 'Your Name',
  player1: 'Player 1',
  player2: 'Player 2',
  quickThinking: 'Quick Thinking',
  feelAndCare: 'Feel & Care',
  winPoints: 'Win Points',

  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
  selectDifficulty: 'Choose Difficulty',

  question: 'Question',
  timeLeft: 'Time Left',
  score: 'Score',
  round: 'Round',
  letsLearnTogether: "Let's Learn Together",
  hereIsWhatWeCanLearn: "Here's what we can learn from each question",
  timeRanOutReview: "Time ran out! That's okay - now you know the answer for next time!",
  whyOtherAnswersDontWork: "Why other answers don't work",
  continueToResults: 'Continue to Results',

  youScored: 'You scored',
  points: 'points',
  correctAnswers: 'correct answers',
  itsATie: "It's a Tie!",
  bothPlayersAmazing: 'Both players are amazing thinkers!',
  wins: 'Wins!',
  amazingThinkingChampion: 'Amazing thinking, champion! 🌟',

  beginner: 'Beginner',
  smart: 'Smart',
  master: 'Master',
  thinkerLevel: 'Thinker Level',
  greatJobBoth: 'Great job, both of you!',
  encourageLine1: 'Every question helps you become a better thinker and friend.',
  encourageLine2: 'Keep playing and learning together!',
  changeLevel: 'Change Level',

  player1Turn: "Player 1's Turn",
  player2Turn: "Player 2's Turn",
  correct: 'Correct!',
  tryAgain: 'Try Again!',
  greatJob: 'Great Job!',
  playerTurn: "'s Turn",
  listenToQuestion: 'Listen to question',
  listen: 'Listen',
  timeRanOut: 'Time ran out! That is okay - now you know the answer!',
  bonusPointsForSpeed: 'bonus points for speed! ⚡',

  // Success Feedback
  success: {
    correct: {
      subtle: 'Good!',
      streak: 'Nice streak!',
    },
    mastery: 'New Skill!',
  },

  // UPDATED: Consequence-based feedback per MASTER_DESIGN_FRAMEWORK
  // "Information over Evaluation: 'You used 30% less fuel' not 'Great job!'"
  feedback: {
    try_again: 'Give it another go',
    tap_next: 'Tap Next',
    continue: 'Continue',
    exploreLabel: 'Explore',
    letsExplore: "Let's Explore",
    // Informational success titles by skill (not "Great Job!")
    success: {
      emotion: 'You recognized the feeling!',
      logic: 'You found the pattern!',
      empathy: 'You understood their perspective!',
      'problem-solving': 'You found a helpful path!',
      default: 'You noticed something important!',
    },
    // Informational explore titles by skill (not "Wrong!" or "Try Again!")
    explore: {
      emotion: "Let's explore this feeling more",
      logic: "Let's look at the pattern again",
      empathy: "Let's think about their view",
      'problem-solving': "Let's explore other options",
      default: "Let's see what happened",
    },
  },

  // Age-appropriate messages
  takeYourTime: 'Take your time to think!',
  skillsGrowing: 'Skills Growing',

  // Reflection Gate - Phase 2 per MASTER_DESIGN_FRAMEWORK
  // "Use reflection gates after 2-3 failed attempts"
  reflection: {
    title: "Let's Look at What Happened",
    subtitle: "Hey {name}, let's think together!",
    whatDidYouNotice: 'What did you notice?',
    whatCouldYouTry: 'What could you try differently?',
    skip: 'Skip for now',
    next: 'Next',
    letsGo: "Let's Try My New Idea!",
    encouragement: 'Taking time to think is a superpower! 🦸',
    // Notice options
    notice: {
      'character-upset': 'The character seemed upset',
      'situation-harder': 'The situation got more difficult',
      'chose-quickly': 'I chose quickly without thinking',
      'didnt-read': "I didn't read all the options",
      'something-else': 'Something else...',
    },
    // Strategy options
    strategy: {
      'read-carefully': 'Read more carefully',
      'think-feelings': 'Think about how others feel',
      'take-time': 'Take more time before choosing',
      'look-consequences': 'Think about what might happen',
    },
  },

  // Phase 3: Consequence-Based Questions per MASTER_DESIGN_FRAMEWORK
  consequence: {
    decisionTime: 'Decision Time',
    takeYourTime: 'Take your time to think about what might happen',
    reflection: 'Time to Reflect',
    patternLearned: 'Pattern Learned',
    continue: 'Continue',
    // Situation change messages (NOT right/wrong - just what happened)
    situation: {
      improves: 'The situation improved',
      'stays-same': 'The situation stayed similar',
      worsens: 'The situation got harder',
    },
  },

  result: {
    summary: {
      title: 'Summary',
      explanation: 'Why this answer fits best',
    },
    audio: {
      listen: 'Listen',
      read: 'Read',
    },
  },

  // Game Modes
  gameModes: {
    'think-feel': {
      title: 'Think & Feel',
      subtitle: 'Critical Thinking Game',
      description: 'Explore feelings and thinking through story-based challenges!',
    },
    'spanish-sudoku': {
      title: 'Word Sudoku',
      subtitle: 'Learn New Words',
      description: 'Learn vocabulary through fun Sudoku puzzles!',
    },
    lego: {
      title: 'LEGO Builder',
      subtitle: 'Build & Create',
      description: 'Build amazing creations with LEGO blocks!',
    },
    'logic-detectives': {
      title: 'Logic Detectives',
      subtitle: 'Solve Mysteries',
      description: 'Solve fun logic puzzles and mysteries!',
    },
    'yoga-kids': {
      title: 'Yoga Champs',
      subtitle: 'Relax & Move',
      description: 'Learn fun yoga poses and feel calm!',
    },
    'clock-quest': {
      title: 'Hora Española',
      subtitle: 'Clock Master',
      description: 'Read clocks, learn Spanish time phrases, and build time confidence step by step!',
    },
    'tower-hanoi': {
      title: 'LEGO Hanoi',
      subtitle: 'Plan & Build',
      description: 'Move bricks to build the tower — big can’t go on small!',
    },
    // Santa Delivery game mode
    'santa-delivery': {
      title: "Santa's Delivery",
      subtitle: 'Help Santa plan the best routes',
      description: "Plan routes, manage time and budget, and help Santa deliver all the gifts!",
    },
  },

  hanoi: {
    title: 'LEGO Hanoi Tower',
    startBuilding: 'Start Building',
    howToPlay: 'How to Play',
    rule1: 'Move one brick at a time.',
    rule2: 'A big brick can’t sit on a smaller brick.',
    hint: 'Hint',
    reset: 'Reset',
    undo: 'Undo',
    moves: 'Moves',
    time: 'Time',
    bestPossible: 'Best possible',
    youWon: 'You built the tower!',
    nextChallenge: 'Next Challenge',
    replay: 'Replay',
    backToGames: 'Back to Games',
    tier: {
      baby: 'Tiny (3–5) · 2 bricks',
      little: 'Little (5–8) · 3 bricks',
      clever: 'Clever (9–12) · 4 bricks',
      master: 'Master (12–15) · 6 bricks',
    },
    tips: {
      trySmallest: 'Try moving the smallest brick.',
      illegalMove: 'Try a different tower.',
    }
  },

  // Santa-specific keys
  santa: {
    startScreen: {
      title: "Santa's Delivery 🎄",
      subtitle: 'Help Santa plan the best routes!',
      chooseChallenge: 'Choose Your Challenge',
      howToPlay: 'How to Play',
      selectLevelPrompt: 'Select a difficulty level',
      startGameButton: 'Start Game',
      planRoute: 'Plan Route',
    },

    ui: {
      howToPlayButton: 'How to Play',
      startDelivery: 'Start Delivery',
      resetRoute: 'Reset Route',
      yourRoute: 'Your Route:',
      yourThinking: 'Your Thinking',
      yourJourney: 'Your Journey',
      nextLevel: 'Next Level',
      replay: 'Replay',
      menu: 'Menu',
      howToGet100: 'How to Get 100% Efficiency',
      delivering: '🚀 Delivering...',
      chooseRide: 'Choose your ride',
      time: 'Time',
      coins: 'Coins',
      best: 'Best',
      coinsLeft: 'Coins left',
      coinsSaved: 'Coins saved!',
    },

    hints: {
      planningTip: 'Plan your whole route before starting — thinking first saves time!',
      clearIsFaster: 'Clear roads are faster than snowy roads.',
      budgetTip: 'Use coins for shortcuts that save the most time.',
      perf: {
        bronze: 'Bronze: You did okay, but you can be faster! 🥉',
        silver: 'Silver: Good job! You were pretty fast! 🥈',
        gold: 'Gold: Amazing! You delivered with lightning speed! 🥇',
      },
      great: 'Great job! Room for small improvements.',
      good: 'Good effort! Try a different route next time.',
      keepTrying: 'Keep practicing! You\'ll get better!',
    },

    // Vehicle names per santa rule Level 4: 🐢 Slow Sleigh, 🚗 Fast Car, 🚀 Rocket
    vehicles: {
      walk: { name: 'Walking', emoji: '🚶', description: 'Slow but free' },
      slowSleigh: { name: 'Slow Sleigh', emoji: '🐢', description: 'Cheap and steady' },
      fastCar: { name: 'Fast Car', emoji: '🚗', description: 'Fast but expensive' },
      rocket: { name: 'Rocket', emoji: '🚀', description: 'Very fast, very costly!' },
    },
  },

  // Santa Tier card labels
  santaTiers: {
    explorer: {
      title: 'Little Explorer',
      subtitle: 'Ages 3-5',
      description: 'Help Santa deliver to nearby houses',
    },
    planner: {
      title: 'Path Planner',
      subtitle: 'Ages 5-7',
      description: 'Choose the best path through the village',
    },
    strategist: {
      title: 'Route Strategist',
      subtitle: 'Ages 8-10',
      description: 'Beat the clock with smart planning',
    },
    optimizer: {
      title: 'Delivery Optimizer',
      subtitle: 'Ages 11-13',
      description: 'Balance time, cost, and efficiency',
    },
    master: {
      title: 'Logistics Master',
      subtitle: 'Ages 14-17',
      description: 'Master complex delivery networks',
    }
  },

  // Stats labels
  stats: {
    delivered: 'Delivered',
    time: 'Time',
    completionTime: 'Completion Time',
    efficiency: 'Route Efficiency',
    routeEfficiency: 'Route Efficiency',
    cost: 'Cost',
  },

  thinking: {
    planningTime: 'Planning time:',
    pathsExplored: 'Paths explored:',
    routeChanges: 'Route changes:',
  },

  // Path descriptions used in HowToPlayModal
  paths: {
    clear: 'Clear Road',
    clearDescription: 'Fast ⚡ and free 💚. Prefer these when available.',
    snowy: 'Snowy Road',
    snowyDescription: 'Slower 🐌 due to snow. Avoid if time is tight.',
    toll: 'Toll Road',
    tollDescription: 'Fast but costs coins 💰. Use if you need to save time.',
    blocked: 'Blocked Road',
    blockedDescription: 'Cannot be used. Plan around it.',
  },

  // House label template
  houseLabel: 'House {index}',

  step: 'Step',
  start: 'Start',

  // Performance bands
  // (we will reference these from HowToPlayModal via t('game.santa.hints.perf') etc.)
  // To keep file organized, we'll ensure these exist under santa.hints - update below by replacing object

  // New UI/localization keys added by batch: game UI strings
  sessionPause: {
    greeting: 'Great thinking today, {name}!',
    usedPlaytime: "You've used your playtime for today. Come back tomorrow for more thinking adventures.",
    seeUpgrade: 'See upgrade options',
  },

  loading: {
    loading: 'Loading...',
    preparing: 'Preparing games...',
    almostReady: 'Almost ready...',
    letsPlay: "Let's play!",
  },

  tagline: 'Little Mind, Big Potential',

  controls: {
    enteredFullscreen: 'Entered fullscreen mode',
    exitedFullscreen: 'Exited fullscreen mode',
    fullscreenNotSupported: 'Fullscreen not supported',
    languageChanged: 'Language changed to {name}',
    voicePaused: 'Voice paused',
    voiceEnabled: 'Voice enabled',
    on: 'On',
    off: 'Off',
    quit: 'Quit',
    parent: 'Parent',
  },

  skill: {
    emotion: 'Emotion',
    logic: 'Logic',
    empathy: 'Empathy',
    problemSolving: 'Problem Solving',
  },

  patternsDiscovered: 'patterns discovered',

  // Scenario / flow labels
  continue: 'Continue',
  showChoices: 'Show choices',
  reflectionGate: {
    message: "You've tried {count} times. Before your next retry, pause and reflect for a moment.",
  },
  openReflection: 'Open reflection',
  retryCosts: {
    title: 'Retry costs tokens',
    message: 'Next attempt will cost {count} token.',
  },
  strategyHint: {
    label: 'Strategy hint (-{count})',
    unlocked: 'Hint unlocked: Try listing constraints and testing one assumption at a time.',
  },
  challengeMode: {
    label: 'Challenge mode (-{count})',
    unlocked: 'Challenge mode coming soon (harder variant constraints).',
  },
  placeholder: {
    oneOrTwoSentences: 'One or two sentences...',
    typeOneSentence: 'Type one sentence...',
  },
  gate: {
    minChars: 'Please write a little more (about {count}+ characters).',
  },
  unlockRetry: 'Unlock retry',
  back: 'Back',
  whatHappens: 'What happens',
  thenWhat: 'Then what',
  finalOutcome: 'Final outcome',
  tryAgainPromptTitle: 'Try again?',
  seeDeepDiveRationale: 'See deep dive rationale',
  skip: 'Skip',
  rationale: {
    title: 'One sentence (optional)',
    subtitle: 'Why do you think this helps most?',
  },
  hideFullBreakdown: 'Hide full breakdown',
  tapForFullBreakdown: 'Tap for full breakdown',
  nextScenario: 'Next scenario',

  continuePlaying: {
    title: 'Continue Playing?',
    message: 'You have an unfinished game. Would you like to continue where you left off?',
  },
  startFresh: 'Start Fresh',

  upgrade: 'Upgrade',
  premiumBadge: 'PREMIUM',

  leaderboard: {
    title: 'Leaderboard',
    subtitle: 'Top scores from all players',
    noGames: 'No games played yet!',
    beFirst: 'Be the first to set a record!',
  },

  filter: {
    all: 'All',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  },

  loggedOut: {
    title: 'Logged Out',
    description: 'See you next time!',
  },

  loggedInAs: 'Logged in as',

  skills: 'Skills',

  whosPlayingTitle: "Who's playing today?",
  chooseProfileToContinue: 'Choose your profile to continue',
  whosPlayingAria: "Choose who's playing",
  parentDashboardAria: 'Open parent dashboard — requires PIN',

  played: {
    new: 'New profile',
    today: 'Played today',
    yesterday: 'Played yesterday',
    daysAgo: 'Played {count} days ago',
    weeksAgo: 'Played {count} weeks ago',
    monthsAgo: 'Played {count} months ago',
  },

  comingSoon: {
    description: "This game is still being built. We'll bring it back once it's ready.",
  },

  firstSession: {
    q2: {
      stranger: {
        '3_5': 'Imagine a child you have never met looks sad. What do you notice about their face?',
        '5_7': 'A child you never saw before is sitting alone at lunch. What might they be feeling?',
        '8_10': "You see a student you don't know drop all their books in the hallway. What feelings might they be experiencing?",
        '11_13': "A student you've never spoken to seems left out during group work. What might that feel like from their perspective?",
        '14_17': "Someone you don't know is being publicly criticised. What range of emotions might they be navigating internally?",
        default: 'Imagine someone you have never met looks upset. What might they be feeling?',
      },
    },

    q3: {
      reflection: {
        '3_5': 'How are you feeling right now?',
        '5_7': "What was it like thinking about someone you don't know?",
        '8_10': 'What did you notice about yourself during this session?',
        '11_13': "What did this bring up for you? There's no right answer — just your honest observation.",
        '14_17': "Reflect on what shifted for you during this session. What do you notice now that you didn't notice at the start?",
        default: 'How are you feeling now? What did you notice during this session?',
      },
    },
  },

  // Skill analysis UI
  skillAnalysis: {
    noDataYet: 'No Data Yet!',
    playSomeGames: 'Play some games to see your skills analysis, {name}!',
    headerSubtitle: "See what you're great at and where to improve!",
    yourStrengths: 'Your Strengths',
    skillLabels: {
      emotion: { label: 'Understanding Feelings', description: 'Recognizing how people feel' },
      logic: { label: 'Smart Thinking', description: 'Solving puzzles and problems' },
      empathy: { label: 'Being Kind', description: 'Caring about others' },
      'problem-solving': { label: 'Finding Solutions', description: 'Making good decisions' },
    },
    keepPracticing: 'Keep Practicing',
    youGot: 'You got {correct} out of {total} right',
    practiceThisSkill: 'Practice This Skill',
    allSkills: 'All Skills',
    tipsTitle: 'Tips to Improve',
    tips: {
      '1': 'Play more games to practice different skills',
      '2': 'Take your time to read each question carefully',
      '3': 'Think about how others might feel',
      '4': "Don't worry about making mistakes - that's how we learn!",
    },
  },

  // Sound onboarding
  soundOnboarding: {
    title: 'Enable Sounds?',
    description: 'Sounds help children learn by giving friendly feedback. You can toggle them anytime.',
    synthNote: '(Using lightweight synthesized tones to avoid network audio downloads)',
    bullet1: 'Soft clicks for picks and drops help reinforce correct moves.',
    bullet2: 'Gentle chimes celebrate wins and progress.',
    bullet3: "If you're in a quiet place, you can mute them later.",
    notNow: 'Not now',
    enable: 'Enable sounds',
  },
};
