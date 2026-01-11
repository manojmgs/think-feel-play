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
export type BlockType = 'foundation' | 'wall' | 'column' | 'arch' | 'balcony' | 'roof' | 'tower' | 'character' | 'decoration' | 'shell-base' | 'grotto' | 'coral-column' | 'shell-wall' | 'golden-arch' | 'door' | 'dome-roof' | 'tower-spire' | 'boat' | 'key';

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
  nameEs?: string; // Spanish name for the block
  nameDe?: string; // German name
  nameAr?: string; // Arabic name
  description?: string; // Description for tooltips
  descriptionEs?: string;
  descriptionDe?: string;
  descriptionAr?: string;
}

export interface LegoLevel {
  level: number;
  name: string;
  nameEs: string; // Spanish name
  nameDe?: string;
  nameAr?: string;
  description: string;
  descriptionEs: string; // Spanish description
  descriptionDe?: string;
  descriptionAr?: string;
  emoji: string;
  hint: string; // Visual hint for the child
  hintEs?: string; // Spanish hint
  hintDe?: string;
  hintAr?: string;
  blocks: LegoBlock[];
  autoSnapEnabled: boolean; // Whether blocks snap automatically on level
  showHighlights: boolean; // Whether to show target positions
  specialEffect?: 'bubbles' | 'flounder-swim' | 'doors-open' | 'key-appear' | 'palace-unlock'; // Special completion effect
  completionMessage?: string; // Message shown on level complete
  completionMessageEs?: string; // Spanish completion message
  completionMessageDe?: string;
  completionMessageAr?: string;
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
  theme?: 'underwater' | 'castle' | 'space' | 'nature'; // Visual theme
  backgroundGradient?: string; // Custom background gradient
  characters?: { name: string; emoji: string }[]; // Characters in the game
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
    gridHeight: 8,
    available: true,
    theme: 'underwater',
    backgroundGradient: 'from-cyan-400 to-blue-600',
    characters: [{ name: 'Ariel', emoji: '🧜‍♀️' }, { name: 'Flounder', emoji: '🐠' }],
    levels: [
      {
        level: 1,
        name: 'Base y Gruta',
        nameEs: 'Base y Gruta',
        nameDe: 'Basis & Grotte',
        nameAr: 'القاعدة والكهف',
        description: 'Build the shell foundation and grotto',
        descriptionEs: 'Construye la base de conchas y la gruta',
        descriptionDe: 'Baue die Muschel-Basis und die Grotte',
        descriptionAr: 'بناء قاعدة الأصداف والكهف',
        emoji: '🐚',
        hint: 'Tap a block, then tap the grid to place it!',
        hintEs: '¡Toca un bloque y luego toca el tablero para colocarlo!',
        hintDe: 'Tippe auf einen Block und dann auf das Feld, um ihn zu platzieren!',
        hintAr: 'اضغط على قطعة ثم اضغط على الشبكة لوضعها!',
        autoSnapEnabled: true,
        showHighlights: true,
        specialEffect: 'bubbles',
        completionMessage: '🫧 Bubbles rise! The base is ready!',
        completionMessageEs: '🫧 ¡Las burbujas suben! ¡La base está lista!',
        completionMessageDe: '🫧 Blasen steigen auf! Die Basis ist bereit!',
        completionMessageAr: '🫧 ترتفع الفقاعات! القاعدة جاهزة!',
        blocks: [
          {
            id: 'base-1',
            type: 'shell-base',
            emoji: '🐚',
            width: 4,
            height: 1,
            color: 'bg-pink-200',
            level: 1,
            validPositions: [{ x: 2, y: 7 }],
            order: 0,
            nameEs: 'Base del Palacio',
          },
           {
             id: 'shell-base-left',
             type: 'shell-base',
             emoji: '🐚',
             width: 2,
             height: 1,
             color: 'bg-gradient-to-br from-cyan-300 to-teal-400',
             level: 1,
             validPositions: [{ x: 1, y: 9 }],
             order: 1,
             nameEs: 'Concha Izquierda',
             nameDe: 'Linke Muschel',
             nameAr: 'الصدفة اليسرى'
           },
           {
             id: 'grotto',
             type: 'grotto',
             emoji: '🪨',
             width: 2,
             height: 2,
             color: 'bg-gradient-to-br from-slate-400 to-gray-500',
             level: 1,
             validPositions: [{ x: 3, y: 8 }],
             order: 2,
             nameEs: 'Gruta Mágica',
             nameDe: 'Magische Grotte',
             nameAr: 'الكهف السحري',
             description: 'A secret cave with treasures!'
             ,descriptionDe: 'Eine geheime Höhle mit Schätzen!'
             ,descriptionAr: 'كهف سري به كنوز!'
           },
           {
             id: 'shell-base-right',
             type: 'shell-base',
             emoji: '🦪',
             width: 2,
             height: 1,
             color: 'bg-gradient-to-br from-teal-300 to-cyan-400',
             level: 1,
             validPositions: [{ x: 5, y: 9 }],
             order: 3,
             nameEs: 'Concha Derecha',
             nameDe: 'Rechte Muschel',
             nameAr: 'الصدفة اليمنى'
           },
           {
             id: 'shell-base-center',
             type: 'shell-base',
             emoji: '💎',
             width: 2,
             height: 1,
             color: 'bg-gradient-to-br from-pink-200 to-purple-300',
             level: 1,
             validPositions: [{ x: 3, y: 9 }],
             order: 4,
             nameEs: 'Base de Cristal',
             nameDe: 'Kristallbasis',
             nameAr: 'قاعدة الكريستال'
           },
         ],
       },
      // ═══════════════════════════════════════
      // Level 2: Columnas de Coral y Paredes
      // ═══════════════════════════════════════
      {
        level: 2,
        name: 'Coral Columns',
        nameEs: 'Columnas de Coral',
        nameDe: 'Korallensäulen',
        nameAr: 'أعمدة المرجان',
        description: 'Build coral columns and shell walls',
        descriptionEs: 'Construye columnas de coral y paredes',
        descriptionDe: 'Baue Korallensäulen und Muschelwände',
        descriptionAr: 'ابنِ أعمدة مرجانية وجدران أصداف',
        emoji: '🪸',
        hint: '🪸 Coral grows on the base!',
        hintEs: '🪸 ¡El coral crece sobre la base!',
        hintDe: '🪸 Korallen wachsen auf der Basis!',
        hintAr: '🪸 المرجان ينمو على القاعدة!',
        autoSnapEnabled: true,
        showHighlights: true,
        specialEffect: 'flounder-swim',
        completionMessage: '🐠 Flounder loves it!',
        completionMessageEs: '🐠 ¡A Flounder le encanta!',
        completionMessageDe: '🐠 Flounder liebt es!',
        completionMessageAr: '🐠 فلاوندر يحب ذلك!',
        blocks: [
          { 
            id: 'coral-column-left', 
            type: 'coral-column', 
            emoji: '🪸', 
            width: 1, 
            height: 2, 
            color: 'bg-gradient-to-t from-pink-400 to-pink-300', 
            level: 2,
            validPositions: [{ x: 1, y: 7 }],
            requiredBlocks: ['shell-base-left'],
            order: 1,
            nameEs: 'Coral Rosa'
            ,nameDe: 'Rosa Koralle', nameAr: 'مرجان وردي'
          },
          { 
            id: 'coral-column-right', 
            type: 'coral-column', 
            emoji: '🪸', 
            width: 1, 
            height: 2, 
            color: 'bg-gradient-to-t from-purple-400 to-purple-300', 
            level: 2,
            validPositions: [{ x: 6, y: 7 }],
            requiredBlocks: ['shell-base-right'],
            order: 2,
            nameEs: 'Coral Púrpura'
            ,nameDe: 'Lila Koralle', nameAr: 'مرجان بنفسجي'
          },
          { 
            id: 'shell-wall-left', 
            type: 'shell-wall', 
            emoji: '🌊', 
            width: 2, 
            height: 2, 
            color: 'bg-gradient-to-br from-cyan-400/90 to-blue-400/90', 
            level: 2,
            validPositions: [{ x: 2, y: 7 }],
            requiredBlocks: ['coral-column-left'],
            order: 3,
            nameEs: 'Pared de Agua'
            ,nameDe: 'Wasserwand', nameAr: 'جدار الماء'
          },
          { 
            id: 'shell-wall-right', 
            type: 'shell-wall', 
            emoji: '💎', 
            width: 2, 
            height: 2, 
            color: 'bg-gradient-to-br from-blue-300/80 to-cyan-300/80', 
            level: 2,
            validPositions: [{ x: 4, y: 7 }],
            requiredBlocks: ['coral-column-right'],
            order: 4,
            nameEs: 'Pared de Cristal'
            ,nameDe: 'Kristallwand', nameAr: 'جدار بلوري'
          },
        ],
      },
      // ═══════════════════════════════════════
      // Level 3: Arcos, Puertas y Balcón
      // ═══════════════════════════════════════
      {
        level: 3,
        name: 'Golden Arches',
        nameEs: 'Arcos Dorados',
        nameDe: 'Goldene Bögen',
        nameAr: 'الأقواس الذهبية',
        description: 'Add golden arches and doors',
        descriptionEs: 'Añade arcos dorados y puertas',
        descriptionDe: 'Füge goldene Bögen und Türen hinzu',
        descriptionAr: 'أضف الأقواس الذهبية والأبواب',
        emoji: '🌟',
        hint: '✨ Golden arches connect everything!',
        hintEs: '✨ ¡Los arcos dorados conectan todo!',
        hintDe: '✨ Goldene Bögen verbinden alles!',
        hintAr: '✨ الأقواس الذهبية تربط كل شيء!',
        autoSnapEnabled: false,
        showHighlights: true,
        specialEffect: 'doors-open',
        completionMessage: '🚪 The doors can open now!',
        completionMessageEs: '🚪 ¡Las puertas ya pueden abrirse!',
        completionMessageDe: '🚪 Die Türen können jetzt geöffnet werden!',
        completionMessageAr: '🚪 أصبحت الأبواب قابلة للفتح الآن!',
        blocks: [
          { 
            id: 'golden-arch-left', 
            type: 'golden-arch', 
            emoji: '🌟', 
            width: 2, 
            height: 1, 
            color: 'bg-gradient-to-r from-yellow-400 to-amber-500', 
            level: 3,
            validPositions: [{ x: 1, y: 5 }],
            requiredBlocks: ['coral-column-left', 'shell-wall-left'],
            order: 1,
            nameEs: 'Arco Dorado Izquierdo'
            ,nameDe: 'Linker Goldbogen', nameAr: 'القوس الذهبي الأيسر'
          },
          { 
            id: 'golden-arch-right', 
            type: 'golden-arch', 
            emoji: '✨', 
            width: 2, 
            height: 1, 
            color: 'bg-gradient-to-r from-white to-pink-100', 
            level: 3,
            validPositions: [{ x: 5, y: 5 }],
            requiredBlocks: ['coral-column-right', 'shell-wall-right'],
            order: 2,
            nameEs: 'Arco de Perlas'
            ,nameDe: 'Perlenbogen', nameAr: 'قوس اللآلئ'
          },
          { 
            id: 'palace-door', 
            type: 'door', 
            emoji: '🚪', 
            width: 2, 
            height: 2, 
            color: 'bg-gradient-to-b from-teal-500 to-cyan-600', 
            level: 3,
            validPositions: [{ x: 3, y: 5 }],
            order: 3,
            nameEs: 'Puerta del Palacio'
            ,nameDe: 'Palasttür', nameAr: 'باب القصر'
          },
          { 
            id: 'shell-balcony', 
            type: 'balcony', 
            emoji: '🦪', 
            width: 1, 
            height: 1, 
            color: 'bg-gradient-to-br from-purple-300 to-pink-300', 
            level: 3,
            validPositions: [{ x: 7, y: 5 }],
            requiredBlocks: ['golden-arch-right'],
            order: 4,
            nameEs: 'Balcón de Conchas'
            ,nameDe: 'Muschel-Balkon', nameAr: 'شرفة الأصداف'
          },
        ],
      },
      // ═══════════════════════════════════════
      // Level 4: Techos, Torres y Barco
      // ═══════════════════════════════════════
      {
        level: 4,
        name: 'Roofs & Towers',
        nameEs: 'Techos y Torres',
        nameDe: 'Dächer & Türme',
        nameAr: 'أسطح وأبراج',
        description: 'Build roofs, towers and the boat',
        descriptionEs: 'Construye techos, torres y el barco',
        descriptionDe: 'Baue Dächer, Türme und das Boot',
        descriptionAr: 'ابنِ الأسطح والأبراج والقارب',
        emoji: '🗼',
        hint: '🗝️ A magical key will appear!',
        hintEs: '🗝️ ¡Aparecerá una llave mágica!',
        hintDe: '🗝️ Ein magischer Schlüssel erscheint!',
        hintAr: '🗝️ سيظهر مفتاح سحري!',
        autoSnapEnabled: false,
        showHighlights: false,
        specialEffect: 'key-appear',
        completionMessage: '🗝️ A magical key appears!',
        completionMessageEs: '🗝️ ¡Aparece una llave mágica!',
        completionMessageDe: '🗝️ Ein magischer Schlüssel erscheint!',
        completionMessageAr: '🗝️ يظهر مفتاح سحري!',
        blocks: [
          { 
            id: 'dome-roof', 
            type: 'dome-roof', 
            emoji: '🔮', 
            width: 2, 
            height: 1, 
            color: 'bg-gradient-to-t from-yellow-300 to-amber-400', 
            level: 4,
            validPositions: [{ x: 3, y: 4 }],
            order: 1,
            nameEs: 'Cúpula de Perlas'
            ,nameDe: 'Perlenkuppel', nameAr: 'قبة اللآلئ'
          },
          { 
            id: 'tower-left', 
            type: 'tower-spire', 
            emoji: '🗼', 
            width: 1, 
            height: 2, 
            color: 'bg-gradient-to-t from-amber-400 to-yellow-500', 
            level: 4,
            validPositions: [{ x: 1, y: 3 }],
            order: 2,
            nameEs: 'Torre Dorada'
            ,nameDe: 'Goldturm', nameAr: 'برج ذهبي'
          },
          { 
            id: 'tower-right', 
            type: 'tower-spire', 
            emoji: '💎', 
            width: 1, 
            height: 2, 
            color: 'bg-gradient-to-t from-cyan-300 to-blue-400', 
            level: 4,
            validPositions: [{ x: 6, y: 3 }],
            order: 3,
            nameEs: 'Torre de Cristal'
            ,nameDe: 'Kristallturm', nameAr: 'برج كريستال'
          },
          { 
            id: 'boat', 
            type: 'boat', 
            emoji: '⛵', 
            width: 2, 
            height: 1, 
            color: 'bg-gradient-to-r from-amber-600 to-amber-700', 
            level: 4,
            validPositions: [{ x: 0, y: 8 }],
            order: 4,
            nameEs: 'Barquito',
            nameDe: 'Boot', nameAr: 'قارب',
            description: 'Where Ariel found the dinglehopper!'
            ,descriptionDe: 'Wo Ariel den Dinglehopper fand!'
            ,descriptionAr: 'حيث وجدت أرييل الـ dinglehopper!'
          },
        ],
      },
      // ═══════════════════════════════════════
      // Level 5: Ariel, Amigos y Decoración
      // ═══════════════════════════════════════
      {
        level: 5,
        name: 'Ariel & Friends',
        nameEs: 'Ariel y Amigos',
        nameDe: 'Ariel & Freunde',
        nameAr: 'أرييل والأصدقاء',
        description: 'Add Ariel, friends and magical decorations!',
        descriptionEs: '¡Añade a Ariel, amigos y decoraciones mágicas!',
        descriptionDe: 'Füge Ariel, Freunde und magische Dekorationen hinzu!',
        descriptionAr: 'أضف أرييل والأصدقاء والديكورات السحرية!',
        emoji: '🧜‍♀️',
        hint: '🧜‍♀️ Place me anywhere you like!',
        hintEs: '🧜‍♀️ ¡Colócame donde quieras!',
        hintDe: '🧜‍♀️ Setze mich überall hin, wo du möchtest!',
        hintAr: '🧜‍♀️ ضعني أينما تشاء!',
        autoSnapEnabled: true,
        showHighlights: false,
        specialEffect: 'palace-unlock',
        completionMessage: '🎉 The palace is complete! Ariel is home!',
        completionMessageEs: '🎉 ¡El palacio está completo! ¡Ariel está en casa!',
        completionMessageDe: '🎉 Der Palast ist fertig! Ariel ist zuhause!',
        completionMessageAr: '🎉 القصر مكتمل! أرييل في المنزل!',
        blocks: [
          { 
            id: 'ariel', 
            type: 'character', 
            emoji: '🧜‍♀️', 
            width: 1, 
            height: 1, 
            color: 'bg-gradient-to-br from-teal-400 to-purple-400', 
            level: 5,
            validPositions: [
              { x: 3, y: 8 }, { x: 4, y: 8 }, { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 2, y: 8 }, { x: 5, y: 8 }
            ],
            order: 1,
            nameEs: 'Ariel'
            ,nameDe: 'Ariel', nameAr: 'أرييل'
          },
          { 
            id: 'flounder', 
            type: 'character', 
            emoji: '🐠', 
            width: 1, 
            height: 1, 
            color: 'bg-gradient-to-br from-yellow-300 to-blue-300', 
            level: 5,
            validPositions: [
              { x: 7, y: 6 }, { x: 0, y: 6 }, { x: 7, y: 8 }, { x: 0, y: 8 }
            ],
            order: 2,
            nameEs: 'Flounder'
            ,nameDe: 'Flounder', nameAr: 'فلاوندر'
          },
          { 
            id: 'sebastian', 
            type: 'character', 
            emoji: '🦀', 
            width: 1, 
            height: 1, 
            color: 'bg-gradient-to-br from-red-400 to-red-500', 
            level: 5,
            validPositions: [
              { x: 1, y: 8 }, { x: 2, y: 3 }, { x: 5, y: 3 }
            ],
            order: 3,
            nameEs: 'Sebastián'
            ,nameDe: 'Sebastian', nameAr: 'سيباستيان'
          },
          { 
            id: 'treasure-chest', 
            type: 'decoration', 
            emoji: '💰', 
            width: 1, 
            height: 1, 
            color: 'bg-gradient-to-br from-yellow-500 to-amber-600', 
            level: 5,
            validPositions: [{ x: 3, y: 9 }, { x: 4, y: 9 }],
            order: 4,
            nameEs: 'Cofre del Tesoro'
            ,nameDe: 'Schatzkiste', nameAr: 'صندوق الكنز'
          },
          { 
            id: 'magic-key', 
            type: 'key', 
            emoji: '🗝️', 
            width: 1, 
            height: 1, 
            color: 'bg-gradient-to-br from-yellow-400 to-amber-500', 
            level: 5,
            validPositions: [{ x: 4, y: 4 }, { x: 3, y: 3 }],
            order: 5,
            nameEs: 'Llave Mágica',
            nameDe: 'Magischer Schlüssel', nameAr: 'المفتاح السحري',
            description: 'Unlocks the palace!'
            ,descriptionDe: 'Öffnet den Palast!', descriptionAr: 'يفتح القصر!'
          },
          { 
            id: 'dinglehopper', 
            type: 'decoration', 
            emoji: '🍴', 
            width: 1, 
            height: 1, 
            color: 'bg-gradient-to-br from-gray-300 to-gray-400', 
            level: 5,
            validPositions: [{ x: 0, y: 7 }, { x: 7, y: 7 }],
            order: 6,
            nameEs: 'Tenedor Mágico'
            ,nameDe: 'Dinglehopper', nameAr: 'شوكة سحرية'
          },
        ],
      },
    ],
  },
];

import { storageService } from '@/services/storage/storageService';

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

export interface LegoProgress {
  gameId: string;
  currentLevel: number;
  completedLevels: number[];
  placedBlocks: { id: string; x: number; y: number }[];
  freeBuildUnlocked: boolean;
  lastPlayed: string;
}

// Alias for backward compatibility if needed, but prefer LegoProgress
export type GameProgress = LegoProgress;

export const getLegoProgress = (): LegoProgress[] => {
  const data = storageService.getItem<LegoProgress[]>(STORAGE_KEY);
  return data || [];
};

export const loadGameProgress = (gameId: string): LegoProgress | null => {
  const allProgress = getLegoProgress();
  return allProgress.find(p => p.gameId === gameId) || null;
};

export const saveLegoProgress = (progress: LegoProgress) => {
  try {
    const allProgress = getLegoProgress();
    const index = allProgress.findIndex(p => p.gameId === progress.gameId);

    if (index >= 0) {
      allProgress[index] = progress;
    } else {
      allProgress.push(progress);
    }

    storageService.setItem(STORAGE_KEY, allProgress);
  } catch (e) {
    console.error('Error saving LEGO progress:', e);
  }
};

export const saveGameProgress = (progress: LegoProgress) => {
  saveLegoProgress(progress);
};
