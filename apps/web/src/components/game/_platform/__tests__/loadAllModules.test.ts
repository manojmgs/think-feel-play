/**
 * Integration test — verifies ALL module manifests self-register correctly.
 *
 * Imports loadAllModules and asserts the registry has the expected modules.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { ModuleRegistry } from '../registry/ModuleRegistry';

// Import triggers all manifest registrations
import '../registry/loadAllModules';

describe('loadAllModules (integration)', () => {
  const EXPECTED_IDS = [
    'clock-master',
    'tower-hanoi',
    'santa-delivery',
    'lego',
    'languagebee',
    'think-feel',
    'sudoku',
    'yoga',
  ] as const;

  it('registers all 8 modules', () => {
    expect(ModuleRegistry.size).toBeGreaterThanOrEqual(EXPECTED_IDS.length);
  });

  for (const id of EXPECTED_IDS) {
    it(`registers "${id}"`, () => {
      const manifest = ModuleRegistry.getById(id);
      expect(manifest).toBeDefined();
      expect(manifest!.id).toBe(id);
      expect(manifest!.name).toBeTruthy();
      expect(manifest!.emoji).toBeTruthy();
      expect(manifest!.route).toBeTruthy();
      expect(manifest!.skillPillars.length).toBeGreaterThanOrEqual(1);
      expect(manifest!.ageBands.length).toBeGreaterThanOrEqual(1);
      expect(typeof manifest!.component).toBe('function');
    });
  }

  it('getAll returns sorted list', () => {
    const all = ModuleRegistry.getAll();
    expect(all.length).toBeGreaterThanOrEqual(EXPECTED_IDS.length);

    // Verify sorted by name
    for (let i = 1; i < all.length; i++) {
      expect(all[i - 1].name.localeCompare(all[i].name)).toBeLessThanOrEqual(0);
    }
  });

  it('getAvailable returns only available modules', () => {
    const available = ModuleRegistry.getAvailable();
    for (const m of available) {
      expect(m.available).toBe(true);
    }
  });

  it('each manifest has valid tier', () => {
    for (const m of ModuleRegistry.getAll()) {
      expect(['free', 'premium']).toContain(m.tier);
    }
  });

  it('each manifest has valid color class', () => {
    for (const m of ModuleRegistry.getAll()) {
      expect(m.color).toMatch(/^bg-/);
    }
  });
});

