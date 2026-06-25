/**
 * Santa's Delivery — Module-owned types.
 *
 * Single source of truth for all module-specific type definitions.
 * Migrated from the flat `types.ts` to `types/core.ts` per Phase 2 refactoring plan.
 */

// ── Age & Tier ──────────────────────────────────────────────────────────────

export type SantaAgeGroup = '3-5' | '6-7' | '8-10' | '11-13' | '14-18';

export type SantaTier = 'explorer' | 'planner' | 'strategist' | 'optimizer' | 'master';

// ── Map Structure ───────────────────────────────────────────────────────────

export type NodeType = 'start' | 'house' | 'apartment' | 'bigHouse';

export interface MapNode {
  readonly id: string;
  readonly type: NodeType;
  readonly position: Readonly<{ x: number; y: number }>;
  readonly gifts: number;
  readonly label?: string;
}

export type PathType = 'clear' | 'snowy' | 'icy' | 'toll' | 'blocked';

export interface MapEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly type: PathType;
  readonly baseTime: number;
  readonly cost: number;
  readonly speedMultiplier: number;
}

// ── Vehicles ────────────────────────────────────────────────────────────────

export type VehicleType = 'walk' | 'slowSleigh' | 'fastCar' | 'rocket';

export interface Vehicle {
  readonly type: VehicleType;
  readonly name: string;
  readonly emoji: string;
  readonly speedMultiplier: number;
  readonly costPerMove: number;
  readonly description: string;
}

// ── Level Definition ────────────────────────────────────────────────────────

import type { LocalizedString } from '@pequemente/shared/types/localizedString';

export interface SantaLevel {
  readonly id: string;
  /**
   * Plain English label — kept for backward compatibility with legacy
   * callers and analytics. New code should prefer `nameI18n` via the
   * module's `getLevelName()` resolver.
   */
  readonly name: string;
  /** LocalizedString form of `name`. REQUIRED for ages 3-7 (TTS auto-play). */
  readonly nameI18n?: LocalizedString;
  readonly ageGroup: SantaAgeGroup;
  readonly tier: SantaTier;
  readonly nodes: readonly MapNode[];
  readonly edges: readonly MapEdge[];
  readonly timeLimit: number | null;
  readonly budget: number | null;
  readonly vehiclesAvailable: readonly VehicleType[];
  readonly optimalRoute: readonly string[];
  readonly optimalTime: number;
  readonly optimalCost: number;
  /** Plain English coaching hint (kept for backward compatibility). */
  readonly hint?: string;
  /** LocalizedString form of `hint`. REQUIRED for ages 3-7. */
  readonly hintI18n?: LocalizedString;
  /**
   * Bloom level gate for this level (gap P-03 / BLOOM_TAXONOMY_LAYER.md).
   * Defaults to the floor for the ageBand if omitted.
   */
  readonly bloomLevel?: 'REMEMBER' | 'UNDERSTAND' | 'APPLY' | 'ANALYZE' | 'EVALUATE' | 'CREATE';
  /**
   * Canonical competency ID from skill-taxonomy.master.json (gap E-05 / MODULE_BIBLE §4).
   * Used by analytics + adaptive engine.
   */
  readonly competencyId?: string;
}

// ── Game State ──────────────────────────────────────────────────────────────

export type SantaEmotion = 'happy' | 'excited' | 'worried' | 'tired' | 'proud' | 'thinking';

export type SantaPhase = 'planning' | 'executing' | 'complete' | 'failed';

export interface SantaGameState {
  currentNode: string;
  visitedNodes: string[];
  selectedPath: string[];
  selectedEdges: string[];
  deliveredGifts: number;
  totalGifts: number;
  timeUsed: number;
  timeRemaining: number | null;
  costUsed: number;
  budgetRemaining: number | null;
  currentVehicle: VehicleType;
  emotion: SantaEmotion;
  phase: SantaPhase;
}

// ── Game Result ─────────────────────────────────────────────────────────────

export interface SantaGameResult {
  readonly levelId: string;
  readonly tier: SantaTier;
  readonly completed: boolean;
  attempts: number;
  readonly housesDelivered: number;
  readonly totalHouses: number;
  readonly timeUsed: number;
  readonly optimalTime: number;
  readonly costUsed: number;
  readonly optimalCost: number;
  timeEfficiency: number;
  costEfficiency: number;
  overallEfficiency: number;
  readonly planningTimeMs: number;
  readonly pathsConsidered: number;
  readonly routeChanges: number;
  isNewPersonalBest: boolean;
  previousBestEfficiency: number | null;
  readonly route: readonly string[];
  readonly routeEdges: readonly string[];
}

// ── Start Options ───────────────────────────────────────────────────────────

export interface SantaStartOptions {
  readonly levelId: string;
  readonly tier: SantaTier;
  readonly ageGroup: SantaAgeGroup;
}

// ── Analytics ───────────────────────────────────────────────────────────────

export interface SantaAnalyticsEvent {
  readonly event:
    | 'santa_level_start'
    | 'santa_planning_complete'
    | 'santa_delivery_complete'
    | 'santa_path_selected'
    | 'santa_vehicle_changed'
    | 'santa_reflection_shown';
  readonly levelId: string;
  readonly details: Record<string, unknown>;
}

// ── Theme ───────────────────────────────────────────────────────────────────

export interface SantaThemeColors {
  readonly background: string;
  readonly pathClear: string;
  readonly pathSnowy: string;
  readonly pathIcy: string;
  readonly pathToll: string;
  readonly pathBlocked: string;
  readonly nodeHouse: string;
  readonly nodeStart: string;
  readonly santaSuit: string;
  readonly santaFace: string;
  readonly highlight: string;
  readonly text: string;
}

