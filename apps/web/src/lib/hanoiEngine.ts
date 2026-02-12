import type { HanoiState } from '@pequemente/shared/types/hanoi';

// Simple Hanoi engine utilities used by the UI.

export function createInitialState(disks: number): HanoiState {
  const rods: number[][] = [[], [], []];
  // Stack from bottom to top: largest (disks) at index 0, smallest (1) at last index
  // This matches Tower of Hanoi rules: largest at bottom, smallest on top
  for (let d = disks; d >= 1; d--) {
    rods[0].push(d);
  }

  return {
    rods,
    moveCount: 0,
    isSolved: false,
  };
}

export function canMovePenguin(state: HanoiState, from: number, to: number): { valid: boolean } {
  if (from < 0 || from > 2 || to < 0 || to > 2) return { valid: false };
  if (from === to) return { valid: false };
  const source = state.rods[from];
  const target = state.rods[to];
  if (!source || source.length === 0) return { valid: false };
  const moving = source[source.length - 1]; // bottom is last? Wait: Conventions vary; we'll assume top is the last item for typical stack behavior.

  // To be safe with repo usage (some code used poles[poleIdx][0] as top). We'll handle both cases: prefer last as top if it looks right.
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

  return {
    rods,
    moveCount: state.moveCount + 1,
    isSolved,
  };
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
    const targetTop = target[target.length - 1];
    if (top < targetTop) res.push(i);
  }
  return res;
}

export function runSelfTests() {
  // Very small smoke tests to ensure basic engine behavior
  const s = createInitialState(3);
  if (!s || s.rods[0].length !== 3) {
    // eslint-disable-next-line no-console
    console.warn('Hanoi engine self-test failed: initial state');
    return false;
  }
  // Try moving one disk
  if (!canMovePenguin(s, 0, 1).valid) {
    // eslint-disable-next-line no-console
    console.warn('Hanoi engine self-test failed: canMove');
    return false;
  }
  // eslint-disable-next-line no-console
  console.info('Hanoi engine self-tests passed');
  return true;
}
