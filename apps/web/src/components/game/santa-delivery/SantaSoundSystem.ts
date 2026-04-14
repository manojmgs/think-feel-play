/**
 * Santa's Delivery — Sound System barrel (compatibility shim).
 *
 * Components import from './SantaSoundSystem' at the module root.
 * Sound system implementation lives in engine/santaSounds.ts.
 */
export {
  getSantaSoundSystem,
  initializeSantaSounds,
} from './engine/santaSounds';
export type { SantaSoundConfig, SantaSoundEffect } from './engine/santaSounds';

