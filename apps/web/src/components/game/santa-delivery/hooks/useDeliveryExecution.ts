/**
 * useDeliveryExecution — async delivery execution hook.
 *
 * Extracted from SantaGame.tsx to keep that file under 150 LOC.
 * Owns the full "execute route → compute result → call onWin" pipeline.
 *
 * Pure behaviour: no JSX, no I/O except the callbacks supplied by the caller.
 *
 * @see SantaGame.tsx
 */
import { useCallback } from 'react';
import type React from 'react';
import {
  isLevelComplete,
  computeEffectiveTime,
  resolveEdgeForHop,
  calculateOverallEfficiency,
  VEHICLES,
} from '../engine';
import type { SantaLevel, SantaGameState, SantaGameResult, SantaStartOptions, VehicleType } from '../types';

interface UseDeliveryExecutionParams {
  readonly level: SantaLevel;
  readonly options: SantaStartOptions;
  readonly gameState: SantaGameState;
  readonly planningStartTime: number;
  readonly pathsConsidered: number;
  readonly routeChanges: number;
  readonly playSantaSound: (effect: string) => void;
  readonly triggerHaptic: (opts: { type: string }) => void;
  readonly setGameState: React.Dispatch<React.SetStateAction<SantaGameState>>;
  readonly setIsAnimating: (v: boolean) => void;
  readonly onWin: (result: SantaGameResult) => void;
}

// ── per-hop helper (extracted to keep async callback cyclomatic ≤ 10) ────────

interface HopContext {
  level: SantaLevel;
  activeVehicle: VehicleType;
  playSantaSound: (e: string) => void;
  triggerHaptic: (opts: { type: string }) => void;
  setGameState: React.Dispatch<React.SetStateAction<SantaGameState>>;
  housesDeliveredSet: Set<string>;
  totalTime: number;
  totalCost: number;
}

type HopResult = { totalTime: number; totalCost: number };

async function executeHop(
  fromNode: string,
  toNode: string,
  edgeId: string,
  ctx: HopContext,
): Promise<HopResult> {
  const edge = resolveEdgeForHop(ctx.level.edges, fromNode, toNode, edgeId);
  if (!edge) return { totalTime: ctx.totalTime, totalCost: ctx.totalCost };

  if (edge.type === 'snowy') ctx.playSantaSound('sleighWhoosh');
  else if (edge.type === 'toll') ctx.playSantaSound('bellChime');

  const stepTime = Math.max(1, Math.round(computeEffectiveTime(edge, ctx.activeVehicle)));
  const newTime = ctx.totalTime + stepTime;
  const newCost = ctx.totalCost + edge.cost + (VEHICLES[ctx.activeVehicle]?.costPerMove ?? 0);

  await new Promise<void>(resolve => setTimeout(resolve, Math.max(500, stepTime * 50)));

  ctx.setGameState(prev => ({
    ...prev,
    currentNode: toNode,
    visitedNodes: [...prev.visitedNodes, toNode],
    timeUsed: newTime,
    costUsed: newCost,
    timeRemaining: ctx.level.timeLimit ? ctx.level.timeLimit - newTime : null,
  }));

  const targetNode = ctx.level.nodes.find(n => n.id === toNode);
  if (targetNode && targetNode.type !== 'start' && !ctx.housesDeliveredSet.has(toNode)) {
    ctx.housesDeliveredSet.add(toNode);
    ctx.playSantaSound('deliveryComplete');
    ctx.triggerHaptic({ type: 'impact' });
    ctx.setGameState(prev => ({ ...prev, deliveredGifts: ctx.housesDeliveredSet.size }));
    await new Promise<void>(resolve => setTimeout(resolve, 800));
  }

  return { totalTime: newTime, totalCost: newCost };
}

// ── efficiency helpers ────────────────────────────────────────────────────────

function computeEfficiencies(
  totalTime: number,
  totalCost: number,
  level: SantaLevel,
): { timeEfficiency: number; costEfficiency: number } {
  const timeEfficiency =
    level.optimalTime > 0
      ? Math.min(100, Math.max(0, 100 - ((totalTime - level.optimalTime) / level.optimalTime) * 100))
      : 100;
  const costEfficiency =
    level.optimalCost === 0 && totalCost === 0
      ? 100
      : Math.min(
          100,
          Math.max(0, 100 - ((totalCost - level.optimalCost) / Math.max(1, level.optimalCost)) * 100),
        );
  return { timeEfficiency, costEfficiency };
}

function buildDeliveryResult(
  level: SantaLevel,
  options: SantaStartOptions,
  selectedPath: readonly string[],
  selectedEdges: readonly string[],
  totalTime: number,
  totalCost: number,
  deliveredGifts: number,
  completed: boolean,
  planningTimeMs: number,
  pathsConsidered: number,
  routeChanges: number,
): SantaGameResult {
  const totalHouses = level.nodes.filter(n => n.type !== 'start').length;
  const { timeEfficiency, costEfficiency } = computeEfficiencies(totalTime, totalCost, level);
  const overallEfficiency = calculateOverallEfficiency({
    timeEfficiency, costEfficiency, deliveredGifts, totalHouses,
    completed, planningTimeMs, pathsConsidered,
  });
  return {
    levelId: level.id, tier: options.tier, completed, attempts: 1,
    housesDelivered: deliveredGifts, totalHouses,
    timeUsed: totalTime, optimalTime: level.optimalTime,
    costUsed: totalCost, optimalCost: level.optimalCost,
    timeEfficiency, costEfficiency, overallEfficiency,
    planningTimeMs, pathsConsidered, routeChanges,
    isNewPersonalBest: false, previousBestEfficiency: null,
    route: selectedPath, routeEdges: selectedEdges,
  };
}

// ── hook ──────────────────────────────────────────────────────────────────────

/** Returns a stable `handleStartDelivery` async callback. */
export function useDeliveryExecution({
  level,
  options,
  gameState,
  planningStartTime,
  pathsConsidered,
  routeChanges,
  playSantaSound,
  triggerHaptic,
  setGameState,
  setIsAnimating,
  onWin,
}: UseDeliveryExecutionParams): () => Promise<void> {
  return useCallback(async () => {
    if (gameState.selectedPath.length < 2) return;

    const finalPlanningTime = Date.now() - planningStartTime;
    playSantaSound('sleighWhoosh');
    triggerHaptic({ type: 'medium' });

    setIsAnimating(true);
    setGameState(prev => ({ ...prev, phase: 'executing' }));

    const housesDeliveredSet = new Set<string>();
    const activeVehicle = gameState.currentVehicle;
    let totalTime = 0;
    let totalCost = 0;

    for (let i = 1; i < gameState.selectedPath.length; i++) {
      const result = await executeHop(
        gameState.selectedPath[i - 1],
        gameState.selectedPath[i],
        gameState.selectedEdges[i - 1],
        { level, activeVehicle, playSantaSound, triggerHaptic, setGameState, housesDeliveredSet, totalTime, totalCost },
      );
      totalTime = result.totalTime;
      totalCost = result.totalCost;
    }

    const deliveredGifts = housesDeliveredSet.size;
    const completed = isLevelComplete(level, gameState.selectedPath);

    setIsAnimating(false);
    setGameState(prev => ({ ...prev, phase: completed ? 'complete' : 'failed', emotion: completed ? 'proud' : 'tired' }));

    if (completed) {
      playSantaSound('levelWin');
      triggerHaptic({ type: 'notification' });
      setTimeout(() => { playSantaSound('victoryFanfare'); triggerHaptic({ type: 'heavy' }); }, 500);
    } else {
      triggerHaptic({ type: 'impact' });
    }

    const result = buildDeliveryResult(
      level, options,
      gameState.selectedPath, gameState.selectedEdges,
      totalTime, totalCost, deliveredGifts, completed,
      finalPlanningTime, pathsConsidered, routeChanges,
    );
    setTimeout(() => onWin(result), 1500);
  }, [
    gameState.selectedPath,
    gameState.selectedEdges,
    gameState.currentVehicle,
    level,
    options.tier,
    planningStartTime,
    pathsConsidered,
    routeChanges,
    playSantaSound,
    triggerHaptic,
    setGameState,
    setIsAnimating,
    onWin,
  ]);
}

