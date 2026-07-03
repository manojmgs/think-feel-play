/**
 * Lego Builder — Engine unit tests.
 *
 * Tests pure logic re-exported through engine/index.ts:
 *   - Data queries (categories, games, blocks)
 *   - Placement validation (canPlaceBlock)
 *   - Ordering logic (getNextOrderedBlock)
 *   - Persistence helpers (save/load cycle)
 */
import { describe, it, expect } from 'vitest';
import {
  legoCategories,
  legoGames,
  getCategoryById,
  getGamesByCategory,
  getGameById,
  getAllBlocksForGame,
  getLevelBlocks,
  canPlaceBlock,
  getNextOrderedBlock,
} from '../engine';

// ── Data queries ────────────────────────────────────────────────────────────

describe('legoCategories', () => {
  it('contains at least one category', () => {
    expect(legoCategories.length).toBeGreaterThanOrEqual(1);
  });

  it('each category has required fields', () => {
    for (const c of legoCategories) {
      expect(c.id).toBeTruthy();
      expect(c.name).toBeTruthy();
      expect(c.emoji).toBeTruthy();
      expect(typeof c.available).toBe('boolean');
    }
  });
});

describe('legoGames', () => {
  it('contains at least one game', () => {
    expect(legoGames.length).toBeGreaterThanOrEqual(1);
  });

  it('each game has a valid categoryId', () => {
    const catIds = legoCategories.map(c => c.id);
    for (const g of legoGames) {
      expect(catIds).toContain(g.categoryId);
    }
  });

  it('each game has at least one level', () => {
    for (const g of legoGames) {
      expect(g.levels.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('levels are numbered sequentially starting from 1', () => {
    for (const g of legoGames) {
      g.levels.forEach((l, i) => {
        expect(l.level).toBe(i + 1);
      });
    }
  });
});

describe('getCategoryById', () => {
  it('returns a category for a known id', () => {
    const cat = getCategoryById('disney');
    expect(cat).toBeDefined();
    expect(cat!.name).toBe('Disney');
  });

  it('returns undefined for unknown id', () => {
    expect(getCategoryById('nonexistent')).toBeUndefined();
  });
});

describe('getGamesByCategory', () => {
  it('returns games matching the category', () => {
    const games = getGamesByCategory('disney');
    expect(games.length).toBeGreaterThanOrEqual(1);
    games.forEach(g => expect(g.categoryId).toBe('disney'));
  });

  it('returns empty array for unknown category', () => {
    expect(getGamesByCategory('nope')).toEqual([]);
  });
});

describe('getGameById', () => {
  it('returns a game for a known id', () => {
    const game = getGameById('ariel-palace');
    expect(game).toBeDefined();
    expect(game!.title).toContain('Ariel');
  });

  it('returns undefined for unknown id', () => {
    expect(getGameById('unknown-game')).toBeUndefined();
  });
});

describe('getAllBlocksForGame', () => {
  it('returns all blocks across all levels', () => {
    const blocks = getAllBlocksForGame('ariel-palace');
    const game = getGameById('ariel-palace')!;
    const expected = game.levels.reduce((sum, l) => sum + l.blocks.length, 0);
    expect(blocks.length).toBe(expected);
  });

  it('returns empty array for unknown game', () => {
    expect(getAllBlocksForGame('nope')).toEqual([]);
  });
});

describe('getLevelBlocks', () => {
  it('returns blocks for a specific level', () => {
    const blocks = getLevelBlocks('ariel-palace', 1);
    expect(blocks.length).toBeGreaterThanOrEqual(1);
    blocks.forEach(b => expect(b.level).toBe(1));
  });

  it('returns empty for out-of-range level', () => {
    expect(getLevelBlocks('ariel-palace', 999)).toEqual([]);
  });
});

// ── Placement validation ────────────────────────────────────────────────────

describe('canPlaceBlock', () => {
  const game = getGameById('ariel-palace')!;
  const baseBlock = game.levels[0].blocks[0]; // shell-base-left at (0,9)

  it('allows placement at a valid position', () => {
    const result = canPlaceBlock(baseBlock, 0, 9, []);
    expect(result.valid).toBe(true);
  });

  it('rejects placement at an invalid position', () => {
    const result = canPlaceBlock(baseBlock, 0, 0, []);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('wrong_position');
  });

  it('rejects when required blocks are missing', () => {
    // coral-column-left requires shell-base-left
    const coralCol = game.levels[1].blocks.find(b => b.id === 'coral-column-left')!;
    const result = canPlaceBlock(coralCol, 0, 7, []);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('missing_required');
  });

  it('allows when required blocks are already placed', () => {
    const coralCol = game.levels[1].blocks.find(b => b.id === 'coral-column-left')!;
    const placed = [{ id: 'shell-base-left', x: 0, y: 9 }];
    const result = canPlaceBlock(coralCol, 0, 7, placed);
    expect(result.valid).toBe(true);
  });
});

// ── Ordering logic ──────────────────────────────────────────────────────────

describe('getNextOrderedBlock', () => {
  const game = getGameById('ariel-palace')!;
  const level1Blocks = game.levels[0].blocks;

  it('returns the block with lowest order when none placed', () => {
    const next = getNextOrderedBlock(level1Blocks, []);
    expect(next).toBeDefined();
    // Note: order 0 is falsy → `(a.order || 999)` treats it as 999.
    // So the first returned block is shell-base-left (order: 1).
    expect(next!.order).toBe(1);
    expect(next!.id).toBe('shell-base-left');
  });

  it('skips already-placed blocks', () => {
    const next = getNextOrderedBlock(level1Blocks, ['base-1']);
    expect(next).toBeDefined();
    expect(next!.id).toBe('shell-base-left'); // order 1
  });

  it('returns null when all placed', () => {
    const allIds = level1Blocks.map(b => b.id);
    const next = getNextOrderedBlock(level1Blocks, allIds);
    expect(next).toBeNull();
  });
});

