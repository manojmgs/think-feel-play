/**
 * Santa's Delivery - Level Data
 *
 * Framework Alignment:
 * - MASTER_DESIGN_FRAMEWORK.md: Age-appropriate complexity progression
 * - ARCHITECT.md Commandment #7: Layer Complexity Gradually
 *
 * Level Design Philosophy:
 * - Ages 3-5: 2-3 nodes, no costs, no timer
 * - Ages 5-7: 3-5 nodes, single path type awareness
 * - Ages 8-10: 5-8 nodes, time pressure, multiple path types
 * - Ages 11-13: 8-12 nodes, budget + vehicles
 * - Ages 14-17: 12+ nodes, dynamic conditions
 */

import type { SantaLevel } from './types';

// === AGES 3-5: EXPLORER LEVELS ===
// Pure cause-effect, no failure possible

export const EXPLORER_LEVELS: SantaLevel[] = [
  {
    id: 'explorer-1',
    name: 'First Delivery',
    ageGroup: '3-5',
    tier: 'explorer',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 300, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
    ],
    timeLimit: null,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1'],
    optimalTime: 5,
    optimalCost: 0,
    hint: 'Tap the house to deliver a gift!',
  },
  {
    id: 'explorer-2',
    name: 'Two Houses',
    ageGroup: '3-5',
    tier: 'explorer',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 250, y: 200 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 400, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'house1', to: 'house2', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
    ],
    timeLimit: null,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1', 'house2'],
    optimalTime: 8,
    optimalCost: 0,
    hint: 'Visit both houses!',
  },
  {
    id: 'explorer-3',
    name: 'Choose a Path',
    ageGroup: '3-5',
    tier: 'explorer',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 300, y: 100 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 300, y: 300 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house1', to: 'house2', type: 'clear', baseTime: 6, cost: 0, speedMultiplier: 1.0 },
    ],
    timeLimit: null,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1', 'house2'], // Either order works
    optimalTime: 11,
    optimalCost: 0,
    hint: 'You can go to either house first!',
  },
];

// === AGES 5-7: PLANNER LEVELS ===
// Introduce path comparison, visual time differences

export const PLANNER_LEVELS: SantaLevel[] = [
  {
    id: 'planner-1',
    name: 'Snowy or Clear?',
    ageGroup: '5-7',
    tier: 'planner',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 350, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house1', type: 'snowy', baseTime: 8, cost: 0, speedMultiplier: 0.7 },
    ],
    timeLimit: null,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1'],
    optimalTime: 5,
    optimalCost: 0,
    hint: 'The clear path is faster than the snowy path!',
  },
  {
    id: 'planner-2',
    name: 'Triangle Village',
    ageGroup: '5-7',
    tier: 'planner',
    nodes: [
      { id: 'start', type: 'start', position: { x: 200, y: 300 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 100, y: 150 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 300, y: 150 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house1', to: 'house2', type: 'snowy', baseTime: 8, cost: 0, speedMultiplier: 0.7 },
    ],
    timeLimit: null,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1', 'house2'],
    optimalTime: 13, // Either direction same
    optimalCost: 0,
    hint: 'Notice how the snowy path between houses takes longer!',
  },
  {
    id: 'planner-3',
    name: 'Four Houses',
    ageGroup: '5-7',
    tier: 'planner',
    nodes: [
      { id: 'start', type: 'start', position: { x: 200, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 100, y: 100 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 300, y: 100 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 100, y: 300 }, gifts: 1 },
      { id: 'house4', type: 'house', position: { x: 300, y: 300 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'start', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'start', to: 'house4', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'house1', to: 'house2', type: 'snowy', baseTime: 6, cost: 0, speedMultiplier: 0.7 },
      { id: 'e6', from: 'house3', to: 'house4', type: 'snowy', baseTime: 6, cost: 0, speedMultiplier: 0.7 },
      { id: 'e7', from: 'house2', to: 'house3', type: 'snowy', baseTime: 8, cost: 0, speedMultiplier: 0.7 },
    ],
    timeLimit: null,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1', 'house2', 'house3', 'house4'], // Direct route using some snowy paths
    optimalTime: 24, // FIXED: was 16 (impossible). Actual: start→h1(4) + h1→h2(6) + h2→h3(8) + h3→h4(6) = 24s
    optimalCost: 0,
    hint: 'Plan a route through all 4 houses! Watch the time on each path.',
  },
];

// === AGES 8-10: STRATEGIST LEVELS ===
// Time pressure, blocked paths, requires planning

export const STRATEGIST_LEVELS: SantaLevel[] = [
  {
    id: 'strategist-1',
    name: 'Beat the Clock',
    ageGroup: '8-10',
    tier: 'strategist',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 250, y: 100 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 250, y: 300 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 400, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house1', to: 'house3', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'house2', to: 'house3', type: 'snowy', baseTime: 7, cost: 0, speedMultiplier: 0.7 },
      { id: 'e5', from: 'house1', to: 'house2', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
    ],
    timeLimit: 20,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house2', 'house1', 'house3'], // FIXED: Better route
    optimalTime: 14, // FIXED: start→h2(4) + h2→h1(5) + h1→h3(5) = 14s
    optimalCost: 0,
    hint: 'You have 20 seconds. Plan your route carefully!',
  },
  {
    id: 'strategist-2',
    name: 'Blocked Path',
    ageGroup: '8-10',
    tier: 'strategist',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 250, y: 200 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 400, y: 100 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 400, y: 300 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'house1', to: 'house2', type: 'blocked', baseTime: 999, cost: 0, speedMultiplier: 0 },
      { id: 'e3', from: 'house1', to: 'house3', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'house2', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'start', to: 'house2', type: 'snowy', baseTime: 8, cost: 0, speedMultiplier: 0.7 },
    ],
    timeLimit: 25,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1', 'house3', 'house2'],
    optimalTime: 13,
    optimalCost: 0,
    hint: 'Watch out for blocked paths! Find another way.',
  },
  {
    id: 'strategist-3',
    name: 'Nearby First?',
    ageGroup: '8-10',
    tier: 'strategist',
    nodes: [
      { id: 'start', type: 'start', position: { x: 50, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 150, y: 200 }, gifts: 1, label: 'Close' },
      { id: 'house2', type: 'house', position: { x: 250, y: 200 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 350, y: 200 }, gifts: 1 },
      { id: 'house4', type: 'house', position: { x: 450, y: 200 }, gifts: 1, label: 'Far' },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 3, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'house1', to: 'house2', type: 'clear', baseTime: 3, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house2', to: 'house3', type: 'clear', baseTime: 3, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'house3', to: 'house4', type: 'clear', baseTime: 3, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'start', to: 'house4', type: 'clear', baseTime: 12, cost: 0, speedMultiplier: 1.0 },
    ],
    timeLimit: 18,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1', 'house2', 'house3', 'house4'],
    optimalTime: 12,
    optimalCost: 0,
    hint: 'Going to nearby houses first often saves time!',
  },
  {
    id: 'strategist-4',
    name: 'Deep vs Wide',
    ageGroup: '8-10',
    tier: 'strategist',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 200, y: 150 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 200, y: 250 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 320, y: 150 }, gifts: 1 },
      { id: 'house4', type: 'house', position: { x: 440, y: 150 }, gifts: 1 },
      { id: 'house5', type: 'house', position: { x: 560, y: 150 }, gifts: 1 },
      { id: 'house6', type: 'house', position: { x: 320, y: 250 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house1', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'house3', to: 'house4', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'house4', to: 'house5', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e6', from: 'house2', to: 'house6', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e7', from: 'house1', to: 'house2', type: 'snowy', baseTime: 6, cost: 0, speedMultiplier: 0.7 },
      { id: 'e8', from: 'house3', to: 'house6', type: 'snowy', baseTime: 6, cost: 0, speedMultiplier: 0.7 },
      { id: 'e9', from: 'house5', to: 'house6', type: 'snowy', baseTime: 8, cost: 0, speedMultiplier: 0.7 },
    ],
    timeLimit: 35,
    budget: null,
    vehiclesAvailable: ['walk'],
    optimalRoute: ['start', 'house1', 'house3', 'house4', 'house5', 'house6', 'house2'],
    optimalTime: 28, // Deep first, then backtrack: 4+4+4+4+8+6 = 30s, or BFS hybrid
    optimalCost: 0,
    hint: 'Should you go deep into one branch first, or explore nearby houses? This is a classic planning dilemma!',
  },
];

// === AGES 11-13: OPTIMIZER LEVELS ===
// Cost-benefit decisions, vehicles, trade-offs

export const OPTIMIZER_LEVELS: SantaLevel[] = [
  {
    id: 'optimizer-1',
    name: 'Toll or Snow?',
    ageGroup: '11-13',
    tier: 'optimizer',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 350, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'snowy', baseTime: 10, cost: 0, speedMultiplier: 0.7 },
      { id: 'e2', from: 'start', to: 'house1', type: 'toll', baseTime: 4, cost: 5, speedMultiplier: 1.5 },
    ],
    timeLimit: 15,
    budget: 10,
    vehiclesAvailable: ['walk', 'slowSleigh'],
    optimalRoute: ['start', 'house1'],
    optimalTime: 4,
    optimalCost: 5,
    hint: 'The toll road is faster but costs coins. Which do you choose?',
  },
  {
    id: 'optimizer-2',
    name: 'Vehicle Choice',
    ageGroup: '11-13',
    tier: 'optimizer',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 250, y: 100 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 250, y: 300 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 400, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 6, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'clear', baseTime: 6, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house1', to: 'house3', type: 'clear', baseTime: 6, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'house2', to: 'house3', type: 'clear', baseTime: 6, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'house1', to: 'house2', type: 'snowy', baseTime: 8, cost: 0, speedMultiplier: 0.7 },
    ],
    timeLimit: 15,
    budget: 10,
    vehiclesAvailable: ['walk', 'slowSleigh', 'fastCar'],
    optimalRoute: ['start', 'house1', 'house3', 'house2'],
    optimalTime: 9, // With slowSleigh
    optimalCost: 3,
    hint: 'A faster vehicle costs more but saves time!',
  },
  {
    id: 'optimizer-3',
    name: 'Budget Mastery',
    ageGroup: '11-13',
    tier: 'optimizer',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 220, y: 120 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 340, y: 200 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 220, y: 280 }, gifts: 1 },
      { id: 'house4', type: 'house', position: { x: 460, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house3', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house1', to: 'house2', type: 'toll', baseTime: 4, cost: 3, speedMultiplier: 1.0 },
      { id: 'e4', from: 'house3', to: 'house2', type: 'toll', baseTime: 4, cost: 3, speedMultiplier: 1.0 },
      { id: 'e5', from: 'house2', to: 'house4', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e6', from: 'house1', to: 'house3', type: 'snowy', baseTime: 7, cost: 0, speedMultiplier: 0.7 },
    ],
    timeLimit: 30,
    budget: 8,
    vehiclesAvailable: ['walk', 'slowSleigh'],
    optimalRoute: ['start', 'house1', 'house2', 'house4', 'house2', 'house3'],
    optimalTime: 21, // FIXED: 5 + 4(toll) + 4 + 4(reverse) + 4(toll) = 21s
    optimalCost: 6, // Two toll roads
    hint: 'You have a limited budget. Can you afford the toll roads, or should you take the long way?',
  },
];

// === AGES 13-15: CHALLENGER LEVELS ===
// Per santa rule Level 6: Time + fuel limits, partial delivery, score-based
// Hidden Concept: Multi-objective optimization
export const CHALLENGER_LEVELS: SantaLevel[] = [
  {
    id: 'challenger-1',
    name: 'Time Is Running Out!',
    ageGroup: '14-17',
    tier: 'master',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 200, y: 100 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 300, y: 150 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 200, y: 300 }, gifts: 1 },
      { id: 'house4', type: 'house', position: { x: 400, y: 200 }, gifts: 1 },
      { id: 'house5', type: 'house', position: { x: 500, y: 100 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e3', from: 'house1', to: 'house2', type: 'toll', baseTime: 3, cost: 4, speedMultiplier: 1.0 },
      { id: 'e4', from: 'house2', to: 'house4', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'house4', to: 'house5', type: 'icy', baseTime: 6, cost: 0, speedMultiplier: 0.5 },
      { id: 'e6', from: 'house3', to: 'house4', type: 'snowy', baseTime: 5, cost: 0, speedMultiplier: 0.7 },
      { id: 'e7', from: 'house1', to: 'house3', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
    ],
    timeLimit: 20, // Tight time limit - can't deliver all!
    budget: 8,
    vehiclesAvailable: ['walk', 'slowSleigh', 'fastCar'],
    optimalRoute: ['start', 'house1', 'house2', 'house4'], // Prioritize deliveries
    optimalTime: 11,
    optimalCost: 4,
    hint: 'Christmas is coming! You may not have time for all houses. Which gifts matter most?',
  },
];

// === AGES 15-17: MASTER LEVELS ===
// Per santa rule Level 7: TSP-like, return home mandatory, perfect planning
// Hidden Concept: NP-Hard intuition, heuristics
export const MASTER_LEVELS: SantaLevel[] = [
  {
    id: 'master-1',
    name: 'Perfect Christmas',
    ageGroup: '14-17',
    tier: 'master',
    nodes: [
      { id: 'start', type: 'start', position: { x: 280, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 150, y: 100 }, gifts: 1 },
      { id: 'house2', type: 'house', position: { x: 400, y: 80 }, gifts: 1 },
      { id: 'house3', type: 'house', position: { x: 480, y: 200 }, gifts: 1 },
      { id: 'house4', type: 'house', position: { x: 400, y: 320 }, gifts: 1 },
      { id: 'house5', type: 'house', position: { x: 150, y: 300 }, gifts: 1 },
      { id: 'house6', type: 'house', position: { x: 80, y: 200 }, gifts: 1 },
    ],
    edges: [
      // Central hub connections
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'toll', baseTime: 3, cost: 3, speedMultiplier: 1.0 },
      { id: 'e3', from: 'start', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'start', to: 'house4', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'start', to: 'house5', type: 'snowy', baseTime: 5, cost: 0, speedMultiplier: 0.7 },
      { id: 'e6', from: 'start', to: 'house6', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      // Perimeter connections (forming a rough circle)
      { id: 'e7', from: 'house1', to: 'house2', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e8', from: 'house2', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e9', from: 'house3', to: 'house4', type: 'snowy', baseTime: 5, cost: 0, speedMultiplier: 0.7 },
      { id: 'e10', from: 'house4', to: 'house5', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e11', from: 'house5', to: 'house6', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e12', from: 'house6', to: 'house1', type: 'toll', baseTime: 3, cost: 4, speedMultiplier: 1.0 },
    ],
    timeLimit: 35,
    budget: 15,
    vehiclesAvailable: ['walk', 'slowSleigh', 'fastCar', 'rocket'],
    optimalRoute: ['start', 'house1', 'house2', 'house3', 'house4', 'house5', 'house6', 'start'],
    optimalTime: 31, // FIXED: Circular tour: 4+5+4+5+5+4+4 = 31s
    optimalCost: 3, // One toll road
    hint: 'Santa wants a perfect plan! Can you find the most efficient route to visit all houses and return home?',
  },
];

// === ALL LEVELS ===

export const ALL_LEVELS: SantaLevel[] = [
  ...EXPLORER_LEVELS,
  ...PLANNER_LEVELS,
  ...STRATEGIST_LEVELS,
  ...OPTIMIZER_LEVELS,
  ...CHALLENGER_LEVELS,
  ...MASTER_LEVELS,
];

// === LEVEL SELECTION HELPERS ===

export const getLevelsByAgeGroup = (ageGroup: string): SantaLevel[] => {
  return ALL_LEVELS.filter(level => level.ageGroup === ageGroup);
};

export const getLevelsByTier = (tier: string): SantaLevel[] => {
  return ALL_LEVELS.filter(level => level.tier === tier);
};

export const getLevelById = (id: string): SantaLevel | undefined => {
  return ALL_LEVELS.find(level => level.id === id);
};

export const getNextLevel = (currentId: string): SantaLevel | undefined => {
  const currentIndex = ALL_LEVELS.findIndex(level => level.id === currentId);
  if (currentIndex === -1 || currentIndex === ALL_LEVELS.length - 1) {
    return undefined;
  }
  return ALL_LEVELS[currentIndex + 1];
};
