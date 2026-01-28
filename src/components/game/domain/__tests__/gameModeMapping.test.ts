import { describe, expect, it } from 'vitest';
import { mapGameModeToEventMode } from '../gameModeMapping';

describe('gameModeMapping', () => {
  it('maps known game modes to phase-machine modes', () => {
    expect(mapGameModeToEventMode('think-feel')).toBe('think-feel');
    expect(mapGameModeToEventMode('lego')).toBe('lego');
    expect(mapGameModeToEventMode('logic-detectives')).toBe('logic-detectives');
    expect(mapGameModeToEventMode('tower-hanoi')).toBe('tower-hanoi');
    expect(mapGameModeToEventMode('santa-delivery')).toBe('santa-delivery');
    expect(mapGameModeToEventMode('yoga-kids')).toBe('yoga-kids');
    expect(mapGameModeToEventMode('clock-quest')).toBe('clock-quest');
  });
});
