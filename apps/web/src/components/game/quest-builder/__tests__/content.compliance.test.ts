/** Quest Builder — Set continuity + en/hi/es check. */
import { describe, expect, it } from 'vitest';
import { allQuests } from '../data';

describe('Quest integrity', () => {
  it('each quest has 3 phases in canonical order', () => {
    for (const q of allQuests) {
      expect(q.phases.map((p) => p.phase)).toEqual(['creative', 'logic', 'execution']);
    }
  });
  it('every phase prompt has en + hi + es', () => {
    for (const q of allQuests) for (const p of q.phases) {
      expect(p.prompt.en.length).toBeGreaterThan(0);
      expect((p.prompt.hi ?? '').length).toBeGreaterThan(0);
      expect((p.prompt.es ?? '').length).toBeGreaterThan(0);
    }
  });
  it('every quest references at least one sub-skill per phase intent', () => {
    for (const q of allQuests) expect(q.subSkills.length).toBeGreaterThanOrEqual(3);
  });
});

