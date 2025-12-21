// ============================================
// LEGO CONTENT TEMPLATE SYSTEM
// ============================================
// Isolated module for LEGO games.
// Add new categories and games by following these templates!

// ============================================
// LEGO CATEGORIES
// ============================================
export interface LegoCategory {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  available: boolean;
}

export const legoCategories: LegoCategory[] = [
  {
    id: 'disney',
    name: 'Disney',
    emoji: '🏰',
    description: 'Build magical Disney castles and palaces!',
    color: 'bg-gradient-to-br from-pink-400 to-purple-500',
    available: true,
  },
  // Future categories can be added here:
  // { id: 'pixar', name: 'Pixar', emoji: '🎬', ... },
  // { id: 'animals', name: 'Animals', emoji: '🦁', ... },
  // { id: 'space', name: 'Space', emoji: '🚀', ... },
];

// ============================================
// LEGO BLOCKS
// ============================================
export type BlockType = 'foundation' | 'wall' | 'column' | 'arch' | 'balcony' | 'roof' | 'tower' | 'character' | 'decoration';

export interface LegoBlock {
  id: string;
  type: BlockType;
  emoji: string;
  width: number;  // Grid units
  height: number; // Grid units
  color: string;
  level: number;  // Which level this block appears in
  // Placement rules
  validPositions: { x: number; y: number }[]; // Where this block can be placed
  requiredBlocks?: string[]; // Block IDs that must be placed before this one
  order?: number; // Optional order within level (lower = place first)
}

export interface LegoLevel {
  level: number;
  name: string;
  nameEs: string; // Spanish name
  description: string;
  descriptionEs: string; // Spanish description
  emoji: string;
  hint: string; // Visual hint for the child
  blocks: LegoBlock[];
  autoSnapEnabled: boolean; // Whether blocks snap automatically on level
  showHighlights: boolean; // Whether to show target positions
}

export interface LegoGame {
  id: string;
  categoryId: string;
  title: string;
  subtitle: string;
  emoji: string;
  description: string;
  thumbnail: string;
  gridWidth: number;
  gridHeight: number;
  levels: LegoLevel[];
  available: boolean;
}

// ============================================
// DISNEY GAMES
// ============================================
export const legoGames: LegoGame[] = [
  {
    id: 'ariel-palace',
    categoryId: 'disney',
    title: 'Mini Palacio Mágico de Ariel',
    subtitle: "Ariel's Magical Palace",
    emoji: '🧜‍♀️',
    description: 'Build a beautiful underwater palace for Ariel!',
    thumbnail: '🏰',
    gridWidth: 8,
    gridHeight: 10,
    available: true,
    levels: [
      // ═══════════════════════════════════════
      // Level 1: Base / Foundation
      // ═══════════════════════════════════════
      {
        level: 1,
        name: 'Foundation',
        nameEs: 'Base del Palacio',
        description: 'Place the foundation blocks',
        descriptionEs: 'Coloca los bloques de base',
        emoji: '🧱',
        hint: '👇 Drag blocks to the bottom!',
        autoSnapEnabled: true,
        showHighlights: true,
        blocks: [
          { 
            id: 'base-left', 
            type: 'foundation', 
            emoji: '🟦', 
            width: 2, 
            height: 1, 
            color: 'bg-blue-400', 
            level: 1,
            validPositions: [{ x: 1, y: 9 }],
            order: 1
          },
          { 
            id: 'base-center', 
            type: 'foundation', 
            emoji: '🟦', 
            width: 2, 
            height: 1, 
            color: 'bg-blue-500', 
            level: 1,
            validPositions: [{ x: 3, y: 9 }],
            order: 2
          },
          { 
            id: 'base-right', 
            type: 'foundation', 
            emoji: '🟦', 
            width: 2, 
            height: 1, 
            color: 'bg-blue-400', 
            level: 1,
            validPositions: [{ x: 5, y: 9 }],
            order: 3
          },
        ],
      },
      // ═══════════════════════════════════════
      // Level 2: Walls and Columns
      // ═══════════════════════════════════════
      {
        level: 2,
        name: 'Columns & Walls',
        nameEs: 'Columnas y Paredes',
        description: 'Build the structure',
        descriptionEs: 'Construye la estructura',
        emoji: '🏛️',
        hint: '⬆️ Build upward!',
        autoSnapEnabled: true,
        showHighlights: true,
        blocks: [
          { 
            id: 'column-left', 
            type: 'column', 
            emoji: '🏛️', 
            width: 1, 
            height: 3, 
            color: 'bg-pink-200', 
            level: 2,
            validPositions: [{ x: 1, y: 6 }],
            requiredBlocks: ['base-left'],
            order: 1
          },
          { 
            id: 'column-right', 
            type: 'column', 
            emoji: '🏛️', 
            width: 1, 
            height: 3, 
            color: 'bg-pink-200', 
            level: 2,
            validPositions: [{ x: 6, y: 6 }],
            requiredBlocks: ['base-right'],
            order: 2
          },
          { 
            id: 'wall-left', 
            type: 'wall', 
            emoji: '🟪', 
            width: 1, 
            height: 2, 
            color: 'bg-purple-300', 
            level: 2,
            validPositions: [{ x: 2, y: 7 }],
            requiredBlocks: ['column-left'],
            order: 3
          },
          { 
            id: 'wall-right', 
            type: 'wall', 
            emoji: '🟪', 
            width: 1, 
            height: 2, 
            color: 'bg-purple-300', 
            level: 2,
            validPositions: [{ x: 5, y: 7 }],
            requiredBlocks: ['column-right'],
            order: 4
          },
          { 
            id: 'wall-center', 
            type: 'wall', 
            emoji: '🟪', 
            width: 2, 
            height: 2, 
            color: 'bg-purple-400', 
            level: 2,
            validPositions: [{ x: 3, y: 7 }],
            order: 5
          },
        ],
      },
      // ═══════════════════════════════════════
      // Level 3: Arches and Balconies
      // ═══════════════════════════════════════
      {
        level: 3,
        name: 'Arches',
        nameEs: 'Arcos y Balcones',
        description: 'Add arches between columns',
        descriptionEs: 'Añade arcos entre columnas',
        emoji: '🌉',
        hint: '🌈 Connect the columns!',
        autoSnapEnabled: false,
        showHighlights: true,
        blocks: [
          { 
            id: 'arch-main', 
            type: 'arch', 
            emoji: '🌈', 
            width: 4, 
            height: 1, 
            color: 'bg-pink-400', 
            level: 3,
            validPositions: [{ x: 2, y: 5 }],
            requiredBlocks: ['column-left', 'column-right'],
            order: 1
          },
          { 
            id: 'balcony-left', 
            type: 'balcony', 
            emoji: '🪟', 
            width: 1, 
            height: 1, 
            color: 'bg-cyan-300', 
            level: 3,
            validPositions: [{ x: 1, y: 5 }],
            requiredBlocks: ['arch-main'],
            order: 2
          },
          { 
            id: 'balcony-right', 
            type: 'balcony', 
            emoji: '🪟', 
            width: 1, 
            height: 1, 
            color: 'bg-cyan-300', 
            level: 3,
            validPositions: [{ x: 6, y: 5 }],
            requiredBlocks: ['arch-main'],
            order: 3
          },
        ],
      },
      // ═══════════════════════════════════════
      // Level 4: Roofs and Towers
      // ═══════════════════════════════════════
      {
        level: 4,
        name: 'Roofs',
        nameEs: 'Techos y Torres',
        description: 'Top it off!',
        descriptionEs: '¡Termina la parte superior!',
        emoji: '🗼',
        hint: '🔺 Add the roof!',
        autoSnapEnabled: false,
        showHighlights: true,
        blocks: [
          { 
            id: 'tower-left', 
            type: 'tower', 
            emoji: '🗼', 
            width: 1, 
            height: 2, 
            color: 'bg-pink-500', 
            level: 4,
            validPositions: [{ x: 1, y: 3 }],
            requiredBlocks: ['balcony-left'],
            order: 1
          },
          { 
            id: 'tower-right', 
            type: 'tower', 
            emoji: '🗼', 
            width: 1, 
            height: 2, 
            color: 'bg-pink-500', 
            level: 4,
            validPositions: [{ x: 6, y: 3 }],
            requiredBlocks: ['balcony-right'],
            order: 2
          },
          { 
            id: 'roof-main', 
            type: 'roof', 
            emoji: '🔺', 
            width: 4, 
            height: 1, 
            color: 'bg-purple-500', 
            level: 4,
            validPositions: [{ x: 2, y: 4 }],
            requiredBlocks: ['arch-main'],
            order: 3
          },
          { 
            id: 'roof-peak', 
            type: 'roof', 
            emoji: '⛩️', 
            width: 2, 
            height: 1, 
            color: 'bg-purple-600', 
            level: 4,
            validPositions: [{ x: 3, y: 3 }],
            requiredBlocks: ['roof-main'],
            order: 4
          },
        ],
      },
      // ═══════════════════════════════════════
      // Level 5: Characters and Decorations
      // ═══════════════════════════════════════
      {
        level: 5,
        name: 'Decorate',
        nameEs: 'Ariel y Decoración',
        description: 'Add Ariel and decorations!',
        descriptionEs: '¡Añade a Ariel y decoraciones!',
        emoji: '✨',
        hint: '🧜‍♀️ Add the magic!',
        autoSnapEnabled: false,
        showHighlights: false, // Creative freedom!
        blocks: [
          { 
            id: 'ariel', 
            type: 'character', 
            emoji: '🧜‍♀️', 
            width: 1, 
            height: 1, 
            color: 'bg-teal-400', 
            level: 5,
            validPositions: [
              { x: 3, y: 8 }, { x: 4, y: 8 }, 
              { x: 3, y: 6 }, { x: 4, y: 6 }
            ],
            order: 1
          },
          { 
            id: 'flounder', 
            type: 'character', 
            emoji: '🐠', 
            width: 1, 
            height: 1, 
            color: 'bg-yellow-400', 
            level: 5,
            validPositions: [
              { x: 2, y: 8 }, { x: 5, y: 8 },
              { x: 2, y: 6 }, { x: 5, y: 6 }
            ],
            order: 2
          },
          { 
            id: 'star-left', 
            type: 'decoration', 
            emoji: '⭐', 
            width: 1, 
            height: 1, 
            color: 'bg-yellow-300', 
            level: 5,
            validPositions: [
              { x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }
            ],
            order: 3
          },
          { 
            id: 'star-right', 
            type: 'decoration', 
            emoji: '⭐', 
            width: 1, 
            height: 1, 
            color: 'bg-yellow-300', 
            level: 5,
            validPositions: [
              { x: 7, y: 0 }, { x: 7, y: 1 }, { x: 7, y: 2 }
            ],
            order: 4
          },
          { 
            id: 'shell', 
            type: 'decoration', 
            emoji: '🐚', 
            width: 1, 
            height: 1, 
            color: 'bg-pink-300', 
            level: 5,
            validPositions: [
              { x: 3, y: 2 }, { x: 4, y: 2 }
            ],
            order: 5
          },
          { 
            id: 'coral', 
            type: 'decoration', 
            emoji: '🪸', 
            width: 1, 
            height: 1, 
            color: 'bg-orange-300', 
            level: 5,
            validPositions: [
              { x: 0, y: 9 }, { x: 7, y: 9 }
            ],
            order: 6
          },
        ],
      },
    ],
  },
  // Future games can be added here for Disney category
];

// ============================================
// HELPER FUNCTIONS
// ============================================
export const getCategoryById = (id: string): LegoCategory | undefined => {
  return legoCategories.find(cat => cat.id === id);
};

export const getGamesByCategory = (categoryId: string): LegoGame[] => {
  return legoGames.filter(game => game.categoryId === categoryId);
};

export const getGameById = (id: string): LegoGame | undefined => {
  return legoGames.find(game => game.id === id);
};

export const getAllBlocksForGame = (gameId: string): LegoBlock[] => {
  const game = getGameById(gameId);
  if (!game) return [];
  return game.levels.flatMap(level => level.blocks);
};

export const getLevelBlocks = (gameId: string, level: number): LegoBlock[] => {
  const game = getGameById(gameId);
  if (!game) return [];
  const gameLevel = game.levels.find(l => l.level === level);
  return gameLevel?.blocks || [];
};

// Check if a block can be placed at position
export const canPlaceBlock = (
  block: LegoBlock, 
  x: number, 
  y: number, 
  placedBlocks: { id: string; x: number; y: number }[]
): { valid: boolean; reason?: string } => {
  // Check if position is in validPositions
  const isValidPosition = block.validPositions.some(
    pos => pos.x === x && pos.y === y
  );
  
  if (!isValidPosition) {
    return { valid: false, reason: 'wrong_position' };
  }
  
  // Check if required blocks are placed
  if (block.requiredBlocks && block.requiredBlocks.length > 0) {
    const allRequiredPlaced = block.requiredBlocks.every(
      reqId => placedBlocks.some(p => p.id === reqId)
    );
    if (!allRequiredPlaced) {
      return { valid: false, reason: 'missing_required' };
    }
  }
  
  return { valid: true };
};

// Get the next block that should be placed (by order)
export const getNextOrderedBlock = (
  levelBlocks: LegoBlock[],
  placedBlockIds: string[]
): LegoBlock | null => {
  const unplacedBlocks = levelBlocks
    .filter(b => !placedBlockIds.includes(b.id))
    .sort((a, b) => (a.order || 999) - (b.order || 999));
  
  return unplacedBlocks[0] || null;
};

// ============================================
// PERSISTENCE
// ============================================
const STORAGE_KEY = 'lego-game-progress';

export interface GameProgress {
  gameId: string;
  currentLevel: number;
  completedLevels: number[];
  placedBlocks: { id: string; x: number; y: number }[];
  freeBuildUnlocked: boolean;
  lastPlayed: string;
}

export const saveGameProgress = (progress: GameProgress): void => {
  try {
    const allProgress = loadAllProgress();
    allProgress[progress.gameId] = progress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProgress));
  } catch (e) {
    console.warn('Failed to save game progress:', e);
  }
};

export const loadGameProgress = (gameId: string): GameProgress | null => {
  try {
    const allProgress = loadAllProgress();
    return allProgress[gameId] || null;
  } catch (e) {
    console.warn('Failed to load game progress:', e);
    return null;
  }
};

const loadAllProgress = (): Record<string, GameProgress> => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const clearGameProgress = (gameId: string): void => {
  try {
    const allProgress = loadAllProgress();
    delete allProgress[gameId];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProgress));
  } catch (e) {
    console.warn('Failed to clear game progress:', e);
  }
};
