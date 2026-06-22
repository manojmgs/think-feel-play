/**
 * Tower of Hanoi — Public API.
 *
 * Barrel export: default component + public types.
 */
export { default } from './TowerHanoiRoute';
export type { HanoiTier, HanoiStartOptions, HanoiGameResult, HanoiPersonalBest } from './types/core';
export { towerHanoiManifest } from './manifest';

