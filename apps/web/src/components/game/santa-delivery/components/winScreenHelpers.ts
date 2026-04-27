/**
 * SantaWinScreen — pure helper functions.
 *
 * Extracted to keep SantaWinScreen.tsx under 150 LOC.
 * Engine-aligned: pure functions, no React, no I/O.
 *
 * @see SantaWinScreen.tsx
 */
import { getLevelById } from '../engine/levels';
import type { SantaGameResult } from '../types';

export const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
};

/** Color swatch for route visualization nodes (mirrors SantaMap logic). */
export const getHouseColor = (nodeId: string, levelId: string): string => {
  const level = getLevelById(levelId);
  if (!level) return '#e2e8f0';
  const node = level.nodes.find(n => n.id === nodeId);
  if (!node || node.type === 'start') return '#dcfce7';
  const index = level.nodes.indexOf(node);
  const hue = (index * 137) % 360;
  return `hsl(${hue}, 70%, 90%)`;
};

export const formatPlanningTime = (ms: number): string => {
  if (ms < 1000) return '< 1 second';
  const seconds = Math.round(ms / 1000);
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
};

export const getEfficiencyMessage = (efficiency: number, completed: boolean): { emoji: string; message: string } => {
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

export const getPlanningInsight = (
  planningTimeMs: number,
  pathsConsidered: number,
  completed: boolean,
  routeChanges: number,
): string => {
  const seconds = Math.round(planningTimeMs / 1000);
  if (!completed) {
    if (seconds < 5) return 'Quick start! Try planning your full route before pressing Start Delivery.';
    return 'You started before visiting all houses. Plan a complete route first!';
  }
  if (seconds >= 30 && pathsConsidered >= 3)
    return `${seconds}s of careful planning and ${pathsConsidered} options explored — excellent strategic thinking!`;
  if (seconds >= 30) return `${seconds} seconds of planning — you're developing strategic thinking! (+bonus)`;
  if (seconds < 5 && routeChanges <= 1) return 'Quick decision! Did you consider other routes?';
  if (pathsConsidered >= 4) return `You explored ${pathsConsidered} different options — great exploration! (+bonus)`;
  if (seconds >= 10) return `${seconds} seconds of planning before acting. Good approach!`;
  return `You explored ${pathsConsidered} option${pathsConsidered !== 1 ? 's' : ''} before deciding.`;
};

/**
 * Builds a coaching hint string — never reveals the full optimal route.
 * Returns null when player is near-perfect (≥ 95 %) or explorer tier.
 */
export const getEfficiencyHint = (
  result: SantaGameResult,
  level: ReturnType<typeof getLevelById>,
): string | null => {
  if (!level || result.overallEfficiency >= 95) return null;
  if (level.ageGroup === '3-5') return null;

  const timeDiff = result.timeUsed - result.optimalTime;
  const costDiff = result.costUsed - result.optimalCost;

  const usedEdgeTypes = new Set<string>();
  (result.routeEdges ?? [])
    .map(id => level.edges.find(e => e.id === id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .forEach(e => usedEdgeTypes.add(e.type));

  const playerUsedSnowyPaths = usedEdgeTypes.has('snowy');
  const optimalUsesHub = level.optimalRoute.filter(n => n === 'start').length > 1;
  const playerUsesHub = result.route.filter(n => n === 'start').length > 1;

  const hints: string[] = [];

  if (level.ageGroup === '5-7') {
    if (timeDiff > 0) hints.push(`⏱️ Your time: ${result.timeUsed}s. For 100%, try: ${result.optimalTime}s.`);
    if (timeDiff > 0 && timeDiff <= 4) hints.push(`🌟 So close! You can save ${timeDiff} seconds with a better route.`);
    else if (timeDiff > 4) hints.push(`🌟 You can save ${timeDiff} seconds! Let's find the fastest way.`);
    if (optimalUsesHub && !playerUsesHub) hints.push(`💡 Hint: Try going back to Santa's starting point between deliveries!`);
    else if (playerUsedSnowyPaths) hints.push(`❄️ Snowy paths are slower. Can you make a route using only the clear roads?`);
    else if (result.route.length > level.optimalRoute.length) hints.push(`📍 Try a shorter route! Fewer stops can be faster.`);
    else hints.push(`🔎 Try a different order and watch the time numbers on the roads.`);
    hints.push(`💪 You can do it! Try again and find the fastest path.`);
  } else {
    if (timeDiff > 0) hints.push(`⏱️ Your time: ${result.timeUsed}s | Best possible: ${result.optimalTime}s (${timeDiff}s difference)`);
    if (costDiff > 0) hints.push(`💰 You spent ${costDiff} more coins than needed.`);
    if (optimalUsesHub && !playerUsesHub) hints.push(`💡 Strategy: Sometimes returning to the center is faster than traveling between houses!`);
    if (playerUsedSnowyPaths) hints.push(`❄️ You used snowy paths. Check if there's a way to avoid them!`);
    if (result.route.length > level.optimalRoute.length) hints.push(`📍 Route length: ${result.route.length} stops (optimal: ${level.optimalRoute.length})`);
    if (level.ageGroup === '8-10') hints.push(`💡 Tip: Plan your whole route before starting!`);
    else if (level.ageGroup === '11-13') hints.push(`💡 Tip: Balance time vs cost - sometimes paying saves time!`);
    else if (level.ageGroup === '14-17') hints.push(`💡 Tip: Consider all trade-offs between time, cost, and distance.`);
  }

  return hints.length === 0 ? null : hints.join('\n\n');
};

