/**
 * LEGO Builder — Public API.
 *
 * Barrel export: default component + public types + manifest.
 */
export { default } from './LegoCategorySelect';
export { default as LegoBuilder } from './LegoBuilder';
export { default as LegoGameList } from './LegoGameList';
export type {
  PlacedBlock,
  LegoBuilderProps,
  LegoCategorySelectProps,
  LegoGameListProps,
  RevisitModalProps,
} from './types/core';
export { legoManifest } from './manifest';

