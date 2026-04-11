import { storageService } from '@/services/storage/storageService';
import { UserRole } from '@/contexts/AuthContext';
import { SupportedLanguage } from '@/contexts/i18n';
import type { SkillLiteral } from '@pequemente/shared/types/skillType';

// ============================================
// CONTENT TEMPLATE SYSTEM
// ============================================
// This is the unified content schema for all games.
// Add new questions/words by following these templates.
// No code changes needed - just add to the arrays!

// ============================================
// GAME MODES - Add new modes here
// ============================================
export type GameModeId =
  | 'think-feel'
  | 'spanish-sudoku'
  | 'logic-detectives'
  | 'tower-hanoi'
  | 'yoga-kids'
  | 'clock-quest'
  | 'lego'
  | 'santa-delivery'
  | 'language-games'; // NEW: LanguageBee module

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
    id: 'logic-detectives',
    title: 'Logic Detectives',
    subtitle: 'Solve Mysteries',
    emoji: '🕵️‍♂️🔍',
    description: 'Solve fun logic puzzles and mysteries!',
    color: 'bg-gradient-to-br from-blue-400 to-indigo-600',
    available: true,
  },
  {
    id: 'tower-hanoi',
    title: 'LEGO Hanoi',
    subtitle: 'Plan & Build',
    emoji: '🗼🧱',
    description: 'Move bricks to build the tower — big can’t go on small!',
    color: 'bg-gradient-to-br from-rose-400 to-fuchsia-600',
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
    title: 'Hora Española',
    subtitle: 'Clock Master',
    emoji: '🕐🇪🇸',
    description: 'Read clock hands, learn Spanish time phrases, and build time confidence step by step!',
    color: 'bg-gradient-to-br from-indigo-400 to-purple-600',
    available: true,
  },
  {
    id: 'lego',
    title: 'LEGO Builder',
    subtitle: 'Build & Create',
    emoji: '🧱',
    description: 'Build amazing creations with LEGO blocks!',
    color: 'bg-gradient-to-br from-yellow-400 to-orange-500',
    available: false,
    comingSoon: true,
  },
  {
    id: 'santa-delivery',
    title: "Santa's Delivery",
    subtitle: 'Plan Routes',
    emoji: '🎅🎄',
    description: 'Help Santa plan the best routes to deliver gifts!',
    color: 'bg-gradient-to-br from-red-500 to-red-700',
    available: true,
  },
  {
    id: 'language-games',
    title: 'LanguageBee',
    subtitle: 'Learn Words & Speak',
    emoji: '🎤📚',
    description: 'Practice pronunciation, match words, and build vocabulary!',
    color: 'bg-gradient-to-br from-green-400 to-blue-500',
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
  skill: SkillLiteral;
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
  // Backwards-compatible fields for older components that expect direct properties
  english?: string;
  spanish?: string;
}

export interface SudokuTheme {
  id: string;
  name: Record<SupportedLanguage, string>; // Localized theme name
  emoji: string;
  difficulty: DifficultyLevel;
  words: SudokuWord[];
}

// Backwards-compatible aliases for older code that referenced Spanish-specific types
export type SpanishWord = SudokuWord;
export type SpanishTheme = SudokuTheme;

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
      ar: 'الروتين اليومي',
      de: 'Daily Routine'
    },
    emoji: '🌅',
    difficulty: 'easy',
    words: [
      {
        id: 'wake-up',
        text: { en: 'Wake up', es: 'Levantarme', hi: 'जागना', ar: 'استيقظ', de: 'Wake up' },
        emoji: '🛏️',
        pronunciation: { en: 'wake up', es: 'leh-van-TAR-meh', hi: 'jaagna', ar: 'istayqiz', de: 'wake up' }
      },
      {
        id: 'brush-teeth',
        text: { en: 'Brush teeth', es: 'Cepillarse', hi: 'ब्रश करना', ar: 'تنظيف الأسنان', de: 'Brush teeth' },
        emoji: '🪥',
        pronunciation: { en: 'brush teeth', es: 'seh-pee-YAR-seh', hi: 'brush karna', ar: 'tanzeef al-asnan', de: 'brush teeth' }
      },
      {
        id: 'breakfast',
        text: { en: 'Breakfast', es: 'Desayunar', hi: 'नाश्ता', ar: 'إفطار', de: 'Breakfast' },
        emoji: '🥣',
        pronunciation: { en: 'breakfast', es: 'deh-sah-yoo-NAR', hi: 'nashta', ar: 'iftar', de: 'breakfast' }
      },
      {
        id: 'sleep',
        text: { en: 'Sleep', es: 'Dormir', hi: 'सोना', ar: 'نوم', de: 'Sleep' },
        emoji: '😴',
        pronunciation: { en: 'sleep', es: 'dor-MEER', hi: 'sona', ar: 'nawm', de: 'sleep' }
      },
    ],
  },
  {
    id: 'colors',
    name: {
      en: 'Colors',
      es: 'Colores',
      hi: 'रंग',
      ar: 'ألوان',
      de: 'Colors'
    },
    emoji: '🎨',
    difficulty: 'easy',
    words: [
      {
        id: 'red',
        text: { en: 'Red', es: 'Rojo', hi: 'लाल', ar: 'أحمر', de: 'Red' },
        emoji: '🔴',
        pronunciation: { en: 'red', es: 'RO-ho', hi: 'laal', ar: 'ah-mar', de: 'red' }
      },
      {
        id: 'blue',
        text: { en: 'Blue', es: 'Azul', hi: 'नीला', ar: 'أزرق', de: 'Blue' },
        emoji: '🔵',
        pronunciation: { en: 'blue', es: 'ah-SOOL', hi: 'neela', ar: 'az-raq', de: 'blue' }
      },
      {
        id: 'green',
        text: { en: 'Green', es: 'Verde', hi: 'हरा', ar: 'أخضر', de: 'Green' },
        emoji: '🟢',
        pronunciation: { en: 'green', es: 'VEHR-deh', hi: 'hara', ar: 'akh-dar', de: 'green' }
      },
      {
        id: 'yellow',
        text: { en: 'Yellow', es: 'Amarillo', hi: 'पीला', ar: 'أصفر', de: 'Yellow' },
        emoji: '🟡',
        pronunciation: { en: 'yellow', es: 'ah-mah-REE-yo', hi: 'peela', ar: 'as-far', de: 'yellow' }
      },
    ],
  },
  {
    id: 'animals',
    name: {
      en: 'Animals',
      es: 'Animales',
      hi: 'जानवर',
      ar: 'حيوانات',
      de: 'Animals'
    },
    emoji: '🐾',
    difficulty: 'easy',
    words: [
      {
        id: 'dog',
        text: { en: 'Dog', es: 'Perro', hi: 'कुत्ता', ar: 'كلب', de: 'Dog' },
        emoji: '🐕',
        pronunciation: { en: 'dog', es: 'PEH-ro', hi: 'kutta', ar: 'kalb', de: 'dog' }
      },
      {
        id: 'cat',
        text: { en: 'Cat', es: 'Gato', hi: 'बिल्ली', ar: 'قطة', de: 'Cat' },
        emoji: '🐱',
        pronunciation: { en: 'cat', es: 'GAH-to', hi: 'billi', ar: 'qitta', de: 'cat' }
      },
      {
        id: 'bird',
        text: { en: 'Bird', es: 'Pájaro', hi: 'पक्षी', ar: 'طائر', de: 'Bird' },
        emoji: '🐦',
        pronunciation: { en: 'bird', es: 'PAH-ha-ro', hi: 'pakshi', ar: 'tair', de: 'bird' }
      },
      {
        id: 'fish',
        text: { en: 'Fish', es: 'Pez', hi: 'मछली', ar: 'سمكة', de: 'Fish' },
        emoji: '🐟',
        pronunciation: { en: 'fish', es: 'PEHS', hi: 'machli', ar: 'samaka', de: 'fish' }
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
      ar: 'أرقام',
      de: 'Numbers'
    },
    emoji: '🔢',
    difficulty: 'medium',
    words: [
      { id: 'one', text: { en: 'One', es: 'Uno', hi: 'एक', ar: 'واحد', de: 'One' }, emoji: '1️⃣', pronunciation: { en: 'one', es: 'OO-no', hi: 'ek', ar: 'wahid', de: 'one' } },
      { id: 'two', text: { en: 'Two', es: 'Dos', hi: 'दो', ar: 'اثنان', de: 'Two' }, emoji: '2️⃣', pronunciation: { en: 'two', es: 'DOS', hi: 'do', ar: 'ithnan', de: 'two' } },
      { id: 'three', text: { en: 'Three', es: 'Tres', hi: 'तीन', ar: 'ثلاثة', de: 'Three' }, emoji: '3️⃣', pronunciation: { en: 'three', es: 'TRES', hi: 'teen', ar: 'thalatha', de: 'three' } },
      { id: 'four', text: { en: 'Four', es: 'Cuatro', hi: 'चार', ar: 'أربعة', de: 'Four' }, emoji: '4️⃣', pronunciation: { en: 'four', es: 'KWA-tro', hi: 'chaar', ar: 'arbaa', de: 'four' } },
      { id: 'five', text: { en: 'Five', es: 'Cinco', hi: 'पांच', ar: 'خمسة', de: 'Five' }, emoji: '5️⃣', pronunciation: { en: 'five', es: 'SEEN-ko', hi: 'paanch', ar: 'khamsa', de: 'five' } },
      { id: 'six', text: { en: 'Six', es: 'Seis', hi: 'छह', ar: 'ستة', de: 'Six' }, emoji: '6️⃣', pronunciation: { en: 'six', es: 'SAYS', hi: 'chah', ar: 'sitta', de: 'six' } },
    ]
  },
  {
    id: 'family',
    name: {
      en: 'Family',
      es: 'Familia',
      hi: 'परिवार',
      ar: 'عائلة',
      de: 'Family'
    },
    emoji: '👨‍👩‍👧‍👦',
    difficulty: 'medium',
    words: [
      { id: 'mom', text: { en: 'Mom', es: 'Mamá', hi: 'माँ', ar: 'أمي', de: 'Mom' }, emoji: '👩', pronunciation: { en: 'mom', es: 'ma-MA', hi: 'maa', ar: 'ummi', de: 'mom' } },
      { id: 'dad', text: { en: 'Dad', es: 'Papá', hi: 'पिता', ar: 'أبي', de: 'Dad' }, emoji: '👨', pronunciation: { en: 'dad', es: 'pa-PA', hi: 'pita', ar: 'abi', de: 'dad' } },
      { id: 'brother', text: { en: 'Brother', es: 'Hermano', hi: 'भाई', ar: 'أخ', de: 'Brother' }, emoji: '👦', pronunciation: { en: 'brother', es: 'ehr-MAH-no', hi: 'bhai', ar: 'akh', de: 'brother' } },
      { id: 'sister', text: { en: 'Sister', es: 'Hermana', hi: 'बहन', ar: 'أخت', de: 'Sister' }, emoji: '👧', pronunciation: { en: 'sister', es: 'ehr-MAH-na', hi: 'behen', ar: 'ukht', de: 'sister' } },
      { id: 'grandpa', text: { en: 'Grandpa', es: 'Abuelo', hi: 'दादा', ar: 'جد', de: 'Grandpa' }, emoji: '👴', pronunciation: { en: 'grandpa', es: 'ah-BWEH-lo', hi: 'dada', ar: 'jadd', de: 'grandpa' } },
      { id: 'grandma', text: { en: 'Grandma', es: 'Abuela', hi: 'दादी', ar: 'جدة', de: 'Grandma' }, emoji: '👵', pronunciation: { en: 'grandma', es: 'ah-BWEH-la', hi: 'dadi', ar: 'jadda', de: 'grandma' } },
    ],
  },
  {
    id: 'nature',
    name: {
      en: 'Nature',
      es: 'Naturaleza',
      hi: 'प्रकृति',
      ar: 'طبيعة',
      de: 'Nature'
    },
    emoji: '🌿',
    difficulty: 'expert',
    words: [
      { id: 'sun', text: { en: 'Sun', es: 'Sol', hi: 'सूरज', ar: 'شمس', de: 'Sun' }, emoji: '☀️', pronunciation: { en: 'sun', es: 'SOL', hi: 'suraj', ar: 'shams', de: 'sun' } },
      { id: 'moon', text: { en: 'Moon', es: 'Luna', hi: 'चांद', ar: 'قمر', de: 'Moon' }, emoji: '🌙', pronunciation: { en: 'moon', es: 'LOO-na', hi: 'chand', ar: 'qamar', de: 'moon' } },
      { id: 'rain', text: { en: 'Rain', es: 'Lluvia', hi: 'बारिश', ar: 'مطر', de: 'Rain' }, emoji: '🌧️', pronunciation: { en: 'rain', es: 'YOO-vya', hi: 'baarish', ar: 'matar', de: 'rain' } },
      { id: 'snow', text: { en: 'Snow', es: 'Nieve', hi: 'बर्फ', ar: 'ثلج', de: 'Snow' }, emoji: '❄️', pronunciation: { en: 'snow', es: 'NYEH-veh', hi: 'barf', ar: 'thalj', de: 'snow' } },
      { id: 'wind', text: { en: 'Wind', es: 'Viento', hi: 'हवा', ar: 'ريح', de: 'Wind' }, emoji: '💨', pronunciation: { en: 'wind', es: 'VYEN-to', hi: 'hawa', ar: 'reeh', de: 'wind' } },
      { id: 'tree', text: { en: 'Tree', es: 'Árbol', hi: 'पेड़', ar: 'شجرة', de: 'Tree' }, emoji: '🌳', pronunciation: { en: 'tree', es: 'AR-bol', hi: 'ped', ar: 'shajara', de: 'tree' } },
      { id: 'flower', text: { en: 'Flower', es: 'Flor', hi: 'फूल', ar: 'زهرة', de: 'Flower' }, emoji: '🌸', pronunciation: { en: 'flower', es: 'FLOR', hi: 'phool', ar: 'zahra', de: 'flower' } },
      { id: 'sea', text: { en: 'Sea', es: 'Mar', hi: 'समुद्र', ar: 'بحر', de: 'Sea' }, emoji: '🌊', pronunciation: { en: 'sea', es: 'MAR', hi: 'samudra', ar: 'bahr', de: 'sea' } },
      { id: 'mountain', text: { en: 'Mountain', es: 'Montaña', hi: 'पहाड़', ar: 'جبل', de: 'Mountain' }, emoji: '🏔️', pronunciation: { en: 'mountain', es: 'mon-TA-nya', hi: 'pahad', ar: 'jabal', de: 'mountain' } },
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
  // Map words to include legacy fields (english/spanish) for backward compatibility
  return theme.words.slice(0, gridSize).map(w => ({
    ...w,
    english: w.text?.en ?? undefined,
    spanish: w.text?.es ?? undefined,
  }));
};

// Store custom themes in localStorage
// Note: We need an instance of storageService or import the unified one.
// Assuming storageService is exported from '@/services/storage/storageService' as a default or named export instance.
// Let's import the service correctly at the top, or move these functions to a service file if they depend on services.
// For now, I will fix the import issues.
