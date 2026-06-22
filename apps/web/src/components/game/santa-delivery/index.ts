/**
 * Santa's Delivery — Public API.
 *
 * Barrel export: default component + public types + manifest.
 */
export { default } from './SantaDeliveryRoute';
export { SantaDeliveryRoute } from './SantaDeliveryRoute';
export type {
  SantaTier,
  SantaAgeGroup,
  SantaStartOptions,
  SantaGameResult,
  SantaGameState,
  SantaLevel,
} from './types/core';
export { santaDeliveryManifest } from './manifest';
