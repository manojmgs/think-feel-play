/**
 * Santa's Delivery - Level Data
 *
 * Framework Alignment:
 * - MASTER_DESIGN_FRAMEWORK.md: Age-appropriate complexity progression
 * - ARCHITECT.md Commandment #7: Layer Complexity Gradually
 *
 * Moved to engine/ as pure data — no React dependencies.
 */

import type { SantaLevel } from '../types/core';

// === AGES 3-5: EXPLORER LEVELS ===

export const EXPLORER_LEVELS: readonly SantaLevel[] = [
  {
    id: 'explorer-1',
    name: 'First Delivery',
    nameI18n: {
      en: 'First Delivery',
      hi: 'पहली डिलीवरी',
      es: 'Primera Entrega',
    },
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
    hintI18n: {
      en: 'Tap the house to deliver a gift!',
      hi: 'घर पर टैप करो और तोहफा दो!',
      es: '¡Toca la casa para entregar el regalo!',
    },
  },
  {
    id: 'explorer-2',
    name: 'Two Houses',
    nameI18n: {
      en: 'Two Houses',
      hi: 'दो घर',
      es: 'Dos Casas',
    },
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
    hintI18n: {
      en: 'Visit both houses!',
      hi: 'दोनों घर जाओ!',
      es: '¡Visita las dos casas!',
    },
  },
  {
    id: 'explorer-3',
    name: 'Choose a Path',
    nameI18n: {
      en: 'Choose a Path',
      hi: 'रास्ता चुनो',
      es: 'Elige un Camino',
    },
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
    optimalRoute: ['start', 'house1', 'house2'],
    optimalTime: 11,
    optimalCost: 0,
    hint: 'You can go to either house first!',
    hintI18n: {
      en: 'You can go to either house first!',
      hi: 'पहले किसी भी घर जा सकते हो!',
      es: '¡Puedes ir a cualquier casa primero!',
    },
  },
];

// === AGES 5-7: PLANNER LEVELS ===

export const PLANNER_LEVELS: readonly SantaLevel[] = [
  {
    id: 'planner-1',
    name: 'Snowy or Clear?',
    nameI18n: { en: 'Snowy or Clear?', hi: 'बर्फीला या साफ़?', es: '¿Nevado o Despejado?' },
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
    hintI18n: {
      en: 'The clear path is faster than the snowy path!',
      hi: 'साफ़ रास्ता बर्फीले रास्ते से तेज़ है!',
      es: '¡El camino despejado es más rápido que el nevado!',
    },
  },
  {
    id: 'planner-2',
    name: 'Triangle Village',
    nameI18n: { en: 'Triangle Village', hi: 'त्रिकोण गाँव', es: 'Pueblo Triángulo' },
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
    optimalTime: 13,
    optimalCost: 0,
    hint: 'Notice how the snowy path between houses takes longer!',
    hintI18n: {
      en: 'Notice how the snowy path between houses takes longer!',
      hi: 'देखो कि घरों के बीच बर्फीला रास्ता ज़्यादा समय लेता है!',
      es: '¡Mira cómo el camino nevado entre casas tarda más!',
    },
  },
  {
    id: 'planner-3',
    name: 'Four Houses',
    nameI18n: { en: 'Four Houses', hi: 'चार घर', es: 'Cuatro Casas' },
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
    optimalRoute: ['start', 'house1', 'house2', 'house3', 'house4'],
    optimalTime: 24,
    optimalCost: 0,
    hint: 'Plan a route through all 4 houses! Watch the time on each path.',
    hintI18n: {
      en: 'Plan a route through all 4 houses! Watch the time on each path.',
      hi: 'चारों घरों का रास्ता बनाओ! हर रास्ते का समय देखो।',
      es: '¡Planea una ruta por las 4 casas! Mira el tiempo de cada camino.',
    },
  },
];

// === AGES 8-10: STRATEGIST LEVELS ===

export const STRATEGIST_LEVELS: readonly SantaLevel[] = [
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
    optimalRoute: ['start', 'house2', 'house1', 'house3'],
    optimalTime: 14,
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
    optimalTime: 28,
    optimalCost: 0,
    hint: 'Should you go deep into one branch first, or explore nearby houses? This is a classic planning dilemma!',
  },
];

// === AGES 11-13: OPTIMIZER LEVELS ===

export const OPTIMIZER_LEVELS: readonly SantaLevel[] = [
  {
    id: 'optimizer-1', name: 'Toll or Snow?', ageGroup: '11-13', tier: 'optimizer',
    nodes: [
      { id: 'start', type: 'start', position: { x: 100, y: 200 }, gifts: 0 },
      { id: 'house1', type: 'house', position: { x: 350, y: 200 }, gifts: 1 },
    ],
    edges: [
      { id: 'e1', from: 'start', to: 'house1', type: 'snowy', baseTime: 10, cost: 0, speedMultiplier: 0.7 },
      { id: 'e2', from: 'start', to: 'house1', type: 'toll', baseTime: 4, cost: 5, speedMultiplier: 1.5 },
    ],
    timeLimit: 15, budget: 10, vehiclesAvailable: ['walk', 'slowSleigh'],
    optimalRoute: ['start', 'house1'], optimalTime: 4, optimalCost: 5,
    hint: 'The toll road is faster but costs coins. Which do you choose?',
  },
  {
    id: 'optimizer-2', name: 'Vehicle Choice', ageGroup: '11-13', tier: 'optimizer',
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
    timeLimit: 15, budget: 10, vehiclesAvailable: ['walk', 'slowSleigh', 'fastCar'],
    // optimalRoute traversed on default `walk`: 6+6+6 = 18s. With `slowSleigh`
    // (×1.5) → 12s, cost 3. Author intent: trade-off lets fastCar reach 7-8s
    // for cost 9 — still under 10 budget. We pin to slowSleigh-equivalent
    // optimum so the displayed target matches the dominant pedagogical path.
    optimalRoute: ['start', 'house1', 'house3', 'house2'], optimalTime: 12, optimalCost: 3,
    hint: 'A faster vehicle costs more but saves time!',
  },
  {
    id: 'optimizer-3', name: 'Budget Mastery', ageGroup: '11-13', tier: 'optimizer',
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
    timeLimit: 30, budget: 8, vehiclesAvailable: ['walk', 'slowSleigh'],
    optimalRoute: ['start', 'house1', 'house2', 'house4', 'house2', 'house3'],
    optimalTime: 21, optimalCost: 6,
    hint: 'You have a limited budget. Can you afford the toll roads, or should you take the long way?',
  },
];

// === AGES 14-17: CHALLENGER LEVELS (master tier — high pressure) ===
// Section header was previously "AGES 13-15" which contradicted the
// `ageGroup: '14-17'` tag below. Aligned to the authored ageGroup.

export const CHALLENGER_LEVELS: readonly SantaLevel[] = [
  {
    id: 'challenger-1', name: 'Time Is Running Out!', ageGroup: '14-17', tier: 'master',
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
    timeLimit: 20, budget: 8, vehiclesAvailable: ['walk', 'slowSleigh', 'fastCar'],
    optimalRoute: ['start', 'house1', 'house2', 'house4'], optimalTime: 11, optimalCost: 4,
    hint: 'Christmas is coming! You may not have time for all houses. Which gifts matter most?',
  },
];

// === AGES 15-17: MASTER LEVELS ===

export const MASTER_LEVELS: readonly SantaLevel[] = [
  {
    id: 'master-1', name: 'Perfect Christmas', ageGroup: '14-17', tier: 'master',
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
      { id: 'e1', from: 'start', to: 'house1', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e2', from: 'start', to: 'house2', type: 'toll', baseTime: 3, cost: 3, speedMultiplier: 1.0 },
      { id: 'e3', from: 'start', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e4', from: 'start', to: 'house4', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e5', from: 'start', to: 'house5', type: 'snowy', baseTime: 5, cost: 0, speedMultiplier: 0.7 },
      { id: 'e6', from: 'start', to: 'house6', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e7', from: 'house1', to: 'house2', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e8', from: 'house2', to: 'house3', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e9', from: 'house3', to: 'house4', type: 'snowy', baseTime: 5, cost: 0, speedMultiplier: 0.7 },
      { id: 'e10', from: 'house4', to: 'house5', type: 'clear', baseTime: 5, cost: 0, speedMultiplier: 1.0 },
      { id: 'e11', from: 'house5', to: 'house6', type: 'clear', baseTime: 4, cost: 0, speedMultiplier: 1.0 },
      { id: 'e12', from: 'house6', to: 'house1', type: 'toll', baseTime: 3, cost: 4, speedMultiplier: 1.0 },
    ],
    timeLimit: 35, budget: 15, vehiclesAvailable: ['walk', 'slowSleigh', 'fastCar', 'rocket'],
    optimalRoute: ['start', 'house1', 'house2', 'house3', 'house4', 'house5', 'house6', 'start'],
    optimalTime: 31, optimalCost: 3,
    hint: 'Santa wants a perfect plan! Can you find the most efficient route to visit all houses and return home?',
  },
];

// ── Aggregated & Helpers ────────────────────────────────────────────────────

export const ALL_LEVELS: readonly SantaLevel[] = [
  ...EXPLORER_LEVELS,
  ...PLANNER_LEVELS,
  ...STRATEGIST_LEVELS,
  ...OPTIMIZER_LEVELS,
  ...CHALLENGER_LEVELS,
  ...MASTER_LEVELS,
];

export const getLevelsByAgeGroup = (ageGroup: string): SantaLevel[] =>
  ALL_LEVELS.filter(level => level.ageGroup === ageGroup);

export const getLevelsByTier = (tier: string): SantaLevel[] =>
  ALL_LEVELS.filter(level => level.tier === tier);

export const getLevelById = (id: string): SantaLevel | undefined =>
  ALL_LEVELS.find(level => level.id === id);

export const getNextLevel = (currentId: string): SantaLevel | undefined => {
  const currentIndex = ALL_LEVELS.findIndex(level => level.id === currentId);
  if (currentIndex === -1 || currentIndex === ALL_LEVELS.length - 1) return undefined;
  return ALL_LEVELS[currentIndex + 1];
};

