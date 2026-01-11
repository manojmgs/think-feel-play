export type HanoiPoleIndex = 0 | 1 | 2;

export type HanoiMove = {
  from: HanoiPoleIndex;
  to: HanoiPoleIndex;
  disk: number; // 1 = smallest
};

export const optimalMoveCount = (disks: number) => {
  // 2^n - 1
  if (disks <= 0) return 0;
  return Math.pow(2, disks) - 1;
};

export const createInitialPoles = (disks: number): number[][] => {
  // Disks are numbers: 1..n (1 smallest). Top of pole is at index 0 for easy rendering.
  const stack = Array.from({ length: disks }, (_, i) => i + 1);
  return [stack, [], []];
};

export const getTopDisk = (poles: number[][], pole: HanoiPoleIndex): number | null => {
  return poles[pole].length > 0 ? poles[pole][0] : null;
};

export const canMove = (poles: number[][], from: HanoiPoleIndex, to: HanoiPoleIndex): boolean => {
  if (from === to) return false;
  const disk = getTopDisk(poles, from);
  if (disk == null) return false;
  const destTop = getTopDisk(poles, to);
  if (destTop == null) return true;
  return disk < destTop;
};

export const applyMove = (poles: number[][], from: HanoiPoleIndex, to: HanoiPoleIndex): { poles: number[][]; move: HanoiMove } | null => {
  if (!canMove(poles, from, to)) return null;
  const disk = poles[from][0];
  const next = poles.map((p) => [...p]);
  next[from].shift();
  next[to].unshift(disk);
  return { poles: next, move: { from, to, disk } };
};

export const isSolved = (poles: number[][], disks: number, goalPole: HanoiPoleIndex = 2): boolean => {
  return poles[goalPole].length === disks;
};

export const listLegalMoves = (poles: number[][]): HanoiMove[] => {
  const moves: HanoiMove[] = [];
  const polesIdx: HanoiPoleIndex[] = [0, 1, 2];
  for (const from of polesIdx) {
    const disk = getTopDisk(poles, from);
    if (disk == null) continue;
    for (const to of polesIdx) {
      if (from === to) continue;
      if (canMove(poles, from, to)) moves.push({ from, to, disk });
    }
  }
  return moves;
};

export const suggestHintMove = (poles: number[][]): HanoiMove => {
  // Simple, safe hint: always suggest a legal move for the smallest disk if available.
  // Hanoi is guaranteed to have at least one legal move.
  const legal = listLegalMoves(poles);
  const smallest = legal
    .filter((m) => m.disk === 1)
    // Prefer moving toward the goal pole if multiple
    .sort((a, b) => (b.to === 2 ? 1 : 0) - (a.to === 2 ? 1 : 0));

  if (smallest.length > 0) return smallest[0];

  // Fallback: return any legal move
  return legal[0] ?? { from: 0, to: 1, disk: 1 };
};
