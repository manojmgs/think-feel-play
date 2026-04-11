/**
 * SKILL TAXONOMY — Comprehensive Tests
 *
 * Validates the formal SKILL_TAXONOMY against:
 * 1. New skills exist (DURATION_REASONING, MULTI_EVENT_PLANNING, LIFE_TIME_STRATEGY)
 * 2. All skills have correct age ranges (Piaget-aligned)
 * 3. Skill pillars are correct
 * 4. No skill violates cognitive development limits
 * 5. isValidSkillId works correctly
 *
 * ARCHITECT.md §19 (Skill Pillars) + PEDAGOGY_REFERENCE §2.1 (Piaget)
 * MODULE_BIBLE: "No skill may be introduced outside SKILL_TAXONOMY"
 */
import { describe, expect, it } from 'vitest';
import {
  CLOCK_SKILLS,
  SKILL_DEFINITIONS,
  getSkillsByPillar,
  getSkillsForAge,
  isValidSkillId,
} from '../../../../../../../packages/config/src/skillTaxonomy';

// ─── NEW SKILLS EXIST ─────────────────────────────────────────────────────────

describe('New TIME QUEST skills are in taxonomy', () => {
  describe('DURATION_REASONING — "How long between X and Y?" (World 3)', () => {
    it('exists in CLOCK_SKILLS constants', () => {
      expect(CLOCK_SKILLS.DURATION_REASONING).toBe('duration-reasoning');
    });
    it('exists in SKILL_DEFINITIONS', () => {
      expect(SKILL_DEFINITIONS['duration-reasoning']).toBeDefined();
    });
    it('belongs to LOGIC pillar', () => {
      expect(SKILL_DEFINITIONS['duration-reasoning'].pillar).toBe('LOGIC');
    });
    it('minAge = 8 (Concrete Operational — multi-step reasoning)', () => {
      expect(SKILL_DEFINITIONS['duration-reasoning'].minAge).toBe(8);
    });
    it('maxAge = 17', () => {
      expect(SKILL_DEFINITIONS['duration-reasoning'].maxAge).toBe(17);
    });
    it('has English label', () => {
      expect(SKILL_DEFINITIONS['duration-reasoning'].label.en).toBeTruthy();
    });
    it('has Hindi label (P0 localization)', () => {
      expect(SKILL_DEFINITIONS['duration-reasoning'].label.hi).toBeTruthy();
    });
    it('has English description', () => {
      expect(SKILL_DEFINITIONS['duration-reasoning'].description.en).toBeTruthy();
    });
  });

  describe('MULTI_EVENT_PLANNING — cross-timezone scheduling (World 4)', () => {
    it('exists in CLOCK_SKILLS constants', () => {
      expect(CLOCK_SKILLS.MULTI_EVENT_PLANNING).toBe('multi-event-planning');
    });
    it('exists in SKILL_DEFINITIONS', () => {
      expect(SKILL_DEFINITIONS['multi-event-planning']).toBeDefined();
    });
    it('belongs to LIFE pillar (real-world application)', () => {
      expect(SKILL_DEFINITIONS['multi-event-planning'].pillar).toBe('LIFE');
    });
    it('minAge = 11 (abstract reasoning required for UTC coordination)', () => {
      expect(SKILL_DEFINITIONS['multi-event-planning'].minAge).toBe(11);
    });
    it('not accessible to age 10 (pre-formal operational)', () => {
      const skills = getSkillsForAge(10).map(s => s.id);
      expect(skills).not.toContain('multi-event-planning');
    });
    it('accessible to age 11', () => {
      const skills = getSkillsForAge(11).map(s => s.id);
      expect(skills).toContain('multi-event-planning');
    });
  });

  describe('LIFE_TIME_STRATEGY — life design exploration (World 5)', () => {
    it('exists in CLOCK_SKILLS constants', () => {
      expect(CLOCK_SKILLS.LIFE_TIME_STRATEGY).toBe('life-time-strategy');
    });
    it('exists in SKILL_DEFINITIONS', () => {
      expect(SKILL_DEFINITIONS['life-time-strategy']).toBeDefined();
    });
    it('belongs to LIFE pillar (identity + futures thinking)', () => {
      expect(SKILL_DEFINITIONS['life-time-strategy'].pillar).toBe('LIFE');
    });
    it('minAge = 14 (Formal Operational — abstract life design)', () => {
      expect(SKILL_DEFINITIONS['life-time-strategy'].minAge).toBe(14);
    });
    it('not accessible to age 13', () => {
      const skills = getSkillsForAge(13).map(s => s.id);
      expect(skills).not.toContain('life-time-strategy');
    });
    it('accessible to age 14', () => {
      const skills = getSkillsForAge(14).map(s => s.id);
      expect(skills).toContain('life-time-strategy');
    });
  });
});

// ─── EXISTING SKILLS STILL VALID ──────────────────────────────────────────────

describe('Existing Clock Master skills remain in taxonomy', () => {
  const coreSkills = [
    'time-concept',
    'analog-read',
    'digital-read',
    'roman-read',
    'seconds-read',
    'elapsed-time',
    'timezone-convert',
    'dst-awareness',
    'seasonal-predict',
  ];

  coreSkills.forEach(skillId => {
    it(`${skillId} is a valid skill ID`, () => {
      expect(isValidSkillId(skillId)).toBe(true);
    });
    it(`${skillId} has definition`, () => {
      expect(SKILL_DEFINITIONS[skillId]).toBeDefined();
    });
  });
});

// ─── AGE-RANGE COGNITIVE LIMITS ───────────────────────────────────────────────

describe('Skill age ranges respect cognitive development (Piaget §2.1)', () => {
  it('analog-read: accessible from age 3 (preoperational — concrete)', () => {
    expect(SKILL_DEFINITIONS['analog-read'].minAge).toBe(3);
  });

  it('digital-read: min age 5 (requires number literacy)', () => {
    expect(SKILL_DEFINITIONS['digital-read'].minAge).toBe(5);
  });

  it('roman-read: min age 8 (pattern abstraction — concrete operational)', () => {
    expect(SKILL_DEFINITIONS['roman-read'].minAge).toBe(8);
  });

  it('timezone-convert: min age 11 (formal operational — abstract UTC)', () => {
    expect(SKILL_DEFINITIONS['timezone-convert'].minAge).toBe(11);
  });

  it('seasonal-predict: min age 14 (multi-system abstract reasoning)', () => {
    expect(SKILL_DEFINITIONS['seasonal-predict'].minAge).toBe(14);
  });

  it('NO skill has minAge < 3 (platform minimum age)', () => {
    Object.values(SKILL_DEFINITIONS).forEach(skill => {
      expect(skill.minAge).toBeGreaterThanOrEqual(3);
    });
  });

  it('NO skill has maxAge > 17 (platform maximum age)', () => {
    Object.values(SKILL_DEFINITIONS).forEach(skill => {
      expect(skill.maxAge).toBeLessThanOrEqual(17);
    });
  });

  it('Every skill has minAge < maxAge', () => {
    Object.values(SKILL_DEFINITIONS).forEach(skill => {
      expect(skill.minAge).toBeLessThan(skill.maxAge);
    });
  });
});

// ─── PILLAR ASSIGNMENTS ───────────────────────────────────────────────────────

describe('Skill pillar assignments', () => {
  it('LOGIC pillar has clock/time skills', () => {
    const logicSkills = getSkillsByPillar('LOGIC').map(s => s.id);
    expect(logicSkills).toContain('analog-read');
    expect(logicSkills).toContain('duration-reasoning');
    expect(logicSkills).toContain('timezone-convert');
  });

  it('LIFE pillar has language and life strategy skills', () => {
    const lifeSkills = getSkillsByPillar('LIFE').map(s => s.id);
    expect(lifeSkills).toContain('spanish-phrase-understand');
    expect(lifeSkills).toContain('multi-event-planning');
    expect(lifeSkills).toContain('life-time-strategy');
  });

  it('All skills belong to a valid pillar', () => {
    const validPillars = ['LOGIC', 'EQ', 'FIN', 'LIFE', 'TECH', 'CIVIC'];
    Object.values(SKILL_DEFINITIONS).forEach(skill => {
      expect(validPillars).toContain(skill.pillar);
    });
  });
});

// ─── isValidSkillId ───────────────────────────────────────────────────────────

describe('isValidSkillId — taxonomy gate', () => {
  it('returns true for valid skill', () => {
    expect(isValidSkillId('analog-read')).toBe(true);
  });

  it('returns true for new TIME QUEST skills', () => {
    expect(isValidSkillId('duration-reasoning')).toBe(true);
    expect(isValidSkillId('multi-event-planning')).toBe(true);
    expect(isValidSkillId('life-time-strategy')).toBe(true);
  });

  it('returns false for invented skill (not in taxonomy)', () => {
    expect(isValidSkillId('invented-skill-xyz')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isValidSkillId('')).toBe(false);
  });
});

// ─── getSkillsForAge — per age band ──────────────────────────────────────────

describe('getSkillsForAge — age-filtered skill set (MODULE_BIBLE §4)', () => {
  describe('Age 3-5 (Tiny Explorers — Preoperational)', () => {
    it('includes time-concept', () => {
      const ids = getSkillsForAge(4).map(s => s.id);
      expect(ids).toContain('time-concept');
    });
    it('includes analog-read (hands-on clock)', () => {
      const ids = getSkillsForAge(4).map(s => s.id);
      expect(ids).toContain('analog-read');
    });
    it('does NOT include roman-read (abstract — needs age 8)', () => {
      const ids = getSkillsForAge(4).map(s => s.id);
      expect(ids).not.toContain('roman-read');
    });
    it('does NOT include timezone-convert (abstract — needs age 11)', () => {
      const ids = getSkillsForAge(4).map(s => s.id);
      expect(ids).not.toContain('timezone-convert');
    });
    it('does NOT include life-time-strategy (formal — needs age 14)', () => {
      const ids = getSkillsForAge(4).map(s => s.id);
      expect(ids).not.toContain('life-time-strategy');
    });
  });

  describe('Age 8-10 (Young Thinkers — Concrete Operational)', () => {
    it('includes duration-reasoning', () => {
      const ids = getSkillsForAge(9).map(s => s.id);
      expect(ids).toContain('duration-reasoning');
    });
    it('includes roman-read', () => {
      const ids = getSkillsForAge(9).map(s => s.id);
      expect(ids).toContain('roman-read');
    });
    it('does NOT include multi-event-planning (needs age 11)', () => {
      const ids = getSkillsForAge(9).map(s => s.id);
      expect(ids).not.toContain('multi-event-planning');
    });
  });

  describe('Age 11-13 (Preteens — Concrete→Formal)', () => {
    it('includes timezone-convert', () => {
      const ids = getSkillsForAge(12).map(s => s.id);
      expect(ids).toContain('timezone-convert');
    });
    it('includes dst-awareness', () => {
      const ids = getSkillsForAge(12).map(s => s.id);
      expect(ids).toContain('dst-awareness');
    });
    it('includes multi-event-planning', () => {
      const ids = getSkillsForAge(12).map(s => s.id);
      expect(ids).toContain('multi-event-planning');
    });
    it('does NOT include life-time-strategy (needs age 14)', () => {
      const ids = getSkillsForAge(12).map(s => s.id);
      expect(ids).not.toContain('life-time-strategy');
    });
  });

  describe('Age 14-17 (Teens — Formal Operational)', () => {
    it('includes life-time-strategy', () => {
      const ids = getSkillsForAge(15).map(s => s.id);
      expect(ids).toContain('life-time-strategy');
    });
    it('includes seasonal-predict', () => {
      const ids = getSkillsForAge(15).map(s => s.id);
      expect(ids).toContain('seasonal-predict');
    });
    it('still includes all younger-age skills (older can always do younger)', () => {
      const ids = getSkillsForAge(16).map(s => s.id);
      expect(ids).toContain('analog-read'); // age 3+
      expect(ids).toContain('roman-read');  // age 8+
    });
  });
});

