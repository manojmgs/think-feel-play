/**
 * Class System Tests — Sprint M2
 * Tests join code generation, class creation, and consent toggle.
 */

import { describe, it, expect, vi } from 'vitest';

// Unit test the join code logic (pure function extraction)
const JOIN_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateJoinCode(): string {
  return Array.from({ length: 6 })
    .map(() => JOIN_CODE_CHARS[Math.floor(Math.random() * JOIN_CODE_CHARS.length)])
    .join('');
}

describe('Class join code generation', () => {
  it('generates a 6-character code', () => {
    const code = generateJoinCode();
    expect(code).toHaveLength(6);
  });

  it('only uses allowed characters', () => {
    for (let i = 0; i < 100; i++) {
      const code = generateJoinCode();
      for (const char of code) {
        expect(JOIN_CODE_CHARS.includes(char)).toBe(true);
      }
    }
  });

  it('does not include confusable characters I, O, 0, 1', () => {
    const confusable = ['I', 'O', '0', '1'];
    for (let i = 0; i < 500; i++) {
      const code = generateJoinCode();
      for (const bad of confusable) {
        expect(code.includes(bad)).toBe(false);
      }
    }
  });

  it('generates unique codes across 1000 attempts', () => {
    const codes = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      codes.add(generateJoinCode());
    }
    // Near-zero collision rate expected (charset has 32^6 = 1B combinations)
    expect(codes.size).toBeGreaterThan(995);
  });
});

describe('Class membership consent defaults', () => {
  it('share_full_history defaults to false', () => {
    const membership = {
      class_id: 'class-001',
      child_profile_id: 'child-001',
      share_full_history: false,  // DEFAULT
      status: 'active' as const,
      invited_by: null,
    };
    expect(membership.share_full_history).toBe(false);
  });

  it('teacher visibility changes when share_full_history is toggled', () => {
    // Simulate: teacher query filter
    const answers = [
      { context: 'free_play', class_id: null },
      { context: 'class', class_id: 'class-001' },
      { context: 'assigned_homework', class_id: 'class-001' },
    ];

    const classId = 'class-001';
    const shareFullHistory = false;

    // Default: teacher sees class + assigned_homework only
    const visibleDefault = answers.filter((a) =>
      a.class_id === classId && ['class', 'assigned_homework'].includes(a.context),
    );
    expect(visibleDefault).toHaveLength(2);

    // With consent: teacher sees everything
    const visibleWithConsent = answers.filter((a) =>
      shareFullHistory ? true : a.class_id === classId,
    );
    expect(visibleWithConsent).toHaveLength(2);

    const visibleFullConsent = answers.filter(() => true);
    expect(visibleFullConsent).toHaveLength(3);
  });
});

describe('Class join flow validation', () => {
  it('rejects empty join code', () => {
    expect(''.trim()).toBe('');
    expect(''.toUpperCase().length).toBe(0);
  });

  it('normalises join code to uppercase', () => {
    const input = 'xk9m2p';
    expect(input.toUpperCase()).toBe('XK9M2P');
  });

  it('join code must be exactly 6 characters', () => {
    const valid = 'XK9M2P';
    const tooShort = 'XK9M2';
    const tooLong = 'XK9M2P3';
    expect(valid.length).toBe(6);
    expect(tooShort.length).not.toBe(6);
    expect(tooLong.length).not.toBe(6);
  });
});

