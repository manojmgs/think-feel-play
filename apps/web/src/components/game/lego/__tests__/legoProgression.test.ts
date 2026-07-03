import { describe, it, expect } from 'vitest';
import { legoGames, canPlaceBlock, LegoBlock } from '@/data/legoContent';

/**
 * Deterministic playthrough simulation.
 *
 * Mirrors the real placement rules used by LegoBuilder.handlePlaceBlock:
 *  1. A block may only be placed on one of its validPositions (canPlaceBlock).
 *  2. Required blocks must already be placed (canPlaceBlock).
 *  3. The target cells must NOT overlap ANY already-placed block — and placed
 *     blocks from previous levels persist, so cross-level overlaps also block.
 *
 * If a level's blocks cannot ALL be placed, the level never completes and the
 * game cannot advance to the next level. This test proves each level is
 * completable in sequence.
 */

interface Placed {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const overlaps = (a: Placed, block: LegoBlock, x: number, y: number): boolean => {
  const overlapX = x < a.x + a.w && x + block.width > a.x;
  const overlapY = y < a.y + a.h && y + block.height > a.y;
  return overlapX && overlapY;
};

/** Try to place every block of a level, in `order`, at its first non-overlapping valid position. */
function playLevel(blocks: LegoBlock[], placed: Placed[]): { ok: boolean; failedBlock?: string } {
  const ordered = [...blocks].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  for (const block of ordered) {
    const placedIds = placed.map((p) => ({ id: p.id, x: p.x, y: p.y }));
    let done = false;

    for (const pos of block.validPositions) {
      const validation = canPlaceBlock(block, pos.x, pos.y, placedIds);
      if (!validation.valid) continue;
      const collides = placed.some((p) => overlaps(p, block, pos.x, pos.y));
      if (collides) continue;

      placed.push({ id: block.id, x: pos.x, y: pos.y, w: block.width, h: block.height });
      done = true;
      break;
    }

    if (!done) return { ok: false, failedBlock: block.id };
  }

  return { ok: true };
}

describe('LEGO progression — every level is completable in sequence', () => {
  for (const game of legoGames) {
    describe(game.id, () => {
      it('completes all levels one after another without overlap conflicts', () => {
        const placed: Placed[] = [];

        for (const level of game.levels) {
          const result = playLevel(level.blocks, placed);
          expect(
            result.ok,
            `Level ${level.level} (${level.name}) could not place "${result.failedBlock}" — ` +
              `no valid, non-overlapping position. Game cannot advance past this level.`,
          ).toBe(true);
        }
      });

      it('has in-bounds valid positions for every block', () => {
        for (const level of game.levels) {
          for (const block of level.blocks) {
            for (const pos of block.validPositions) {
              expect(
                pos.x >= 0 && pos.x + block.width <= game.gridWidth,
                `${block.id} x=${pos.x} out of bounds (gridWidth ${game.gridWidth})`,
              ).toBe(true);
              expect(
                pos.y >= 0 && pos.y + block.height <= game.gridHeight,
                `${block.id} y=${pos.y} out of bounds (gridHeight ${game.gridHeight})`,
              ).toBe(true);
            }
          }
        }
      });
    });
  }
});
