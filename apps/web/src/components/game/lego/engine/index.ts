/**
 * Lego Builder — Engine barrel.
 *
 * Re-exports pure logic from @/data/legoContent.
 * All placement rules, persistence, and category/game queries live here.
 */

export {
  // ── Data ──────────────────────────────────────────────────────────────────
  legoCategories,
  legoGames,

  // ── Query helpers ─────────────────────────────────────────────────────────
  getCategoryById,
  getGamesByCategory,
  getGameById,
  getAllBlocksForGame,
  getLevelBlocks,
  getNextOrderedBlock,

  // ── Placement logic ───────────────────────────────────────────────────────
  canPlaceBlock,

  // ── Persistence ───────────────────────────────────────────────────────────
  getLegoProgress,
  loadGameProgress,
  saveLegoProgress,
  saveGameProgress,
} from '@/data/legoContent';

