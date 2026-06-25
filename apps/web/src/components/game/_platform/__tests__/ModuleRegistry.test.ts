import { describe, it, expect, beforeEach } from 'vitest';
import { ModuleRegistry } from '../registry/ModuleRegistry';
import type { ModuleManifest } from '../registry/ModuleManifest';

const createTestManifest = (id: string, overrides?: Partial<ModuleManifest>): ModuleManifest => ({
  id,
  name: `Test ${id}`,
  emoji: '🧪',
  description: `Test module ${id}`,
  route: id,
  skillPillars: ['LOGIC'],
  ageBands: ['6-7', '8-10'],
  tier: 'free',
  available: true,
  color: 'bg-blue-500',
  component: () => Promise.resolve({ default: () => null }),
  ...overrides,
});

describe('ModuleRegistry', () => {
  beforeEach(() => {
    ModuleRegistry._reset();
  });

  it('starts empty', () => {
    expect(ModuleRegistry.size).toBe(0);
    expect(ModuleRegistry.getAll()).toEqual([]);
  });

  it('registers and retrieves a module', () => {
    const manifest = createTestManifest('test-module');
    ModuleRegistry.register(manifest);

    expect(ModuleRegistry.size).toBe(1);
    expect(ModuleRegistry.getById('test-module')).toBe(manifest);
  });

  it('overwrites on re-registration with same id', () => {
    const v1 = createTestManifest('mod', { name: 'V1' });
    const v2 = createTestManifest('mod', { name: 'V2' });

    ModuleRegistry.register(v1);
    ModuleRegistry.register(v2);

    expect(ModuleRegistry.size).toBe(1);
    expect(ModuleRegistry.getById('mod')?.name).toBe('V2');
  });

  it('returns undefined for unregistered id', () => {
    expect(ModuleRegistry.getById('nonexistent')).toBeUndefined();
  });

  it('getAll returns sorted by name', () => {
    ModuleRegistry.register(createTestManifest('z-game', { name: 'Zebra' }));
    ModuleRegistry.register(createTestManifest('a-game', { name: 'Alpha' }));
    ModuleRegistry.register(createTestManifest('m-game', { name: 'Middle' }));

    const all = ModuleRegistry.getAll();
    expect(all.map((m) => m.name)).toEqual(['Alpha', 'Middle', 'Zebra']);
  });

  it('getAvailable filters unavailable modules', () => {
    ModuleRegistry.register(createTestManifest('ready', { available: true }));
    ModuleRegistry.register(createTestManifest('soon', { available: false }));

    const available = ModuleRegistry.getAvailable();
    expect(available).toHaveLength(1);
    expect(available[0].id).toBe('ready');
  });

  it('unregisters a module', () => {
    ModuleRegistry.register(createTestManifest('to-remove'));
    expect(ModuleRegistry.size).toBe(1);

    ModuleRegistry.unregister('to-remove');
    expect(ModuleRegistry.size).toBe(0);
    expect(ModuleRegistry.getById('to-remove')).toBeUndefined();
  });

  it('unregister is no-op for unknown id', () => {
    ModuleRegistry.unregister('unknown');
    expect(ModuleRegistry.size).toBe(0);
  });
});

