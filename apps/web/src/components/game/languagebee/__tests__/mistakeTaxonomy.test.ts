// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  MISTAKE_TYPE_DETECTABLE_FROM,
  V1_DETECTABLE_MISTAKE_TYPES,
  V1_LIVE_DETECTOR_ENGINES,
  isMistakeTypeDetectableInV1,
  type MistakeType,
  type LanguageGameType,
} from '@pequemente/shared/types/languagebee';
import { GAME_TYPE_TO_BRAIN_SKILL, brainSkillForGameType } from '../engine/brainSkill';

const ALL_MISTAKE_TYPES: MistakeType[] = [
  'recall', 'meaning', 'pronunciation',
  'word-order', 'gender-article', 'false-friend', 'comprehension',
];

describe('Mistake taxonomy (Phase 0 foundation)', () => {
  it('AC0.4 — every MistakeType declares a detector engine', () => {
    for (const type of ALL_MISTAKE_TYPES) {
      expect(MISTAKE_TYPE_DETECTABLE_FROM[type]).toBeDefined();
    }
    expect(Object.keys(MISTAKE_TYPE_DETECTABLE_FROM).sort()).toEqual(
      [...ALL_MISTAKE_TYPES].sort(),
    );
  });

  it('AC0.4 — the V1-detectable subset is exactly recall / meaning / pronunciation', () => {
    expect([...V1_DETECTABLE_MISTAKE_TYPES].sort()).toEqual(
      ['meaning', 'pronunciation', 'recall'],
    );
  });

  it('classifies V1-live vs future types correctly (D-M2: bounded by shipped engines)', () => {
    expect(isMistakeTypeDetectableInV1('recall')).toBe(true);
    expect(isMistakeTypeDetectableInV1('pronunciation')).toBe(true);
    // word-order needs Sentence Builder; comprehension needs Story Path — not live in V1.
    expect(isMistakeTypeDetectableInV1('word-order')).toBe(false);
    expect(isMistakeTypeDetectableInV1('comprehension')).toBe(false);
    expect(isMistakeTypeDetectableInV1('false-friend')).toBe(false);
  });

  it('V1 live detector engines are only the three that ship today', () => {
    expect([...V1_LIVE_DETECTOR_ENGINES].sort()).toEqual(
      ['flashcard', 'meaning-to-word', 'pronunciation'],
    );
  });
});

describe('BrainSkill mapping (AC0.2)', () => {
  const ALL_GAME_TYPES: LanguageGameType[] = [
    'flashcard', 'meaning-to-word', 'sentence-to-word', 'sentence-builder',
    'emotion-matching', 'mixed-practice', 'timed-practice', 'rewrite-tone',
    'argument-debate', 'pronunciation', 'bee-cafe',
  ];

  it('every LanguageGameType resolves to exactly one BrainSkill', () => {
    for (const gt of ALL_GAME_TYPES) {
      expect(GAME_TYPE_TO_BRAIN_SKILL[gt]).toBeDefined();
      expect(brainSkillForGameType(gt)).toBe(GAME_TYPE_TO_BRAIN_SKILL[gt]);
    }
    expect(Object.keys(GAME_TYPE_TO_BRAIN_SKILL).sort()).toEqual(
      [...ALL_GAME_TYPES].sort(),
    );
  });

  it('maps recognition / listening / recall faithfully to the PRD skill table', () => {
    expect(brainSkillForGameType('flashcard')).toBe('recognition');
    expect(brainSkillForGameType('pronunciation')).toBe('listening');
    expect(brainSkillForGameType('meaning-to-word')).toBe('recall');
  });
});
