import { describe, it, expect } from 'vitest';
import {
  createInitialState,
  canMovePenguin,
  movePenguin,
  getValidTargetRods,
  runSelfTests,
} from '../engine/hanoiEngine';

describe('hanoiEngine', () => {
  describe('createInitialState', () => {
    it('creates state with correct number of disks on rod 0', () => {
      const state = createInitialState(3);
      expect(state.rods[0]).toHaveLength(3);
      expect(state.rods[1]).toHaveLength(0);
      expect(state.rods[2]).toHaveLength(0);
      expect(state.moveCount).toBe(0);
      expect(state.isSolved).toBe(false);
    });

    it('stacks disks largest-first (bottom to top)', () => {
      const state = createInitialState(4);
      // bottom = index 0 = largest, top = last index = smallest
      expect(state.rods[0][0]).toBe(4);
      expect(state.rods[0][3]).toBe(1);
    });
  });

  describe('canMovePenguin', () => {
    it('allows moving top disk to empty rod', () => {
      const state = createInitialState(3);
      expect(canMovePenguin(state, 0, 1).valid).toBe(true);
    });

    it('prevents moving to same rod', () => {
      const state = createInitialState(3);
      expect(canMovePenguin(state, 0, 0).valid).toBe(false);
    });

    it('prevents moving from empty rod', () => {
      const state = createInitialState(3);
      expect(canMovePenguin(state, 1, 0).valid).toBe(false);
    });

    it('prevents placing larger disk on smaller', () => {
      let state = createInitialState(3);
      state = movePenguin(state, 0, 1); // move disk 1 to rod 1
      expect(canMovePenguin(state, 0, 1).valid).toBe(false); // disk 2 on disk 1
    });

    it('rejects out-of-range rod indices', () => {
      const state = createInitialState(3);
      expect(canMovePenguin(state, -1, 0).valid).toBe(false);
      expect(canMovePenguin(state, 0, 3).valid).toBe(false);
    });
  });

  describe('movePenguin', () => {
    it('moves top disk and increments move count', () => {
      const state = createInitialState(3);
      const next = movePenguin(state, 0, 2);
      expect(next.rods[0]).toHaveLength(2);
      expect(next.rods[2]).toHaveLength(1);
      expect(next.rods[2][0]).toBe(1);
      expect(next.moveCount).toBe(1);
    });

    it('detects solved state when all disks on rod 2', () => {
      let state = createInitialState(2);
      state = movePenguin(state, 0, 1); // disk 1 → rod 1
      state = movePenguin(state, 0, 2); // disk 2 → rod 2
      state = movePenguin(state, 1, 2); // disk 1 → rod 2
      expect(state.isSolved).toBe(true);
    });

    it('returns unchanged state when moving from empty rod', () => {
      const state = createInitialState(3);
      const same = movePenguin(state, 1, 2);
      expect(same).toBe(state);
    });
  });

  describe('getValidTargetRods', () => {
    it('returns both other rods when they are empty', () => {
      const state = createInitialState(3);
      const targets = getValidTargetRods(state, 0);
      expect(targets.sort()).toEqual([1, 2]);
    });

    it('returns empty array for empty source rod', () => {
      const state = createInitialState(3);
      expect(getValidTargetRods(state, 1)).toEqual([]);
    });
  });

  describe('runSelfTests', () => {
    it('passes smoke tests', () => {
      expect(runSelfTests()).toBe(true);
    });
  });
});

