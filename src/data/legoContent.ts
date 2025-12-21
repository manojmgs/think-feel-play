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
// LEGO GAMES
// ============================================
export interface LegoBlock {
  id: string;
  type: 'foundation' | 'wall' | 'column' | 'arch' | 'balcony' | 'roof' | 'tower' | 'character' | 'decoration';
  emoji: string;
  width: number;  // Grid units
  height: number; // Grid units
  color: string;
  level: number;  // Which level this block appears in
}

export interface LegoLevel {
  level: number;
  name: string;
  description: string;
  emoji: string;
  blocks: LegoBlock[];
  targetPositions: { blockId: string; x: number; y: number }[];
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
    gridWidth: 6,
    gridHeight: 8,
    available: true,
    levels: [
      // Level 1: Foundation
      {
        level: 1,
        name: 'Base',
        description: 'Place the foundation blocks',
        emoji: '🧱',
        blocks: [
          { id: 'base-1', type: 'foundation', emoji: '🟦', width: 2, height: 1, color: 'bg-blue-400', level: 1 },
          { id: 'base-2', type: 'foundation', emoji: '🟦', width: 2, height: 1, color: 'bg-blue-400', level: 1 },
          { id: 'base-3', type: 'foundation', emoji: '🟦', width: 2, height: 1, color: 'bg-blue-400', level: 1 },
        ],
        targetPositions: [
          { blockId: 'base-1', x: 0, y: 7 },
          { blockId: 'base-2', x: 2, y: 7 },
          { blockId: 'base-3', x: 4, y: 7 },
        ],
      },
      // Level 2: Walls and Columns
      {
        level: 2,
        name: 'Walls',
        description: 'Add walls and columns',
        emoji: '🏛️',
        blocks: [
          { id: 'wall-1', type: 'wall', emoji: '🟪', width: 1, height: 2, color: 'bg-purple-300', level: 2 },
          { id: 'wall-2', type: 'wall', emoji: '🟪', width: 1, height: 2, color: 'bg-purple-300', level: 2 },
          { id: 'column-1', type: 'column', emoji: '🏛️', width: 1, height: 3, color: 'bg-pink-200', level: 2 },
          { id: 'column-2', type: 'column', emoji: '🏛️', width: 1, height: 3, color: 'bg-pink-200', level: 2 },
        ],
        targetPositions: [
          { blockId: 'wall-1', x: 0, y: 5 },
          { blockId: 'wall-2', x: 5, y: 5 },
          { blockId: 'column-1', x: 1, y: 4 },
          { blockId: 'column-2', x: 4, y: 4 },
        ],
      },
      // Level 3: Arches and Balconies
      {
        level: 3,
        name: 'Arches',
        description: 'Add beautiful arches and balconies',
        emoji: '🌉',
        blocks: [
          { id: 'arch-1', type: 'arch', emoji: '🌈', width: 2, height: 1, color: 'bg-pink-400', level: 3 },
          { id: 'balcony-1', type: 'balcony', emoji: '🪟', width: 2, height: 1, color: 'bg-cyan-300', level: 3 },
          { id: 'balcony-2', type: 'balcony', emoji: '🪟', width: 2, height: 1, color: 'bg-cyan-300', level: 3 },
        ],
        targetPositions: [
          { blockId: 'arch-1', x: 2, y: 3 },
          { blockId: 'balcony-1', x: 0, y: 3 },
          { blockId: 'balcony-2', x: 4, y: 3 },
        ],
      },
      // Level 4: Roofs and Towers
      {
        level: 4,
        name: 'Roofs',
        description: 'Top it off with roofs and towers',
        emoji: '🗼',
        blocks: [
          { id: 'roof-1', type: 'roof', emoji: '🔺', width: 4, height: 1, color: 'bg-purple-500', level: 4 },
          { id: 'tower-1', type: 'tower', emoji: '🗼', width: 1, height: 2, color: 'bg-pink-500', level: 4 },
          { id: 'tower-2', type: 'tower', emoji: '🗼', width: 1, height: 2, color: 'bg-pink-500', level: 4 },
        ],
        targetPositions: [
          { blockId: 'roof-1', x: 1, y: 2 },
          { blockId: 'tower-1', x: 0, y: 1 },
          { blockId: 'tower-2', x: 5, y: 1 },
        ],
      },
      // Level 5: Characters and Decorations
      {
        level: 5,
        name: 'Decorate',
        description: 'Add Ariel and magical decorations',
        emoji: '✨',
        blocks: [
          { id: 'ariel', type: 'character', emoji: '🧜‍♀️', width: 1, height: 1, color: 'bg-teal-400', level: 5 },
          { id: 'flounder', type: 'character', emoji: '🐠', width: 1, height: 1, color: 'bg-yellow-400', level: 5 },
          { id: 'star-1', type: 'decoration', emoji: '⭐', width: 1, height: 1, color: 'bg-yellow-300', level: 5 },
          { id: 'star-2', type: 'decoration', emoji: '⭐', width: 1, height: 1, color: 'bg-yellow-300', level: 5 },
          { id: 'shell', type: 'decoration', emoji: '🐚', width: 1, height: 1, color: 'bg-pink-300', level: 5 },
        ],
        targetPositions: [
          { blockId: 'ariel', x: 2, y: 6 },
          { blockId: 'flounder', x: 3, y: 6 },
          { blockId: 'star-1', x: 0, y: 0 },
          { blockId: 'star-2', x: 5, y: 0 },
          { blockId: 'shell', x: 3, y: 2 },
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
