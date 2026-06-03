import { describe, it, expect } from 'vitest';
import type { FTUEState } from '@/components/ftue';
import { FtueRole } from '@/components/ftue/ftue.constants';
import {
  buildChildProfilePayload,
  resolveParentName,
  mapParentSettings,
  buildSyncPayload,
} from '../ftueCompletion.payloads';

function makeState(overrides: Partial<FTUEState>): FTUEState {
  return {
    role: FtueRole.Parent,
    currentStep: 'complete',
    tutorialCompleted: true,
    ...overrides,
  } as FTUEState;
}

describe('ftueCompletion.payloads', () => {
  it('returns undefined child payload when role is not parent', () => {
    const state = makeState({ role: FtueRole.Kid, avatar: { name: 'Ava', emoji: '🦊' } });
    expect(buildChildProfilePayload(state)).toBeUndefined();
  });

  it('returns undefined child payload when parent has no child name', () => {
    const state = makeState({ role: FtueRole.Parent, avatar: { name: '   ', emoji: '🦊' } });
    expect(buildChildProfilePayload(state)).toBeUndefined();
  });

  it('builds a child payload with defaults for a parent with a named child', () => {
    const state = makeState({ role: FtueRole.Parent, avatar: { name: ' Ava ', emoji: '' } });
    expect(buildChildProfilePayload(state)).toEqual({
      name: 'Ava',
      avatar: '🧒',
      age: 6,
      language: 'en',
    });
  });

  it('resolves parent name via deterministic fallbacks', () => {
    expect(resolveParentName(makeState({ parentName: 'Pat' }), 'Display')).toBe('Pat');
    expect(resolveParentName(makeState({ parentName: '', avatar: { name: 'AvatarName' } }), 'Display')).toBe('AvatarName');
    expect(resolveParentName(makeState({ parentName: '', avatar: undefined }), 'Display')).toBe('Display');
    expect(resolveParentName(makeState({ parentName: '', avatar: undefined }), undefined)).toBe('Parent');
  });

  it('maps parent settings only when present', () => {
    expect(mapParentSettings(makeState({ parentSettings: undefined }))).toBeUndefined();
    const settings = {
      screenTimeLimit: 60,
      ageAppropriateOnly: true,
      allowCompetitive: false,
      allowSocial: true,
    };
    expect(mapParentSettings(makeState({ parentSettings: settings }))).toEqual(settings);
  });

  it('builds a sync payload with an ISO completion timestamp', () => {
    const payload = buildSyncPayload(makeState({ role: FtueRole.Teacher, teacherEmail: 't@e.com', language: 'es' }), 'Teach');
    expect(payload.role).toBe(FtueRole.Teacher);
    expect(payload.teacherEmail).toBe('t@e.com');
    expect(payload.language).toBe('es');
    expect(typeof payload.completedAtIso).toBe('string');
    expect(Number.isNaN(Date.parse(payload.completedAtIso))).toBe(false);
  });
});
