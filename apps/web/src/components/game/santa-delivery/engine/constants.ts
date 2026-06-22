/**
 * Santa's Delivery — Game Constants.
 *
 * All runtime constants that were previously in the flat `types.ts`.
 * Pure data — no imports from React or UI.
 */

import type { Vehicle, VehicleType, PathType, SantaThemeColors } from '../types/core';

// ── Vehicle Definitions ─────────────────────────────────────────────────────

export const VEHICLES: Readonly<Record<VehicleType, Vehicle>> = {
  walk: {
    type: 'walk',
    name: 'Walking',
    emoji: '🚶',
    speedMultiplier: 1.0,
    costPerMove: 0,
    description: 'Slow but free',
  },
  slowSleigh: {
    type: 'slowSleigh',
    name: 'Slow Sleigh',
    emoji: '🐢',
    speedMultiplier: 1.5,
    costPerMove: 1,
    description: 'Cheap and steady',
  },
  fastCar: {
    type: 'fastCar',
    name: 'Fast Car',
    emoji: '🚗',
    speedMultiplier: 2.5,
    costPerMove: 3,
    description: 'Fast but expensive',
  },
  rocket: {
    type: 'rocket',
    name: 'Rocket',
    emoji: '🚀',
    speedMultiplier: 4.0,
    costPerMove: 6,
    description: 'Very fast, very costly!',
  },
};

// ── Theme ───────────────────────────────────────────────────────────────────

export const SANTA_THEME: SantaThemeColors = {
  background: '#e8f5e9',
  pathClear: '#8d6e63',
  pathSnowy: '#93c5fd',
  pathIcy: '#60a5fa',
  pathToll: '#ffd54f',
  pathBlocked: '#795548',
  nodeHouse: '#ffcc80',
  nodeStart: '#81c784',
  santaSuit: '#c62828',
  santaFace: '#ffe0b2',
  highlight: '#ffeb3b',
  text: '#37474f',
};

// ── Path Type Info ──────────────────────────────────────────────────────────

export const PATH_INFO: Readonly<Record<PathType, { name: string; emoji: string; description: string }>> = {
  clear: { name: 'Clear Road', emoji: '🛤️', description: 'Normal speed, free' },
  snowy: { name: 'Snowy Road', emoji: '❄️', description: 'Slower, free' },
  icy: { name: 'Icy Road', emoji: '🧊', description: 'Unpredictable, free' },
  toll: { name: 'Toll Road', emoji: '💰', description: 'Fast but costs coins' },
  blocked: { name: 'Blocked', emoji: '🚧', description: 'Cannot pass' },
};

