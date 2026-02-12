import { describe, expect, it } from 'vitest';
import { initialGamePhase, reduceGamePhase } from '../gamePhaseMachine';

describe('gamePhaseMachine', () => {
  it('starts in profile', () => {
    expect(initialGamePhase).toBe('profile');
  });

  it('goes to admin-login when admin detected', () => {
    expect(reduceGamePhase('profile', { type: 'ADMIN_DETECTED' })).toBe('admin-login');
  });

  it('routes mode selection correctly', () => {
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'think-feel' })).toBe('welcome');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'lego' })).toBe('lego-coming-soon');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'tower-hanoi' })).toBe('hanoi');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'santa-delivery' })).toBe('santa-delivery');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'yoga-kids' })).toBe('yoga-playing');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'clock-quest' })).toBe('clock-playing');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'logic-detectives' })).toBe('difficulty');
    expect(reduceGamePhase('mode-select', { type: 'MODE_SELECTED', mode: 'other' })).toBe('difficulty');
  });

  it('returns to mode-select on go home', () => {
    expect(reduceGamePhase('results', { type: 'GO_HOME' })).toBe('mode-select');
  });

  it('goes to admin screen on login success', () => {
    expect(reduceGamePhase('admin-login', { type: 'ADMIN_LOGIN_SUCCESS' })).toBe('admin');
  });

  it('returns to profile when admin cancelled', () => {
    expect(reduceGamePhase('admin-login', { type: 'ADMIN_CANCEL' })).toBe('profile');
  });

  it('goes to sudoku-results when sudoku finished', () => {
    expect(reduceGamePhase('sudoku-playing', { type: 'SUDOKU_FINISHED' })).toBe('sudoku-results');
  });

  it('can navigate to difficulty and profile explicitly', () => {
    expect(reduceGamePhase('mode-select', { type: 'GO_DIFFICULTY' })).toBe('difficulty');
    expect(reduceGamePhase('mode-select', { type: 'GO_PROFILE' })).toBe('profile');
  });
});
