export const game = {
  thinkAndFeel: 'PEqUEMENTE',
  spanishSudoku: 'Spanish Sudoku',
  legoBuilder: 'LEGO Builder',
  selectMode: 'Choose a Game',
  selectGameModeToStart: 'Select a game mode to start learning',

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
};
