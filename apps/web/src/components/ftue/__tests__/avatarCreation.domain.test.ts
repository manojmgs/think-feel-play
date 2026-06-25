import { describe, expect, it } from 'vitest';
import {
  ACCESSORIES,
  BASE_AVATARS,
  createInitialConfig,
  cycleIndex,
  getAvatarsForAge,
  isAvatarComplete,
  randomizeConfig,
} from '../avatarCreation/avatarCreation.domain';

describe('avatarCreation.domain', () => {
  it('falls back to the default band for unknown ages', () => {
    expect(getAvatarsForAge('99-100')).toBe(BASE_AVATARS['6-7']);
    expect(getAvatarsForAge('3-5')).toBe(BASE_AVATARS['3-5']);
  });

  it('creates an initial config seeded with the first avatar of the band', () => {
    const config = createInitialConfig('3-5');
    expect(config.emoji).toBe(BASE_AVATARS['3-5'][0]);
    expect(config.name).toBe('');
    expect(config.accessory).toBe(0);
  });

  it('cycles indices forward and backward with wraparound', () => {
    expect(cycleIndex(0, 3, -1)).toBe(2);
    expect(cycleIndex(2, 3, 1)).toBe(0);
    expect(cycleIndex(1, 3, 1)).toBe(2);
  });

  it('keeps the name when randomizing and stays within catalog bounds', () => {
    const base = { ...createInitialConfig('8-10'), name: 'Sam' };
    const next = randomizeConfig(base, '8-10');
    expect(next.name).toBe('Sam');
    expect(next.accessory).toBeGreaterThanOrEqual(0);
    expect(next.accessory).toBeLessThan(ACCESSORIES.length);
  });

  it('reports completion only when a non-empty trimmed name exists', () => {
    expect(isAvatarComplete(createInitialConfig('6-7'))).toBe(false);
    expect(isAvatarComplete({ ...createInitialConfig('6-7'), name: '  ' })).toBe(false);
    expect(isAvatarComplete({ ...createInitialConfig('6-7'), name: 'Mia' })).toBe(true);
  });
});
