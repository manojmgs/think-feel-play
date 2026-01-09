// ============================================
// CONTENT TEMPLATE SYSTEM
// ============================================
// This is the unified content schema for all games.
// Add new questions/words by following these templates.
// No code changes needed - just add to the arrays!

// ============================================
// GAME MODES - Add new modes here
// ============================================
export type GameModeId = 'think-feel' | 'spanish-sudoku' | 'lego' | 'logic-detectives' | 'yoga-kids';

export interface GameMode {
  id: GameModeId;
  title: string;
  subtitle: string;
  emoji: string;
  description: string;
  color: string;
  available: boolean;
  comingSoon?: boolean;
  requiredRole?: UserRole; // added for future safety guards
}

export const gameModes: GameMode[] = [
  {
    id: 'think-feel',
    title: 'Think & Feel',
    subtitle: 'Critical Thinking Game',
    emoji: '🧠❤️',
    description: 'Answer questions about feelings and thinking to win points!',
    color: 'bg-gradient-fun',
    available: true,
  },
  {
    id: 'spanish-sudoku',
    title: 'Spanish Sudoku',
    subtitle: 'Learn Spanish Words',
    emoji: '🇪🇸🧩',
    description: 'Learn Spanish vocabulary through fun Sudoku puzzles!',
    color: 'bg-gradient-calm',
    available: true,
  },
  {
    id: 'lego',
    title: 'LEGO Builder',
    subtitle: 'Build & Create',
    emoji: '🧱',
    description: 'Build amazing creations with LEGO blocks!',
    color: 'bg-gradient-to-br from-yellow-400 to-orange-500',
    available: true,
  },
  {
    id: 'logic-detectives',
    title: 'Logic Detectives',
    subtitle: 'Solve Mysteries',
    emoji: '🕵️‍♂️🔍',
    description: 'Solve fun logic puzzles and mysteries!',
    color: 'bg-gradient-to-br from-blue-400 to-indigo-600',
    available: true,
  },
  {
    id: 'yoga-kids',
    title: 'Yoga for Kids',
    subtitle: 'Move & Breathe',
    emoji: '🧘‍♂️',
    description: 'Fun animal poses to stretch and relax!',
    color: 'bg-gradient-to-br from-green-300 to-teal-500',
    available: true,
  },
];

// ============================================
// DIFFICULTY LEVELS - Unified across all games
// ============================================
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export interface DifficultyConfig {
  level: DifficultyLevel;
  title: string;
  emoji: string;
  description: string;
  color: string;
}

export const difficultyConfigs: DifficultyConfig[] = [
  {
    level: 'easy',
    title: 'Beginner',
    emoji: '🌱',
    description: 'Simple and fun!',
    color: 'bg-success hover:bg-success/90',
  },
  {
    level: 'medium',
    title: 'Intermediate',
    emoji: '⭐',
    description: 'A bit more challenge!',
    color: 'bg-warning hover:bg-warning/90 text-warning-foreground',
  },
  {
    level: 'hard',
    title: 'Advanced',
    emoji: '🔥',
    description: 'Getting tricky!',
    color: 'bg-primary hover:bg-primary/90',
  },
  {
    level: 'expert',
    title: 'Expert',
    emoji: '🏆',
    description: 'Master level challenge!',
    color: 'bg-destructive hover:bg-destructive/90',
  },
];

// ============================================
// THINK & FEEL QUESTION TEMPLATE
// ============================================
export interface ThinkFeelOption {
  text: string;
  emoji: string;
  isCorrect: boolean;
  feedback: string;
  wrongReason?: string;
}

export interface ThinkFeelQuestion {
  id: string;
  story: string;
  question: string;
  options: ThinkFeelOption[];
  skill: 'emotion' | 'logic' | 'empathy' | 'problem-solving';
  difficulty: DifficultyLevel;
  theme?: string; // Optional theme grouping
}

// Time limits per difficulty (in seconds)
export const thinkFeelTimeLimits: Record<DifficultyLevel, number> = {
  easy: 30,
  medium: 20,
  hard: 15,
  expert: 10,
};

// Difficulty descriptions for Think & Feel
export const thinkFeelDifficultyDescriptions: Record<DifficultyLevel, string> = {
  easy: 'Emotion recognition',
  medium: 'Cause & effect',
  hard: 'Moral choices',
  expert: 'Multi-step reasoning',
};

// ============================================
// SPANISH SUDOKU WORD TEMPLATE
// ============================================
export interface SpanishWord {
  spanish: string;
  english: string;
  emoji: string;
  pronunciation?: string;
}

export interface SpanishTheme {
  id: string;
  name: string;
  emoji: string;
  difficulty: DifficultyLevel;
  words: SpanishWord[];
}

// Grid sizes per difficulty
export const sudokuGridSizes: Record<DifficultyLevel, number> = {
  easy: 4,
  medium: 6,
  hard: 9,
  expert: 9,
};

// Hints allowed per difficulty
export const sudokuHintsAllowed: Record<DifficultyLevel, number> = {
  easy: 5,
  medium: 3,
  hard: 1,
  expert: 0,
};

// ============================================
// SPANISH SUDOKU WORD THEMES
// Add new themes by following this template!
// ============================================
export const spanishThemes: SpanishTheme[] = [
  // ==================== EASY (4x4) ====================
  {
    id: 'daily-routine',
    name: 'Daily Routine',
    emoji: '🌅',
    difficulty: 'easy',
    words: [
      { spanish: 'levantarme', english: 'wake up', emoji: '🛏️', pronunciation: 'leh-van-TAR-meh' },
      { spanish: 'cepillarse', english: 'brush teeth', emoji: '🪥', pronunciation: 'seh-pee-YAR-seh' },
      { spanish: 'desayunar', english: 'breakfast', emoji: '🥣', pronunciation: 'deh-sah-yoo-NAR' },
      { spanish: 'dormir', english: 'sleep', emoji: '😴', pronunciation: 'dor-MEER' },
    ],
  },
  {
    id: 'colors',
    name: 'Colors',
    emoji: '🎨',
    difficulty: 'easy',
    words: [
      { spanish: 'rojo', english: 'red', emoji: '🔴', pronunciation: 'RO-ho' },
      { spanish: 'azul', english: 'blue', emoji: '🔵', pronunciation: 'ah-SOOL' },
      { spanish: 'verde', english: 'green', emoji: '🟢', pronunciation: 'VEHR-deh' },
      { spanish: 'amarillo', english: 'yellow', emoji: '🟡', pronunciation: 'ah-mah-REE-yo' },
    ],
  },
  {
    id: 'animals',
    name: 'Animals',
    emoji: '🐾',
    difficulty: 'easy',
    words: [
      { spanish: 'perro', english: 'dog', emoji: '🐕', pronunciation: 'PEH-ro' },
      { spanish: 'gato', english: 'cat', emoji: '🐱', pronunciation: 'GAH-to' },
      { spanish: 'pájaro', english: 'bird', emoji: '🐦', pronunciation: 'PAH-ha-ro' },
      { spanish: 'pez', english: 'fish', emoji: '🐟', pronunciation: 'PEHS' },
    ],
  },

  // ==================== MEDIUM (6x6) ====================
  {
    id: 'cooking',
    name: 'Cooking & Kitchen',
    emoji: '👨‍🍳',
    difficulty: 'medium',
    words: [
      { spanish: 'cocinar', english: 'to cook', emoji: '👨‍🍳', pronunciation: 'ko-see-NAR' },
      { spanish: 'cuchara', english: 'spoon', emoji: '🥄', pronunciation: 'koo-CHA-ra' },
      { spanish: 'plato', english: 'plate', emoji: '🍽️', pronunciation: 'PLAH-to' },
      { spanish: 'agua', english: 'water', emoji: '💧', pronunciation: 'AH-gwa' },
      { spanish: 'pan', english: 'bread', emoji: '🍞', pronunciation: 'PAHN' },
      { spanish: 'tenedor', english: 'fork', emoji: '🍴', pronunciation: 'teh-neh-DOR' },
    ],
  },
  {
    id: 'playing',
    name: 'Playing & Outdoor',
    emoji: '⚽',
    difficulty: 'medium',
    words: [
      { spanish: 'jugar', english: 'to play', emoji: '🎮', pronunciation: 'hoo-GAR' },
      { spanish: 'pelota', english: 'ball', emoji: '⚽', pronunciation: 'peh-LO-ta' },
      { spanish: 'correr', english: 'to run', emoji: '🏃', pronunciation: 'ko-RRER' },
      { spanish: 'saltar', english: 'to jump', emoji: '🦘', pronunciation: 'sal-TAR' },
      { spanish: 'parque', english: 'park', emoji: '🌳', pronunciation: 'PAR-keh' },
      { spanish: 'amigo', english: 'friend', emoji: '🤝', pronunciation: 'ah-MEE-go' },
    ],
  },
  {
    id: 'family',
    name: 'Family',
    emoji: '👨‍👩‍👧‍👦',
    difficulty: 'medium',
    words: [
      { spanish: 'mamá', english: 'mom', emoji: '👩', pronunciation: 'ma-MA' },
      { spanish: 'papá', english: 'dad', emoji: '👨', pronunciation: 'pa-PA' },
      { spanish: 'hermano', english: 'brother', emoji: '👦', pronunciation: 'ehr-MAH-no' },
      { spanish: 'hermana', english: 'sister', emoji: '👧', pronunciation: 'ehr-MAH-na' },
      { spanish: 'abuelo', english: 'grandpa', emoji: '👴', pronunciation: 'ah-BWEH-lo' },
      { spanish: 'abuela', english: 'grandma', emoji: '👵', pronunciation: 'ah-BWEH-la' },
    ],
  },

  // ==================== HARD (9x9) ====================
  {
    id: 'school',
    name: 'School',
    emoji: '🏫',
    difficulty: 'hard',
    words: [
      { spanish: 'escuela', english: 'school', emoji: '🏫', pronunciation: 'ehs-KWEH-la' },
      { spanish: 'libro', english: 'book', emoji: '📚', pronunciation: 'LEE-bro' },
      { spanish: 'lápiz', english: 'pencil', emoji: '✏️', pronunciation: 'LA-pees' },
      { spanish: 'maestro', english: 'teacher', emoji: '👨‍🏫', pronunciation: 'mah-EHS-tro' },
      { spanish: 'clase', english: 'class', emoji: '📖', pronunciation: 'KLA-seh' },
      { spanish: 'tarea', english: 'homework', emoji: '📝', pronunciation: 'ta-REH-a' },
      { spanish: 'pupitre', english: 'desk', emoji: '🪑', pronunciation: 'poo-PEE-treh' },
      { spanish: 'pizarra', english: 'board', emoji: '📋', pronunciation: 'pee-SA-ra' },
      { spanish: 'recreo', english: 'recess', emoji: '🎉', pronunciation: 'reh-KREH-o' },
    ],
  },
  {
    id: 'food',
    name: 'Food & Fruits',
    emoji: '🍎',
    difficulty: 'hard',
    words: [
      { spanish: 'manzana', english: 'apple', emoji: '🍎', pronunciation: 'man-SA-na' },
      { spanish: 'naranja', english: 'orange', emoji: '🍊', pronunciation: 'na-RAN-ha' },
      { spanish: 'plátano', english: 'banana', emoji: '🍌', pronunciation: 'PLA-ta-no' },
      { spanish: 'leche', english: 'milk', emoji: '🥛', pronunciation: 'LEH-cheh' },
      { spanish: 'queso', english: 'cheese', emoji: '🧀', pronunciation: 'KEH-so' },
      { spanish: 'huevo', english: 'egg', emoji: '🥚', pronunciation: 'WEH-vo' },
      { spanish: 'pollo', english: 'chicken', emoji: '🍗', pronunciation: 'PO-yo' },
      { spanish: 'arroz', english: 'rice', emoji: '🍚', pronunciation: 'a-ROS' },
      { spanish: 'sopa', english: 'soup', emoji: '🍲', pronunciation: 'SO-pa' },
    ],
  },

  // ==================== EXPERT (9x9 with time challenge) ====================
  {
    id: 'emotions',
    name: 'Emotions & Feelings',
    emoji: '🎭',
    difficulty: 'expert',
    words: [
      { spanish: 'feliz', english: 'happy', emoji: '😊', pronunciation: 'feh-LEES' },
      { spanish: 'triste', english: 'sad', emoji: '😢', pronunciation: 'TREES-teh' },
      { spanish: 'enojado', english: 'angry', emoji: '😠', pronunciation: 'eh-no-HA-do' },
      { spanish: 'miedo', english: 'fear', emoji: '😨', pronunciation: 'MYEH-do' },
      { spanish: 'sorpresa', english: 'surprise', emoji: '😲', pronunciation: 'sor-PREH-sa' },
      { spanish: 'amor', english: 'love', emoji: '❤️', pronunciation: 'ah-MOR' },
      { spanish: 'calma', english: 'calm', emoji: '😌', pronunciation: 'KAL-ma' },
      { spanish: 'orgullo', english: 'pride', emoji: '🦁', pronunciation: 'or-GOO-yo' },
      { spanish: 'vergüenza', english: 'shame', emoji: '😳', pronunciation: 'vehr-GWEN-sa' },
    ],
  },
  {
    id: 'nature',
    name: 'Nature & Weather',
    emoji: '🌿',
    difficulty: 'expert',
    words: [
      { spanish: 'sol', english: 'sun', emoji: '☀️', pronunciation: 'SOL' },
      { spanish: 'luna', english: 'moon', emoji: '🌙', pronunciation: 'LOO-na' },
      { spanish: 'lluvia', english: 'rain', emoji: '🌧️', pronunciation: 'YOO-vya' },
      { spanish: 'nieve', english: 'snow', emoji: '❄️', pronunciation: 'NYEH-veh' },
      { spanish: 'viento', english: 'wind', emoji: '💨', pronunciation: 'VYEN-to' },
      { spanish: 'árbol', english: 'tree', emoji: '🌳', pronunciation: 'AR-bol' },
      { spanish: 'flor', english: 'flower', emoji: '🌸', pronunciation: 'FLOR' },
      { spanish: 'mar', english: 'sea', emoji: '🌊', pronunciation: 'MAR' },
      { spanish: 'montaña', english: 'mountain', emoji: '🏔️', pronunciation: 'mon-TA-nya' },
    ],
  },
];

// Helper to get themes by difficulty
export const getThemesByDifficulty = (difficulty: DifficultyLevel): SpanishTheme[] => {
  return spanishThemes.filter(theme => theme.difficulty === difficulty);
};

// Get a random theme for a difficulty
export const getRandomTheme = (difficulty: DifficultyLevel): SpanishTheme | undefined => {
  const themes = getThemesByDifficulty(difficulty);
  if (themes.length === 0) return undefined;
  return themes[Math.floor(Math.random() * themes.length)];
};

// Get words for a specific grid size (picks from available themes)
export const getWordsForGrid = (difficulty: DifficultyLevel): SpanishWord[] => {
  const gridSize = sudokuGridSizes[difficulty];
  const theme = getRandomTheme(difficulty);
  if (!theme) return [];
  return theme.words.slice(0, gridSize);
};

// Store custom themes in localStorage
export const getStoredThemes = (): SpanishTheme[] => {
  const stored = storageService.getItem<SpanishTheme[]>('spanish_sudoku_themes');
  if (stored) {
    return [...spanishThemes, ...stored];
  }
  return spanishThemes;
};

export const saveCustomTheme = (theme: SpanishTheme) => {
  const stored = storageService.getItem<SpanishTheme[]>('spanish_sudoku_themes');
  const customThemes: SpanishTheme[] = stored ? stored : [];
  customThemes.push(theme);
  storageService.setItem('spanish_sudoku_themes', customThemes);
};

import { storageService } from '@/services/storage/storageService';
import { UserRole } from '@/contexts/AuthContext';
