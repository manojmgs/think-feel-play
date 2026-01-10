import { storageService } from '@/services/storage/storageService';
import { UserRole } from '@/contexts/AuthContext';
import { SupportedLanguage } from '@/contexts/i18n';

// ============================================
// CONTENT TEMPLATE SYSTEM
// ============================================
// This is the unified content schema for all games.
// Add new questions/words by following these templates.
// No code changes needed - just add to the arrays!

// ============================================
// GAME MODES - Add new modes here
// ============================================
export type GameModeId = 'think-feel' | 'spanish-sudoku' | 'lego' | 'logic-detectives' | 'yoga-kids' | 'clock-quest';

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
    title: 'Word Sudoku',
    subtitle: 'Learn New Words',
    emoji: '🧩',
    description: 'Learn vocabulary through fun Sudoku puzzles!',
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
    title: 'Yoga Champs',
    subtitle: 'Relax & Move',
    emoji: '🧘‍♂️✨',
    description: 'Learn fun yoga poses and feel calm!',
    color: 'bg-gradient-to-br from-green-400 to-emerald-600',
    available: true,
  },
  {
    id: 'clock-quest',
    title: 'Clock Quest',
    subtitle: 'Master Telling Time',
    emoji: '⏰🧩',
    description: 'Learn to read clocks, from numbers to Roman numerals!',
    color: 'bg-gradient-to-br from-indigo-400 to-purple-600',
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
export interface SudokuWord {
  id: string; // Added ID for tracking
  text: Record<SupportedLanguage, string>;
  emoji: string;
  pronunciation?: Record<SupportedLanguage, string>;
}

export interface SudokuTheme {
  id: string;
  name: Record<SupportedLanguage, string>; // Localized theme name
  emoji: string;
  difficulty: DifficultyLevel;
  words: SudokuWord[];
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
// SUDOKU WORD THEMES
// Add new themes by following this template!
// ============================================
export const sudokuThemes: SudokuTheme[] = [
  // ==================== EASY (4x4) ====================
  {
    id: 'daily-routine',
    name: {
      en: 'Daily Routine',
      es: 'Rutina Diaria',
      hi: 'दैनिक दिनचर्या',
      ar: 'الروتين اليومي'
    },
    emoji: '🌅',
    difficulty: 'easy',
    words: [
      {
        id: 'wake-up',
        text: { en: 'Wake up', es: 'Levantarme', hi: 'जागना', ar: 'استيقظ' },
        emoji: '🛏️',
        pronunciation: { en: 'wake up', es: 'leh-van-TAR-meh', hi: 'jaagna', ar: 'istayqiz' }
      },
      {
        id: 'brush-teeth',
        text: { en: 'Brush teeth', es: 'Cepillarse', hi: 'ब्रश करना', ar: 'تنظيف الأسنان' },
        emoji: '🪥',
        pronunciation: { en: 'brush teeth', es: 'seh-pee-YAR-seh', hi: 'brush karna', ar: 'tanzeef al-asnan' }
      },
      {
        id: 'breakfast',
        text: { en: 'Breakfast', es: 'Desayunar', hi: 'नाश्ता', ar: 'إفطار' },
        emoji: '🥣',
        pronunciation: { en: 'breakfast', es: 'deh-sah-yoo-NAR', hi: 'nashta', ar: 'iftar' }
      },
      {
        id: 'sleep',
        text: { en: 'Sleep', es: 'Dormir', hi: 'सोना', ar: 'نوم' },
        emoji: '😴',
        pronunciation: { en: 'sleep', es: 'dor-MEER', hi: 'sona', ar: 'nawm' }
      },
    ],
  },
  {
    id: 'colors',
    name: {
      en: 'Colors',
      es: 'Colores',
      hi: 'रंग',
      ar: 'ألوان'
    },
    emoji: '🎨',
    difficulty: 'easy',
    words: [
      {
        id: 'red',
        text: { en: 'Red', es: 'Rojo', hi: 'लाल', ar: 'أحمر' },
        emoji: '🔴',
        pronunciation: { en: 'red', es: 'RO-ho', hi: 'laal', ar: 'ah-mar' }
      },
      {
        id: 'blue',
        text: { en: 'Blue', es: 'Azul', hi: 'नीला', ar: 'أزرق' },
        emoji: '🔵',
        pronunciation: { en: 'blue', es: 'ah-SOOL', hi: 'neela', ar: 'az-raq' }
      },
      {
        id: 'green',
        text: { en: 'Green', es: 'Verde', hi: 'हरा', ar: 'أخضر' },
        emoji: '🟢',
        pronunciation: { en: 'green', es: 'VEHR-deh', hi: 'hara', ar: 'akh-dar' }
      },
      {
        id: 'yellow',
        text: { en: 'Yellow', es: 'Amarillo', hi: 'पीला', ar: 'أصفر' },
        emoji: '🟡',
        pronunciation: { en: 'yellow', es: 'ah-mah-REE-yo', hi: 'peela', ar: 'as-far' }
      },
    ],
  },
  {
    id: 'animals',
    name: {
      en: 'Animals',
      es: 'Animales',
      hi: 'जानवर',
      ar: 'حيوانات'
    },
    emoji: '🐾',
    difficulty: 'easy',
    words: [
      {
        id: 'dog',
        text: { en: 'Dog', es: 'Perro', hi: 'कुत्ता', ar: 'كلب' },
        emoji: '🐕',
        pronunciation: { en: 'dog', es: 'PEH-ro', hi: 'kutta', ar: 'kalb' }
      },
      {
        id: 'cat',
        text: { en: 'Cat', es: 'Gato', hi: 'बिल्ली', ar: 'قطة' },
        emoji: '🐱',
        pronunciation: { en: 'cat', es: 'GAH-to', hi: 'billi', ar: 'qitta' }
      },
      {
        id: 'bird',
        text: { en: 'Bird', es: 'Pájaro', hi: 'पक्षी', ar: 'طائر' },
        emoji: '🐦',
        pronunciation: { en: 'bird', es: 'PAH-ha-ro', hi: 'pakshi', ar: 'tair' }
      },
      {
        id: 'fish',
        text: { en: 'Fish', es: 'Pez', hi: 'मछली', ar: 'سمكة' },
        emoji: '🐟',
        pronunciation: { en: 'fish', es: 'PEHS', hi: 'machli', ar: 'samaka' }
      },
    ],
  },

  // ==================== MEDIUM (6x6) ====================
  {
    id: 'numbers',
    name: {
      en: 'Numbers',
      es: 'Números',
      hi: 'संख्याएँ',
      ar: 'أرقام'
    },
    emoji: '🔢',
    difficulty: 'medium',
    words: [
      { id: 'one', text: { en: 'One', es: 'Uno', hi: 'एक', ar: 'واحد' }, emoji: '1️⃣', pronunciation: { en: 'one', es: 'OO-no', hi: 'ek', ar: 'wahid' } },
      { id: 'two', text: { en: 'Two', es: 'Dos', hi: 'दो', ar: 'اثنان' }, emoji: '2️⃣', pronunciation: { en: 'two', es: 'DOS', hi: 'do', ar: 'ithnan' } },
      { id: 'three', text: { en: 'Three', es: 'Tres', hi: 'तीन', ar: 'ثلاثة' }, emoji: '3️⃣', pronunciation: { en: 'three', es: 'TRES', hi: 'teen', ar: 'thalatha' } },
      { id: 'four', text: { en: 'Four', es: 'Cuatro', hi: 'चार', ar: 'أربعة' }, emoji: '4️⃣', pronunciation: { en: 'four', es: 'KWA-tro', hi: 'chaar', ar: 'arbaa' } },
      { id: 'five', text: { en: 'Five', es: 'Cinco', hi: 'पांच', ar: 'خمسة' }, emoji: '5️⃣', pronunciation: { en: 'five', es: 'SEEN-ko', hi: 'paanch', ar: 'khamsa' } },
      { id: 'six', text: { en: 'Six', es: 'Seis', hi: 'छह', ar: 'ستة' }, emoji: '6️⃣', pronunciation: { en: 'six', es: 'SAYS', hi: 'chah', ar: 'sitta' } },
    ]
  },
  {
    id: 'family',
    name: {
      en: 'Family',
      es: 'Familia',
      hi: 'परिवार',
      ar: 'عائلة'
    },
    emoji: '👨‍👩‍👧‍👦',
    difficulty: 'medium',
    words: [
      { id: 'mom', text: { en: 'Mom', es: 'Mamá', hi: 'माँ', ar: 'أمي' }, emoji: '👩', pronunciation: { en: 'mom', es: 'ma-MA', hi: 'maa', ar: 'ummi' } },
      { id: 'dad', text: { en: 'Dad', es: 'Papá', hi: 'पिता', ar: 'أبي' }, emoji: '👨', pronunciation: { en: 'dad', es: 'pa-PA', hi: 'pita', ar: 'abi' } },
      { id: 'brother', text: { en: 'Brother', es: 'Hermano', hi: 'भाई', ar: 'أخ' }, emoji: '👦', pronunciation: { en: 'brother', es: 'ehr-MAH-no', hi: 'bhai', ar: 'akh' } },
      { id: 'sister', text: { en: 'Sister', es: 'Hermana', hi: 'बहन', ar: 'أخت' }, emoji: '👧', pronunciation: { en: 'sister', es: 'ehr-MAH-na', hi: 'behen', ar: 'ukht' } },
      { id: 'grandpa', text: { en: 'Grandpa', es: 'Abuelo', hi: 'दादा', ar: 'جد' }, emoji: '👴', pronunciation: { en: 'grandpa', es: 'ah-BWEH-lo', hi: 'dada', ar: 'jadd' } },
      { id: 'grandma', text: { en: 'Grandma', es: 'Abuela', hi: 'दादी', ar: 'جدة' }, emoji: '👵', pronunciation: { en: 'grandma', es: 'ah-BWEH-la', hi: 'dadi', ar: 'jadda' } },
    ],
  },
  {
    id: 'nature',
    name: {
      en: 'Nature',
      es: 'Naturaleza',
      hi: 'प्रकृति',
      ar: 'طبيعة'
    },
    emoji: '🌿',
    difficulty: 'expert',
    words: [
      { id: 'sun', text: { en: 'Sun', es: 'Sol', hi: 'सूरज', ar: 'شمس' }, emoji: '☀️', pronunciation: { en: 'sun', es: 'SOL', hi: 'suraj', ar: 'shams' } },
      { id: 'moon', text: { en: 'Moon', es: 'Luna', hi: 'चांद', ar: 'قمر' }, emoji: '🌙', pronunciation: { en: 'moon', es: 'LOO-na', hi: 'chand', ar: 'qamar' } },
      { id: 'rain', text: { en: 'Rain', es: 'Lluvia', hi: 'बारिश', ar: 'مطر' }, emoji: '🌧️', pronunciation: { en: 'rain', es: 'YOO-vya', hi: 'baarish', ar: 'matar' } },
      { id: 'snow', text: { en: 'Snow', es: 'Nieve', hi: 'बर्फ', ar: 'ثلج' }, emoji: '❄️', pronunciation: { en: 'snow', es: 'NYEH-veh', hi: 'barf', ar: 'thalj' } },
      { id: 'wind', text: { en: 'Wind', es: 'Viento', hi: 'हवा', ar: 'ريح' }, emoji: '💨', pronunciation: { en: 'wind', es: 'VYEN-to', hi: 'hawa', ar: 'reeh' } },
      { id: 'tree', text: { en: 'Tree', es: 'Árbol', hi: 'पेड़', ar: 'شجرة' }, emoji: '🌳', pronunciation: { en: 'tree', es: 'AR-bol', hi: 'ped', ar: 'shajara' } },
      { id: 'flower', text: { en: 'Flower', es: 'Flor', hi: 'फूल', ar: 'زهرة' }, emoji: '🌸', pronunciation: { en: 'flower', es: 'FLOR', hi: 'phool', ar: 'zahra' } },
      { id: 'sea', text: { en: 'Sea', es: 'Mar', hi: 'समुद्र', ar: 'بحر' }, emoji: '🌊', pronunciation: { en: 'sea', es: 'MAR', hi: 'samudra', ar: 'bahr' } },
      { id: 'mountain', text: { en: 'Mountain', es: 'Montaña', hi: 'पहाड़', ar: 'جبل' }, emoji: '🏔️', pronunciation: { en: 'mountain', es: 'mon-TA-nya', hi: 'pahad', ar: 'jabal' } },
    ],
  },
];

// Helper to get themes by difficulty
export const getThemesByDifficulty = (difficulty: DifficultyLevel): SudokuTheme[] => {
  return sudokuThemes.filter(theme => theme.difficulty === difficulty);
};

// Get a random theme for a difficulty
export const getRandomTheme = (difficulty: DifficultyLevel): SudokuTheme | undefined => {
  const themes = getThemesByDifficulty(difficulty);
  if (themes.length === 0) return undefined;
  return themes[Math.floor(Math.random() * themes.length)];
};

// Get words for a specific grid size (picks from available themes)
export const getWordsForGrid = (difficulty: DifficultyLevel): SudokuWord[] => {
  const gridSize = sudokuGridSizes[difficulty];
  const theme = getRandomTheme(difficulty);
  if (!theme) return [];
  return theme.words.slice(0, gridSize);
};

// Store custom themes in localStorage
// Note: We need an instance of storageService or import the unified one.
// Assuming storageService is exported from '@/services/storage/storageService' as a default or named export instance.
// Let's import the service correctly at the top, or move these functions to a service file if they depend on services.
// For now, I will fix the import issues.
