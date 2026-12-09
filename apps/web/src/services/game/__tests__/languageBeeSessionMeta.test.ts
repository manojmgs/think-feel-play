// @languagebee-mode
/**
 * Parent-dashboard visibility for LanguageBee sessions.
 *
 * Verifies createLanguageBeeSession enriches each session with the language +
 * CEFR level + level-up/down events so the Parent Dashboard can show WHAT the
 * child practised and HOW they progressed. Each session is self-describing so
 * future week/month/year rollups need no schema change.
 */
import { describe, it, expect } from 'vitest';
import { createLanguageBeeSession } from '../UnifiedSessionService';

const base = {
  gameType: 'flashcard',
  gameName: 'Word Match',
  totalQuestions: 5,
  correctAnswers: 4,
  accuracyPercent: 80,
  totalTimeSpent: 120,
};

describe('createLanguageBeeSession — parent dashboard metadata', () => {
  it('embeds language + CEFR level metadata when provided', () => {
    const input = createLanguageBeeSession('child-1', {
      ...base,
      language: 'es',
      supportLanguage: 'en',
      cefrLevel: 'A1',
      practiceMode: 'adaptive',
      practicedCefrLevel: 'A1',
      adaptiveCefrLevel: 'A1',
      newCefrLevel: 'A1',
      reviewWords: [],
      leveledUp: false,
      leveledDown: false,
    });

    expect(input.level).toBe('A1');
    const meta = input.metadata?.language as Record<string, unknown>;
    expect(meta).toMatchObject({
      language: 'es',
      supportLanguage: 'en',
      cefrLevel: 'A1',
      newCefrLevel: 'A1',
      leveledUp: false,
      leveledDown: false,
    });
  });

  it('records a level-up event and the new level', () => {
    const input = createLanguageBeeSession('child-1', {
      ...base,
      accuracyPercent: 95,
      language: 'es',
      cefrLevel: 'A1',
      practiceMode: 'adaptive',
      newCefrLevel: 'A2',
      leveledUp: true,
      leveledDown: false,
    });

    expect(input.level).toBe('A2');
    const meta = input.metadata?.language as Record<string, unknown>;
    expect(meta.leveledUp).toBe(true);
    expect(meta.newCefrLevel).toBe('A2');
  });

  it('records a gentle level-down event (shame-free flag only)', () => {
    const input = createLanguageBeeSession('child-1', {
      ...base,
      accuracyPercent: 20,
      language: 'fr',
      cefrLevel: 'B1',
      practiceMode: 'adaptive',
      newCefrLevel: 'A2',
      leveledUp: false,
      leveledDown: true,
    });

    expect(input.level).toBe('A2');
    const meta = input.metadata?.language as Record<string, unknown>;
    expect(meta.leveledDown).toBe(true);
    expect(meta.language).toBe('fr');
  });

  it('omits language metadata for legacy callers (no language passed)', () => {
    const input = createLanguageBeeSession('child-1', base);
    expect(input.metadata).toBeUndefined();
    expect(input.gameCategory).toBe('language');
  });

  it('always tags the session as a language game', () => {
    const input = createLanguageBeeSession('child-1', { ...base, language: 'hi', cefrLevel: 'A1' });
    expect(input.gameId).toBe('languagebee-flashcard');
    expect(input.gameCategory).toBe('language');
  });

  it('embeds focused-practice metadata without changing legacy CEFR fields', () => {
    const input = createLanguageBeeSession('child-1', {
      ...base,
      language: 'es',
      supportLanguage: 'en',
      cefrLevel: 'A2',
      practicedCefrLevel: 'A2',
      adaptiveCefrLevel: 'B1',
      practiceMode: 'review',
      newCefrLevel: 'A2',
      reviewWords: [{ wordId: 'b1-comm-volunteer-es', word: 'voluntario', definition: 'volunteer' }],
    });

    expect(input.level).toBe('A2');
    const meta = input.metadata?.language as Record<string, unknown>;
    expect(meta).toMatchObject({
      cefrLevel: 'A2',
      practicedCefrLevel: 'A2',
      adaptiveCefrLevel: 'B1',
      practiceMode: 'review',
      reviewWords: [{ wordId: 'b1-comm-volunteer-es', word: 'voluntario', definition: 'volunteer' }],
    });
  });

  it('tags a grammar session as grammar (skill chips + brainSkill) — not vocabulary', () => {
    const input = createLanguageBeeSession('child-1', {
      ...base,
      gameType: 'sentence-builder',
      gameName: 'Grammar Quest',
      language: 'es',
      cefrLevel: 'A2',
      newCefrLevel: 'A2',
      brainSkill: 'grammar',
    });

    // Grammar must not be mislabeled as a vocabulary session.
    expect(input.skillsPracticed).not.toContain('vocabulary');
    expect(input.skillsPracticed).toContain('reading-comprehension');
    const meta = input.metadata?.language as Record<string, unknown>;
    expect(meta.brainSkill).toBe('grammar');
    expect(input.gameId).toBe('languagebee-sentence-builder');
  });
});
