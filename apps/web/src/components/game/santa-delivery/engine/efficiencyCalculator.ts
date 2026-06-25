/**
 * Santa's Delivery — Efficiency Calculator.
 *
 * Pure functions for computing game results and efficiency metrics.
 * No side effects, no UI, no React.
 *
 * Cyclomatic complexity per function ≤ 10
 */

import type { SantaGameResult, SantaLevel, SantaAgeGroup } from '../types/core';

// ── Formatters ──────────────────────────────────────────────────────────────

export const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
};

export const formatPlanningTime = (ms: number): string => {
  if (ms < 1000) return '< 1 second';
  const seconds = Math.round(ms / 1000);
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
};

// ── Efficiency Message ──────────────────────────────────────────────────────

export interface EfficiencyInfo {
  readonly emoji: string;
  readonly message: string;
}

export const getEfficiencyMessage = (efficiency: number, completed: boolean): EfficiencyInfo => {
  if (!completed) {
    if (efficiency >= 60) return { emoji: '🤔', message: 'Try to visit all houses!' };
    if (efficiency >= 30) return { emoji: '💪', message: 'Plan a route to all houses!' };
    return { emoji: '🎯', message: 'Deliver to every house to win!' };
  }
  if (efficiency >= 95) return { emoji: '🌟', message: 'Perfect route!' };
  if (efficiency >= 80) return { emoji: '⭐', message: 'Excellent planning!' };
  if (efficiency >= 60) return { emoji: '👍', message: 'Good job!' };
  if (efficiency >= 40) return { emoji: '🤔', message: 'Room to improve!' };
  return { emoji: '💪', message: 'Keep practicing!' };
};

// ── Planning Insight ────────────────────────────────────────────────────────

export const getPlanningInsight = (
  planningTimeMs: number,
  pathsConsidered: number,
  completed: boolean,
  routeChanges: number,
): string => {
  const seconds = Math.round(planningTimeMs / 1000);

  if (!completed) {
    return seconds < 5
      ? 'Quick start! Try planning your full route before pressing Start Delivery.'
      : 'You started before visiting all houses. Plan a complete route first!';
  }

  if (seconds >= 30 && pathsConsidered >= 3) {
    return `${seconds}s of careful planning and ${pathsConsidered} options explored — excellent strategic thinking!`;
  }
  if (seconds >= 30) {
    return `${seconds} seconds of planning — you're developing strategic thinking! (+bonus)`;
  }
  if (seconds < 5 && routeChanges <= 1) {
    return 'Quick decision! Did you consider other routes?';
  }
  if (pathsConsidered >= 4) {
    return `You explored ${pathsConsidered} different options — great exploration! (+bonus)`;
  }
  if (seconds >= 10) {
    return `${seconds} seconds of planning before acting. Good approach!`;
  }
  return `You explored ${pathsConsidered} option${pathsConsidered !== 1 ? 's' : ''} before deciding.`;
};

// ── Efficiency Hint ─────────────────────────────────────────────────────────

export const getEfficiencyHint = (
  result: SantaGameResult,
  level: SantaLevel | undefined,
): string | null => {
  if (!level || result.overallEfficiency >= 95) return null;

  const timeDiff = result.timeUsed - result.optimalTime;
  const costDiff = result.costUsed - result.optimalCost;

  if (level.ageGroup === '3-5') return null;

  const hints: string[] = [];
  const usedEdgeTypes = getUsedEdgeTypes(result, level);
  const playerUsedSnowyPaths = usedEdgeTypes.has('snowy');
  const optimalUsesHub = level.optimalRoute.filter(n => n === 'start').length > 1;
  const playerUsesHub = result.route.filter(n => n === 'start').length > 1;

  if (level.ageGroup === '6-7') {
    buildPlannerHints(hints, timeDiff, result, level, optimalUsesHub, playerUsesHub, playerUsedSnowyPaths);
  } else {
    buildAdvancedHints(hints, timeDiff, costDiff, result, level, optimalUsesHub, playerUsesHub, playerUsedSnowyPaths);
  }

  return hints.length > 0 ? hints.join('\n\n') : null;
};

// ── Overall Efficiency Calculation ──────────────────────────────────────────

export interface EfficiencyInput {
  readonly timeEfficiency: number;
  readonly costEfficiency: number;
  readonly deliveredGifts: number;
  readonly totalHouses: number;
  readonly completed: boolean;
  readonly planningTimeMs: number;
  readonly pathsConsidered: number;
}

export const calculateOverallEfficiency = (input: EfficiencyInput): number => {
  const deliveryRate = input.totalHouses > 0 ? input.deliveredGifts / input.totalHouses : 0;
  const baseEfficiency = (input.timeEfficiency + input.costEfficiency) / 2;
  const completionAdjusted = baseEfficiency * deliveryRate;

  const planningBonus = computePlanningBonus(input.completed, input.planningTimeMs);
  const explorationBonus = computeExplorationBonus(input.completed, input.pathsConsidered);

  return Math.min(100, Math.round(completionAdjusted + planningBonus + explorationBonus));
};

// ── Private helpers (kept short for complexity budget) ──────────────────────

function getUsedEdgeTypes(result: SantaGameResult, level: SantaLevel): Set<string> {
  const types = new Set<string>();
  (result.routeEdges ?? [])
    .map(id => level.edges.find(e => e.id === id))
    .filter(Boolean)
    .forEach(e => types.add(e!.type));
  return types;
}

function buildPlannerHints(
  hints: string[],
  timeDiff: number,
  result: SantaGameResult,
  level: SantaLevel,
  optimalUsesHub: boolean,
  playerUsesHub: boolean,
  playerUsedSnowyPaths: boolean,
): void {
  if (timeDiff > 0) {
    hints.push(`⏱️ Your time: ${result.timeUsed}s. For 100%, try: ${result.optimalTime}s.`);
  }
  if (timeDiff > 0 && timeDiff <= 4) {
    hints.push(`🌟 So close! You can save ${timeDiff} seconds with a better route.`);
  } else if (timeDiff > 4) {
    hints.push(`🌟 You can save ${timeDiff} seconds! Let's find the fastest way.`);
  }

  if (optimalUsesHub && !playerUsesHub) {
    hints.push(`💡 Hint: Try going back to Santa's starting point between deliveries!`);
  } else if (playerUsedSnowyPaths) {
    hints.push(`❄️ Snowy paths are slower. Can you make a route using only the clear roads?`);
  } else if (result.route.length > level.optimalRoute.length) {
    hints.push(`📍 Try a shorter route! Fewer stops can be faster.`);
  } else {
    hints.push(`🔎 Try a different order and watch the time numbers on the roads.`);
  }

  hints.push(`💪 You can do it! Try again and find the fastest path.`);
}

function buildAdvancedHints(
  hints: string[],
  timeDiff: number,
  costDiff: number,
  result: SantaGameResult,
  level: SantaLevel,
  optimalUsesHub: boolean,
  playerUsesHub: boolean,
  playerUsedSnowyPaths: boolean,
): void {
  if (timeDiff > 0) {
    hints.push(`⏱️ Your time: ${result.timeUsed}s | Best possible: ${result.optimalTime}s (${timeDiff}s difference)`);
  }
  if (costDiff > 0) {
    hints.push(`💰 You spent ${costDiff} more coins than needed.`);
  }
  if (optimalUsesHub && !playerUsesHub) {
    hints.push(`💡 Strategy: Sometimes returning to the center is faster than traveling between houses!`);
  }
  if (playerUsedSnowyPaths) {
    hints.push(`❄️ You used snowy paths. Check if there's a way to avoid them!`);
  }
  if (result.route.length > level.optimalRoute.length) {
    hints.push(`📍 Route length: ${result.route.length} stops (optimal: ${level.optimalRoute.length})`);
  }

  appendAgeSpecificTip(hints, level.ageGroup);
}

function appendAgeSpecificTip(hints: string[], ageGroup: SantaAgeGroup): void {
  const tips: Partial<Record<SantaAgeGroup, string>> = {
    '8-10': '💡 Tip: Plan your whole route before starting!',
    '11-13': '💡 Tip: Balance time vs cost - sometimes paying saves time!',
    '14-18': '💡 Tip: Consider all trade-offs between time, cost, and distance.',
  };
  const tip = tips[ageGroup];
  if (tip) hints.push(tip);
}

function computePlanningBonus(completed: boolean, planningTimeMs: number): number {
  if (!completed) return 0;
  if (planningTimeMs >= 30_000) {
    return Math.min(5, Math.floor((planningTimeMs - 30_000) / 10_000) + 2);
  }
  if (planningTimeMs >= 10_000) return 1;
  return 0;
}

function computeExplorationBonus(completed: boolean, pathsConsidered: number): number {
  if (!completed || pathsConsidered < 3) return 0;
  return Math.min(3, pathsConsidered - 2);
}

