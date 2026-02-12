/**
 * Santa's Delivery - Type Definitions
 *
 * Framework Alignment:
 * - MASTER_DESIGN_FRAMEWORK.md: Age-appropriate complexity
 * - ARCHITECT.md: Fully typed, no 'any'
 */

// === Age & Tier Types ===

export type SantaAgeGroup = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

export type SantaTier = 'explorer' | 'planner' | 'strategist' | 'optimizer' | 'master';

// === Map Node Types ===

export type NodeType = 'start' | 'house' | 'apartment' | 'bigHouse';

export interface MapNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  gifts: number;
  label?: string;
}

// === Map Edge (Path) Types ===

export type PathType = 'clear' | 'snowy' | 'icy' | 'toll' | 'blocked';

export interface MapEdge {
  id: string;
  from: string;
  to: string;
  type: PathType;
  baseTime: number;     // Base time to traverse
  cost: number;         // Cost (0 for free paths)
  speedMultiplier: number; // 1.0 = normal, 0.7 = slow, 1.5 = fast
}

// === Vehicle Types ===
// Per santa rule Level 4: 🐢 Slow Sleigh (cheap), 🚗 Fast Car (expensive), 🚀 Rocket (very fast, very costly)

export type VehicleType = 'walk' | 'slowSleigh' | 'fastCar' | 'rocket';

export interface Vehicle {
  type: VehicleType;
  name: string;
  emoji: string;
  speedMultiplier: number;
  costPerMove: number;
  description: string;
}

export const VEHICLES: Record<VehicleType, Vehicle> = {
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

// === Level Definition ===

export interface SantaLevel {
  id: string;
  name: string;
  ageGroup: SantaAgeGroup;
  tier: SantaTier;

  // Map structure
  nodes: MapNode[];
  edges: MapEdge[];

  // Constraints (null = unlimited)
  timeLimit: number | null;
  budget: number | null;
  vehiclesAvailable: VehicleType[];

  // Optimal solution for comparison
  optimalRoute: string[];
  optimalTime: number;
  optimalCost: number;

  // Hint for reflection
  hint?: string;
}

// === Game State ===

export type SantaEmotion = 'happy' | 'excited' | 'worried' | 'tired' | 'proud' | 'thinking';

export interface SantaGameState {
  currentNode: string;
  visitedNodes: string[];
  selectedPath: string[];     // Node IDs forming the planned route
  selectedEdges: string[];    // Edge IDs for the selected route (critical for multi-edge cases)
  deliveredGifts: number;
  totalGifts: number;
  timeUsed: number;
  timeRemaining: number | null;
  costUsed: number;
  budgetRemaining: number | null;
  currentVehicle: VehicleType;
  emotion: SantaEmotion;
  phase: 'planning' | 'executing' | 'complete' | 'failed';
}

// === Game Result ===

export interface SantaGameResult {
  levelId: string;
  tier: SantaTier;
  completed: boolean;

  // Attempts (per level) - used to gate coaching/strategy reveals
  attempts: number;

  // Performance metrics
  housesDelivered: number;
  totalHouses: number;
  timeUsed: number;
  optimalTime: number;
  costUsed: number;
  optimalCost: number;

  // Efficiency (0-100)
  timeEfficiency: number;
  costEfficiency: number;
  overallEfficiency: number;

  // Thinking metrics (per ARCHITECT.md Commandment #8)
  planningTimeMs: number;
  pathsConsidered: number;
  routeChanges: number;

  // Personal best comparison
  isNewPersonalBest: boolean;
  previousBestEfficiency: number | null;

  // Route taken
  route: string[];
  routeEdges: string[]; // Edge IDs for each hop in route (route.length - 1)
}

// === Analytics Events ===

export interface SantaAnalyticsEvent {
  event: 'santa_level_start' | 'santa_planning_complete' | 'santa_delivery_complete' |
         'santa_path_selected' | 'santa_vehicle_changed' | 'santa_reflection_shown';
  levelId: string;
  details: Record<string, unknown>;
}

// === Start Options ===

export interface SantaStartOptions {
  levelId: string;
  tier: SantaTier;
  ageGroup: SantaAgeGroup;
}

// === Theme Colors (consistent with Tower of Hanoi) ===

export interface SantaThemeColors {
  background: string;
  pathClear: string;
  pathSnowy: string;
  pathIcy: string;
  pathToll: string;
  pathBlocked: string;
  nodeHouse: string;
  nodeStart: string;
  santaSuit: string;
  santaFace: string;
  highlight: string;
  text: string;
}

export const SANTA_THEME: SantaThemeColors = {
  background: '#e8f5e9',      // Light snowy green
  pathClear: '#8d6e63',       // Brown road
  pathSnowy: '#93c5fd',       // Darker Blue for visibility (was #e3f2fd)
  pathIcy: '#60a5fa',         // Stronger Blue (was #b3e5fc)
  pathToll: '#ffd54f',        // Gold toll
  pathBlocked: '#795548',     // Dark brown blocked
  nodeHouse: '#ffcc80',       // Warm house color
  nodeStart: '#81c784',       // Green start
  santaSuit: '#c62828',       // Red suit
  santaFace: '#ffe0b2',       // Face color
  highlight: '#ffeb3b',       // Yellow highlight
  text: '#37474f',            // Dark text
};

// === Path Type Info ===

export const PATH_INFO: Record<PathType, { name: string; emoji: string; description: string }> = {
  clear: { name: 'Clear Road', emoji: '🛤️', description: 'Normal speed, free' },
  snowy: { name: 'Snowy Road', emoji: '❄️', description: 'Slower, free' },
  icy: { name: 'Icy Road', emoji: '🧊', description: 'Unpredictable, free' },
  toll: { name: 'Toll Road', emoji: '💰', description: 'Fast but costs coins' },
  blocked: { name: 'Blocked', emoji: '🚧', description: 'Cannot pass' },
};
