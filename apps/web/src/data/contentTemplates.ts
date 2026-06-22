import { storageService } from '@/services/storage/storageService';
import type { UserRole } from '@/contexts/AuthCore';
import { SupportedLanguage } from '@/contexts/i18n';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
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
  | 'language-games'
  | 'creative-lab'   // Creative Lab (CREATIVITY pillar)
  | 'focus-arena';   // Focus Arena (EXEC pillar)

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
  {
    id: 'creative-lab',
    title: 'Creative Lab',
    subtitle: 'Think Outside the Box',
    emoji: '💡',
    description: 'Divergent thinking, reframing, storytelling and creative problem-solving!',
    color: 'bg-gradient-to-br from-amber-400 to-orange-500',
    available: true,
  },
  {
    id: 'focus-arena',
    title: 'Focus Arena',
    subtitle: 'Plan & Finish',
    emoji: '🎯',
    description: 'Build task initiation, attention, planning, and follow-through skills!',
    color: 'bg-gradient-to-br from-emerald-400 to-teal-600',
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
type SupportedLanguageText = Record<SupportedLanguage, string>;

export interface SudokuWord {
  id: string; // Added ID for tracking
  text: SupportedLanguageText;
  emoji: string;
  pronunciation?: SupportedLanguageText;
  // Backwards-compatible fields for older components that expect direct properties
  english?: string;
  spanish?: string;
}

export interface SudokuTheme {
  id: string;
  name: SupportedLanguageText; // Localized theme name
  emoji: string;
  difficulty: DifficultyLevel;
  words: SudokuWord[];
}

interface AuthoredSudokuWord extends Omit<SudokuWord, 'text' | 'pronunciation'> {
  text: LocalizedString;
  pronunciation?: LocalizedString;
}

interface AuthoredSudokuTheme extends Omit<SudokuTheme, 'name' | 'words'> {
  name: LocalizedString;
  words: AuthoredSudokuWord[];
}

function toSupportedLanguageText(field: LocalizedString): SupportedLanguageText {
  return {
    en: field.en,
    es: field.es ?? field.en,
    fr: field.fr ?? field.en,
    hi: field.hi ?? field.en,
    ar: field.ar ?? field.en,
    de: field.de ?? field.en,
  };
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
const AUTHORED_SUDOKU_THEMES: AuthoredSudokuTheme[] = [
  // ==================== EASY (4x4) ====================
  {
    id: 'daily-routine',
    name: {
      en: 'Daily Routine',
      es: 'Rutina Diaria',
      hi: 'दैनिक दिनचर्या',
      ar: 'الروتين اليومي',
      de: 'Daily Routine',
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
      de: 'Colors',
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
      de: 'Animals',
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
      de: 'Numbers',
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
      de: 'Family',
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
      de: 'Nature',
    },
    emoji: '🌿',
    difficulty: 'hard',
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
  {
    id: 'sports',
    name: {
      en: 'Sports',
      es: 'Deportes',
      hi: 'खेल',
      ar: 'رياضة',
      de: 'Sports',
    },
    emoji: '⚽',
    difficulty: 'hard',
    words: [
      { id: 'football', text: { en: 'Football', es: 'Fútbol', hi: 'फुटबॉल', ar: 'كرة القدم', de: 'Football' }, emoji: '⚽', pronunciation: { en: 'football', es: 'FOOT-bol', hi: 'football', ar: 'kurat al-qadam', de: 'football' } },
      { id: 'basketball', text: { en: 'Basketball', es: 'Baloncesto', hi: 'बास्केटबॉल', ar: 'كرة السلة', de: 'Basketball' }, emoji: '🏀', pronunciation: { en: 'basketball', es: 'ba-lon-SES-to', hi: 'basketball', ar: 'kurat al-salla', de: 'basketball' } },
      { id: 'swimming', text: { en: 'Swimming', es: 'Natación', hi: 'तैराकी', ar: 'سباحة', de: 'Swimming' }, emoji: '🏊', pronunciation: { en: 'swimming', es: 'na-ta-SYON', hi: 'tairaki', ar: 'sibaha', de: 'swimming' } },
      { id: 'running', text: { en: 'Running', es: 'Correr', hi: 'दौड़ना', ar: 'جري', de: 'Running' }, emoji: '🏃', pronunciation: { en: 'running', es: 'ko-REHR', hi: 'daudna', ar: 'jary', de: 'running' } },
      { id: 'tennis', text: { en: 'Tennis', es: 'Tenis', hi: 'टेनिस', ar: 'تنس', de: 'Tennis' }, emoji: '🎾', pronunciation: { en: 'tennis', es: 'TEH-nis', hi: 'tennis', ar: 'tenis', de: 'tennis' } },
      { id: 'cycling', text: { en: 'Cycling', es: 'Ciclismo', hi: 'साइकिलिंग', ar: 'ركوب الدراجات', de: 'Cycling' }, emoji: '🚴', pronunciation: { en: 'cycling', es: 'si-KLIS-mo', hi: 'cycling', ar: 'rukub al-darrajat', de: 'cycling' } },
      { id: 'volleyball', text: { en: 'Volleyball', es: 'Voleibol', hi: 'वॉलीबॉल', ar: 'كرة الطائرة', de: 'Volleyball' }, emoji: '🏐', pronunciation: { en: 'volleyball', es: 'vo-lei-BOL', hi: 'volleyball', ar: 'kurat al-taira', de: 'volleyball' } },
      { id: 'gymnastics', text: { en: 'Gymnastics', es: 'Gimnasia', hi: 'जिम्नास्टिक्स', ar: 'جمباز', de: 'Gymnastics' }, emoji: '🤸', pronunciation: { en: 'gymnastics', es: 'him-NA-sya', hi: 'gymnastics', ar: 'jumbaz', de: 'gymnastics' } },
      { id: 'archery', text: { en: 'Archery', es: 'Tiro con arco', hi: 'तीरंदाजी', ar: 'رماية', de: 'Archery' }, emoji: '🏹', pronunciation: { en: 'archery', es: 'TEE-ro kon AR-ko', hi: 'teerandazi', ar: 'rimaya', de: 'archery' } },
    ],
  },
  {
    id: 'food',
    name: {
      en: 'Food',
      es: 'Comida',
      hi: 'खाना',
      ar: 'طعام',
      de: 'Food',
    },
    emoji: '🍎',
    difficulty: 'hard',
    words: [
      { id: 'apple', text: { en: 'Apple', es: 'Manzana', hi: 'सेब', ar: 'تفاحة', de: 'Apple' }, emoji: '🍎', pronunciation: { en: 'apple', es: 'man-SA-na', hi: 'seb', ar: 'tuffaha', de: 'apple' } },
      { id: 'bread', text: { en: 'Bread', es: 'Pan', hi: 'रोटी', ar: 'خبز', de: 'Bread' }, emoji: '🍞', pronunciation: { en: 'bread', es: 'PAN', hi: 'roti', ar: 'khubz', de: 'bread' } },
      { id: 'milk', text: { en: 'Milk', es: 'Leche', hi: 'दूध', ar: 'حليب', de: 'Milk' }, emoji: '🥛', pronunciation: { en: 'milk', es: 'LEH-cheh', hi: 'doodh', ar: 'haleeb', de: 'milk' } },
      { id: 'egg', text: { en: 'Egg', es: 'Huevo', hi: 'अंडा', ar: 'بيضة', de: 'Egg' }, emoji: '🥚', pronunciation: { en: 'egg', es: 'WEH-vo', hi: 'anda', ar: 'bayd', de: 'egg' } },
      { id: 'rice', text: { en: 'Rice', es: 'Arroz', hi: 'चावल', ar: 'أرز', de: 'Rice' }, emoji: '🍚', pronunciation: { en: 'rice', es: 'a-RROS', hi: 'chawal', ar: 'aruzz', de: 'rice' } },
      { id: 'chicken', text: { en: 'Chicken', es: 'Pollo', hi: 'मुर्गी', ar: 'دجاج', de: 'Chicken' }, emoji: '🍗', pronunciation: { en: 'chicken', es: 'PO-yo', hi: 'murgi', ar: 'dajaj', de: 'chicken' } },
      { id: 'soup', text: { en: 'Soup', es: 'Sopa', hi: 'सूप', ar: 'شوربة', de: 'Soup' }, emoji: '🍲', pronunciation: { en: 'soup', es: 'SO-pa', hi: 'soup', ar: 'shurba', de: 'soup' } },
      { id: 'salad', text: { en: 'Salad', es: 'Ensalada', hi: 'सलाद', ar: 'سلطة', de: 'Salad' }, emoji: '🥗', pronunciation: { en: 'salad', es: 'en-sa-LA-da', hi: 'salad', ar: 'salata', de: 'salad' } },
      { id: 'pizza', text: { en: 'Pizza', es: 'Pizza', hi: 'पिज़्ज़ा', ar: 'بيتزا', de: 'Pizza' }, emoji: '🍕', pronunciation: { en: 'pizza', es: 'PEE-tsa', hi: 'pizza', ar: 'bitza', de: 'pizza' } },
    ],
  },
  // ==================== EXPERT (9x9) ====================
  {
    id: 'body-parts',
    name: {
      en: 'Body Parts',
      es: 'Partes del cuerpo',
      hi: 'शरीर के अंग',
      ar: 'أجزاء الجسم',
      de: 'Body Parts',
    },
    emoji: '🫀',
    difficulty: 'expert',
    words: [
      { id: 'head', text: { en: 'Head', es: 'Cabeza', hi: 'सिर', ar: 'رأس', de: 'Head' }, emoji: '🧠', pronunciation: { en: 'head', es: 'ka-BEH-sa', hi: 'sir', ar: 'ras', de: 'head' } },
      { id: 'hand', text: { en: 'Hand', es: 'Mano', hi: 'हाथ', ar: 'يد', de: 'Hand' }, emoji: '✋', pronunciation: { en: 'hand', es: 'MA-no', hi: 'haath', ar: 'yad', de: 'hand' } },
      { id: 'foot', text: { en: 'Foot', es: 'Pie', hi: 'पैर', ar: 'قدم', de: 'Foot' }, emoji: '🦶', pronunciation: { en: 'foot', es: 'PYEH', hi: 'pair', ar: 'qadam', de: 'foot' } },
      { id: 'eye', text: { en: 'Eye', es: 'Ojo', hi: 'आँख', ar: 'عين', de: 'Eye' }, emoji: '👁️', pronunciation: { en: 'eye', es: 'O-ho', hi: 'aankh', ar: 'ayn', de: 'eye' } },
      { id: 'ear', text: { en: 'Ear', es: 'Oreja', hi: 'कान', ar: 'أذن', de: 'Ear' }, emoji: '👂', pronunciation: { en: 'ear', es: 'o-REH-ha', hi: 'kaan', ar: 'udhn', de: 'ear' } },
      { id: 'nose', text: { en: 'Nose', es: 'Nariz', hi: 'नाक', ar: 'أنف', de: 'Nose' }, emoji: '👃', pronunciation: { en: 'nose', es: 'na-REES', hi: 'naak', ar: 'anf', de: 'nose' } },
      { id: 'mouth', text: { en: 'Mouth', es: 'Boca', hi: 'मुँह', ar: 'فم', de: 'Mouth' }, emoji: '👄', pronunciation: { en: 'mouth', es: 'BO-ka', hi: 'munh', ar: 'fam', de: 'mouth' } },
      { id: 'arm', text: { en: 'Arm', es: 'Brazo', hi: 'बाँह', ar: 'ذراع', de: 'Arm' }, emoji: '💪', pronunciation: { en: 'arm', es: 'BRA-so', hi: 'banh', ar: 'dhira', de: 'arm' } },
      { id: 'leg', text: { en: 'Leg', es: 'Pierna', hi: 'टाँग', ar: 'ساق', de: 'Leg' }, emoji: '🦵', pronunciation: { en: 'leg', es: 'PYEHR-na', hi: 'taang', ar: 'saq', de: 'leg' } },
    ],
  },
  {
    id: 'school',
    name: {
      en: 'School',
      es: 'Escuela',
      hi: 'स्कूल',
      ar: 'مدرسة',
      de: 'School',
    },
    emoji: '🏫',
    difficulty: 'expert',
    words: [
      { id: 'pencil', text: { en: 'Pencil', es: 'Lápiz', hi: 'पेंसिल', ar: 'قلم رصاص', de: 'Pencil' }, emoji: '✏️', pronunciation: { en: 'pencil', es: 'LA-pees', hi: 'pencil', ar: 'qalam rasas', de: 'pencil' } },
      { id: 'book', text: { en: 'Book', es: 'Libro', hi: 'किताब', ar: 'كتاب', de: 'Book' }, emoji: '📚', pronunciation: { en: 'book', es: 'LEE-bro', hi: 'kitab', ar: 'kitab', de: 'book' } },
      { id: 'teacher', text: { en: 'Teacher', es: 'Maestro', hi: 'शिक्षक', ar: 'معلم', de: 'Teacher' }, emoji: '👩‍🏫', pronunciation: { en: 'teacher', es: 'ma-EHS-tro', hi: 'shikshak', ar: 'mualim', de: 'teacher' } },
      { id: 'classroom', text: { en: 'Classroom', es: 'Aula', hi: 'कक्षा', ar: 'فصل', de: 'Classroom' }, emoji: '🏫', pronunciation: { en: 'classroom', es: 'OW-la', hi: 'kaksha', ar: 'fasil', de: 'classroom' } },
      { id: 'homework', text: { en: 'Homework', es: 'Tarea', hi: 'गृहकार्य', ar: 'واجب', de: 'Homework' }, emoji: '📝', pronunciation: { en: 'homework', es: 'ta-REH-a', hi: 'grihkarya', ar: 'wajib', de: 'homework' } },
      { id: 'backpack', text: { en: 'Backpack', es: 'Mochila', hi: 'बस्ता', ar: 'حقيبة ظهر', de: 'Backpack' }, emoji: '🎒', pronunciation: { en: 'backpack', es: 'mo-CHEE-la', hi: 'basta', ar: 'haqeeba dhahr', de: 'backpack' } },
      { id: 'ruler', text: { en: 'Ruler', es: 'Regla', hi: 'पैमाना', ar: 'مسطرة', de: 'Ruler' }, emoji: '📏', pronunciation: { en: 'ruler', es: 'REH-gla', hi: 'paimana', ar: 'mastara', de: 'ruler' } },
      { id: 'scissors', text: { en: 'Scissors', es: 'Tijeras', hi: 'कैंची', ar: 'مقص', de: 'Scissors' }, emoji: '✂️', pronunciation: { en: 'scissors', es: 'ti-HEH-ras', hi: 'kainchi', ar: 'miqass', de: 'scissors' } },
      { id: 'globe', text: { en: 'Globe', es: 'Globo terráqueo', hi: 'ग्लोब', ar: 'كرة أرضية', de: 'Globe' }, emoji: '🌍', pronunciation: { en: 'globe', es: 'GLO-bo teh-RRA-keo', hi: 'globe', ar: 'kura ardiya', de: 'globe' } },
    ],
  },
];

export const sudokuThemes: SudokuTheme[] = AUTHORED_SUDOKU_THEMES.map((theme) => ({
  ...theme,
  name: toSupportedLanguageText(theme.name),
  words: theme.words.map((word) => ({
    ...word,
    text: toSupportedLanguageText(word.text),
    pronunciation: word.pronunciation ? toSupportedLanguageText(word.pronunciation) : undefined,
  })),
}));

// Helper to get themes by difficulty (with grid-size fallback so it never returns empty)
export const getThemesByDifficulty = (difficulty: DifficultyLevel): SudokuTheme[] => {
  const exact = sudokuThemes.filter(theme => theme.difficulty === difficulty);
  if (exact.length > 0) return exact;
  // Fallback: return themes whose word count >= grid size for this difficulty
  const gridSize = sudokuGridSizes[difficulty];
  return sudokuThemes.filter(theme => theme.words.length >= gridSize);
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
