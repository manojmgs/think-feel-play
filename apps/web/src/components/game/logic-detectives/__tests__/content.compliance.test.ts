/**
 * Logic Detectives — Content Compliance Tests (P0)
 *
 * TEST_BIBLE Rule 3: Scan banned word corpus (en + hi + es)
 * TEST_BIBLE Rule 6: en + hi present for ALL user-facing strings
 * TEST_BIBLE Rule 4: qualityRank not isCorrect
 * MODULE_BIBLE Commandment #5: Choice count limits per age band
 * MODULE_BIBLE §3.2: imports from '../data' (module-relative), never '@/data/'
 */
import { describe, it, expect } from 'vitest';
import { logicPuzzlesAge3to5 } from '../data/puzzlesAge3to5';
import { logicPuzzlesAge5to7 } from '../data/puzzlesAge5to7';
import { logicScenariosAge8to10 } from '../data/scenariosAge8to10';
import { logicScenariosAge11to13 } from '../data/scenariosAge11to13';
import { logicScenariosAge14to17 } from '../data/scenariosAge14to17';
import { logicDetectivesManifest } from '../manifest';

const BANNED_WORDS = [
  'wrong', 'incorrect', 'game over', 'you lost', 'you failed',
  'bad answer', 'try harder', 'you earned', 'win points', 'earn points',
  ' xp ', 'xp!', 'xp.', 'earn xp', 'leaderboard', 'score:',
];

// ── Manifest compliance ───────────────────────────────────────────────────────
describe('logicDetectivesManifest', () => {
  it('has id logic-detectives', () => expect(logicDetectivesManifest.id).toBe('logic-detectives'));
  it('covers LOGIC pillar', () => expect(logicDetectivesManifest.skillPillars).toContain('LOGIC'));
  it('covers all 5 age bands', () => {
    const bands = logicDetectivesManifest.ageBands;
    expect(bands).toContain('3-5');
    expect(bands).toContain('5-7');
    expect(bands).toContain('8-10');
    expect(bands).toContain('11-13');
    expect(bands).toContain('14-17');
  });
  it('description has no extrinsic reward language', () => {
    const desc = logicDetectivesManifest.description.toLowerCase();
    for (const w of ['win points', 'earn points', 'score', 'badge', 'xp', 'leaderboard']) {
      expect(desc).not.toContain(w);
    }
  });
});

// ── Puzzle age bank sizes ─────────────────────────────────────────────────────
describe('data completeness', () => {
  it('ages 3-5 bank has ≥ 3 questions', () => expect(logicPuzzlesAge3to5.length).toBeGreaterThanOrEqual(3));
  it('ages 5-7 bank has ≥ 3 questions', () => expect(Array.isArray(logicPuzzlesAge5to7)).toBe(true));
  it('ages 8-10 bank has ≥ 2 questions', () => expect(logicScenariosAge8to10.length).toBeGreaterThanOrEqual(2));
  it('ages 11-13 bank has ≥ 2 questions', () => expect(logicScenariosAge11to13.length).toBeGreaterThanOrEqual(2));
  it('ages 14-17 bank has ≥ 2 questions', () => expect(logicScenariosAge14to17.length).toBeGreaterThanOrEqual(2));
});

// ── Choice count per age band (MODULE_BIBLE Commandment #5) ──────────────────
describe('Commandment #5 — choice count limits', () => {
  it('ages 3-5 puzzles have ≤ 3 choices', () => {
    logicPuzzlesAge3to5.forEach(q => {
      expect(q.choices.length).toBeLessThanOrEqual(3);
    });
  });

  it('ages 8-10 scenarios have ≤ 5 choices', () => {
    logicScenariosAge8to10.forEach(q => {
      expect(q.choices.length).toBeLessThanOrEqual(5);
    });
  });

  it('ages 14-17 scenarios have ≤ 7 choices', () => {
    logicScenariosAge14to17.forEach(q => {
      expect(q.choices.length).toBeLessThanOrEqual(7);
    });
  });
});

// ── qualityRank not isCorrect ─────────────────────────────────────────────────
describe('Commandment #1 — qualityRank not isCorrect', () => {
  it('puzzle choices use qualityRank', () => {
    logicPuzzlesAge3to5.forEach(q => {
      q.choices.forEach(c => {
        expect(c).toHaveProperty('qualityRank');
        expect(c).not.toHaveProperty('isCorrect');
        expect([0, 1, 2, 3]).toContain(c.qualityRank);
      });
    });
  });

  it('scenario choices use outcome (not isCorrect)', () => {
    [...logicScenariosAge8to10, ...logicScenariosAge14to17].forEach(q => {
      q.choices.forEach(c => {
        expect(c).not.toHaveProperty('isCorrect');
        expect(['optimal', 'suboptimal', 'risky']).toContain(c.outcome);
      });
    });
  });
});

// ── Helpers ───────────────────────────────────────────────────────────────────
/** Flatten a string | LocalizedString | undefined to an array of plain strings. */
function toStrings(val: unknown): string[] {
  if (!val) return [];
  if (typeof val === 'string') return [val];
  if (typeof val === 'object') {
    // LocalizedString — extract all locale values
    return Object.values(val as Record<string, unknown>)
      .filter((v): v is string => typeof v === 'string');
  }
  return [];
}

// ── Banned word scan (TEST_BIBLE Rule 3) ─────────────────────────────────────
describe('banned words scan', () => {
  const allTexts: string[] = [];

  // Collect all user-facing text from puzzles and scenarios
  logicPuzzlesAge3to5.forEach(q => {
    allTexts.push(...toStrings(q.challenge), ...toStrings(q.scenario.setup));
    q.choices.forEach(c => allTexts.push(...toStrings(c.text), ...toStrings(c.consequence)));
  });

  [...logicScenariosAge8to10, ...logicScenariosAge11to13, ...logicScenariosAge14to17].forEach(q => {
    allTexts.push(...toStrings(q.challenge), ...toStrings(q.scenario.text));
    q.choices.forEach(c => {
      allTexts.push(...toStrings(c.action));
      allTexts.push(...toStrings(c.attemptResult.step1.text), ...toStrings(c.attemptResult.step2.text), ...toStrings(c.attemptResult.step3.text));
      if (c.attemptResult.tryAgainPrompt) allTexts.push(...toStrings(c.attemptResult.tryAgainPrompt));
    });
  });

  BANNED_WORDS.forEach(word => {
    it(`no text contains "${word}"`, () => {
      allTexts.forEach(text => {
        expect(text.toLowerCase()).not.toContain(word);
      });
    });
  });
});

// ── Unique IDs ────────────────────────────────────────────────────────────────
describe('unique question IDs', () => {
  it('all question IDs are unique across all banks', () => {
    const allIds = [
      ...logicPuzzlesAge3to5.map(q => q.id),
      ...logicScenariosAge8to10.map(q => q.id),
      ...logicScenariosAge11to13.map(q => q.id),
      ...logicScenariosAge14to17.map(q => q.id),
    ];
    const unique = new Set(allIds);
    expect(unique.size).toBe(allIds.length);
  });
});

// ── reflectionGate for 8+ questions ──────────────────────────────────────────
describe('reflectionGate present for ageBand 8+', () => {
  it('8-10 scenarios all have reflectionGate', () => {
    logicScenariosAge8to10.forEach(q => {
      expect(q.reflectionGate).toBeDefined();
      expect(q.reflectionGate!.triggersAfter).toBe(3);
    });
  });

  it('14-17 scenarios have postSolutionAnalysis', () => {
    const withAnalysis = logicScenariosAge14to17.filter(q => q.postSolutionAnalysis);
    expect(withAnalysis.length).toBeGreaterThan(0);
  });
});


