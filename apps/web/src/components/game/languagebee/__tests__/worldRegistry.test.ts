// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  LANGUAGE_WORLDS,
  REGION_ORDER,
  WORLD_TILE_CAP_BY_BAND,
  classifyWorld,
  selectWorlds,
  worldUnlockLevel,
  type LanguageWorld,
} from '../domain/worldRegistry';
import { PILOT_CONFIG } from '../domain/pilotConfig';
import type { AgeBand } from '@pequemente/shared/types/languagebee';

const ALL_BANDS: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];

function world(id: LanguageWorld['id']): LanguageWorld {
  const w = LANGUAGE_WORLDS.find(x => x.id === id);
  if (!w) throw new Error(`missing world ${id}`);
  return w;
}

describe('worldRegistry — structure', () => {
  it('every world belongs to a known region', () => {
    for (const w of LANGUAGE_WORLDS) {
      expect(REGION_ORDER).toContain(w.region);
    }
  });

  it('every world has a non-empty i18n name key and emoji', () => {
    for (const w of LANGUAGE_WORLDS) {
      expect(w.nameKey.length).toBeGreaterThan(0);
      expect(w.emoji.length).toBeGreaterThan(0);
    }
  });
});

describe('classifyWorld — gating (AC1.3, AC1.5)', () => {
  it('hides Debate from young children entirely (above the Bloom ceiling)', () => {
    expect(classifyWorld(world('argument-debate'), '6-7', 'A1')).toBe('hidden');
    expect(classifyWorld(world('argument-debate'), '8-10', 'A1')).toBe('hidden');
    expect(classifyWorld(world('rewrite-tone'), '8-10', 'A1')).toBe('hidden');
  });

  it('hides Sentence Builder from the 6-7 band (grammar is gated to ages 8+)', () => {
    expect(classifyWorld(world('sentence-builder'), '6-7', 'A2')).toBe('hidden');
    expect(classifyWorld(world('sentence-builder'), '6-7', 'A1')).toBe('hidden');
  });

  it('marks Sentence Builder playable for an 8+ learner from A1 (A1 grammar is authored)', () => {
    expect(classifyWorld(world('sentence-builder'), '8-10', 'A1')).toBe('playable');
    expect(classifyWorld(world('sentence-builder'), '8-10', 'A2')).toBe('playable');
    // ...and stays playable above A2 (advanced learners review the A2 ceiling).
    expect(classifyWorld(world('sentence-builder'), '14-18', 'B1')).toBe('playable');
  });

  it('hides every unbuilt world (no child-facing "coming soon" stubs)', () => {
    for (const w of LANGUAGE_WORLDS.filter(x => !x.available)) {
      for (const band of ALL_BANDS) {
        expect(classifyWorld(w, band, 'C1')).toBe('hidden');
      }
    }
  });

  it('marks built, age-eligible, CEFR-reached worlds as playable', () => {
    expect(classifyWorld(world('flashcard'), '3-5', 'A1')).toBe('playable');
    expect(classifyWorld(world('pronunciation'), '3-5', 'A1')).toBe('playable');
  });

  it('holds a world as coming-soon until its CEFR floor is reached', () => {
    // Fill-the-Blank needs A2; at A1 it is not yet playable.
    expect(classifyWorld(world('sentence-to-word'), '8-10', 'A1')).toBe('coming-soon');
    expect(classifyWorld(world('sentence-to-word'), '8-10', 'A2')).toBe('playable');
  });
});

describe('selectWorlds — caps & ordering (AC1.2)', () => {
  it('limits the pilot selection to the approved worlds', () => {
    const { playable } = selectWorlds('8-10', 'A2', PILOT_CONFIG.worlds);
    expect(playable.length).toBeGreaterThan(0);
    expect(playable.every(w => PILOT_CONFIG.worlds.some(id => id === w.id))).toBe(true);
  });

  it('never exceeds the working-memory tile cap for any band', () => {
    for (const band of ALL_BANDS) {
      const { playable } = selectWorlds(band, 'A2');
      expect(playable.length).toBeLessThanOrEqual(WORLD_TILE_CAP_BY_BAND[band]);
    }
  });

  it('caps the 3-5 band at 3 playable worlds', () => {
    const { playable } = selectWorlds('3-5', 'A1');
    expect(playable.length).toBe(3);
  });

  it('orders playable worlds by region then cognitive depth', () => {
    const { playable } = selectWorlds('14-18', 'C1');
    const regionIdx = playable.map(w => REGION_ORDER.indexOf(w.region));
    const sorted = [...regionIdx].sort((a, b) => a - b);
    expect(regionIdx).toEqual(sorted);
  });

  it('coming-soon worlds are not subject to the playable cap', () => {
    const { comingSoon } = selectWorlds('14-18', 'A1');
    // At A1, BUILT CEFR-gated worlds (Fill-the-Blank, Word Challenge → A2) are
    // eligible but not yet reached. Unbuilt worlds are hidden, never coming-soon.
    expect(comingSoon.length).toBeGreaterThan(0);
    expect(comingSoon.every(w => w.available)).toBe(true);
  });

  it('excludes unbuilt worlds from both playable and coming-soon buckets', () => {
    const { playable, comingSoon } = selectWorlds('14-18', 'C1');
    const shown = [...playable, ...comingSoon];
    expect(shown.every(w => w.available)).toBe(true);
  });
});

describe('worldUnlockLevel — gentle "grows at" hint', () => {
  it('reports the CEFR floor when CEFR is the sole remaining gate', () => {
    // Fill-the-Blank is built + age-eligible at 8-10; only A2 remains.
    expect(worldUnlockLevel(world('sentence-to-word'), '8-10', 'A1')).toBe('A2');
  });

  it('returns null for unbuilt worlds (honest "more coming", no false promise)', () => {
    // Sentence Builder is eligible but not yet built — no level will open it.
    expect(worldUnlockLevel(world('sentence-builder'), '6-7', 'A2')).toBeNull();
  });

  it('returns null once the world is already playable', () => {
    expect(worldUnlockLevel(world('sentence-to-word'), '8-10', 'A2')).toBeNull();
    expect(worldUnlockLevel(world('flashcard'), '3-5', 'A1')).toBeNull();
  });
});
