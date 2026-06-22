/**
 * SHIM — backward compatibility.
 * Moved to: components/game/tower-hanoi/engine/hanoiEngine.ts
 * DELETE after all consumers are updated.
 */
export {
  createInitialState,
  canMovePenguin,
  movePenguin,
  getValidTargetRods,
  runSelfTests,
} from '@/components/game/tower-hanoi/engine/hanoiEngine';
