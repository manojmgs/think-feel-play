import { describe, expect, it } from 'vitest';
import {
  SCREEN_TIME_VALUES,
  buildScreenTimeOptions,
  createInitialSettings,
  parseParentAge,
  resolveDisplayChildName,
} from '../parentSetup/parentSetup.domain';

describe('parentSetup.domain', () => {
  it('seeds initial settings with the provided email and safe defaults', () => {
    expect(createInitialSettings('a@b.com')).toMatchObject({
      email: 'a@b.com',
      screenTimeLimit: 60,
      ageAppropriateOnly: true,
      allowCompetitive: false,
      allowSocial: false,
      parentAge: undefined,
    });
    expect(createInitialSettings().email).toBe('');
  });

  it('localizes the placeholder child name only', () => {
    expect(resolveDisplayChildName('Your child', 'hi')).toBe('आपके बच्चे');
    expect(resolveDisplayChildName('Your child', 'en')).toBe('Your child');
    expect(resolveDisplayChildName('Mia', 'hi')).toBe('Mia');
  });

  it('maps screen-time copy onto concrete minute values', () => {
    const options = buildScreenTimeOptions([
      { label: '30', description: 'a' },
      { label: '60', description: 'b' },
      { label: '120', description: 'c' },
      { label: 'Unlimited', description: 'd' },
    ]);
    expect(options.map((o) => o.value)).toEqual([...SCREEN_TIME_VALUES]);
  });

  it('parses parent age input into a number or undefined', () => {
    expect(parseParentAge('')).toBeUndefined();
    expect(parseParentAge('42')).toBe(42);
  });
});
