/**
 * Tower of Hanoi — Pure game engine.
 *
 * Moved from: lib/hanoiEngine.ts
 * All consumers now import from this location.
 */
import type { HanoiState } from '../types/core';

export function createInitialState(disks: number): HanoiState {
  const rods: number[][] = [[], [], []];
  for (let d = disks; d >= 1; d--) {
    rods[0].push(d);
  }
  return { rods, moveCount: 0, isSolved: false };
}

export function canMovePenguin(state: HanoiState, from: number, to: number): { valid: boolean } {
  if (from < 0 || from > 2 || to < 0 || to > 2) return { valid: false };
  if (from === to) return { valid: false };
  const source = state.rods[from];
  const target = state.rods[to];
  if (!source || source.length === 0) return { valid: false };

  const sourceTop = source[source.length - 1];
  const targetTop = target.length === 0 ? null : target[target.length - 1];

  if (targetTop === null) return { valid: true };
  return { valid: sourceTop < targetTop };
}

export function movePenguin(state: HanoiState, from: number, to: number): HanoiState {
  const rods = state.rods.map((r) => r.slice());
  if (!rods[from] || rods[from].length === 0) return state;
  const disk = rods[from].pop() as number;
  rods[to].push(disk);

  const total = rods.reduce((s, r) => s + r.length, 0);
  const isSolved = rods[2].length === total;

  return { rods, moveCount: state.moveCount + 1, isSolved };
}

export function getValidTargetRods(state: HanoiState, from: number): number[] {
  const res: number[] = [];
  if (!state.rods[from] || state.rods[from].length === 0) return res;
  const top = state.rods[from][state.rods[from].length - 1];
  for (let i = 0; i < 3; i++) {
    if (i === from) continue;
    const target = state.rods[i];
    if (target.length === 0) {
      res.push(i);
      continue;
    }
    if (top < target[target.length - 1]) res.push(i);
  }
  return res;
}

export function runSelfTests(): boolean {
  const s = createInitialState(3);
  if (!s || s.rods[0].length !== 3) return false;
  if (!canMovePenguin(s, 0, 1).valid) return false;
  return true;
}

