/**
 * Legacy Question Adapters — Phase 1
 *
 * Converts legacy question formats to canonical QuestionDefinition.
 * Three source formats:
 *
 *   1. Question (basic ThinkFeel) → isCorrect: boolean
 *   2. ConsequenceQuestion        → helpfulness: 1-5
 *   3. ScenarioQuestion           → outcome: optimal|suboptimal|risky
 *
 * Target: QuestionDefinition (qualityRank: 0 = best)
 *
 * These adapters run ONCE at bootstrap to seed the ContentRegistry.
 */

import type { QuestionDefinition, AgeBand, DifficultyLevel, SkillPillar } from '@pequemente/content';

// ── Legacy type imports (from apps/web data) ──

import type { Question } from '@/data/questions';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';

// ── Skill → Pillar mapping ──

const SKILL_TO_PILLAR: Record<string, SkillPillar> = {
  emotion: 'EQ',
  empathy: 'EQ',
  'self-regulation': 'EQ',
  logic: 'LOGIC',
  'problem-solving': 'LOGIC',
  'cause-effect': 'LOGIC',
  'critical-thinking': 'LOGIC',
  math: 'LOGIC',
  science: 'TECH',
  language: 'LIFE',
  creativity: 'LIFE',
};

const SKILL_TO_SUBSKILL: Record<string, string> = {
  emotion: 'eq.emotion-awareness',
  empathy: 'eq.empathy',
  'self-regulation': 'eq.self-regulation',
  logic: 'logic.reasoning',
  'problem-solving': 'logic.problem-solving',
  'cause-effect': 'logic.cause-effect',
  'critical-thinking': 'logic.critical-thinking',
  math: 'logic.math',
  science: 'tech.science',
  language: 'life.language',
  creativity: 'life.creativity',
};

function toPillar(skill: string): SkillPillar {
  return SKILL_TO_PILLAR[skill] ?? 'EQ';
}

function toSubSkillId(skill: string, subSkill?: string): string {
  if (subSkill) return subSkill;
  return SKILL_TO_SUBSKILL[skill] ?? `eq.${skill}`;
}

function toAgeBand(ageGroup?: string): AgeBand {
  if (!ageGroup) return '8-10';
  const map: Record<string, AgeBand> = {
    '3-5': '3-5', '5-7': '6-7', '6-7': '6-7', '8-10': '8-10',
    '11-13': '11-13', '14-17': '14-18', '14-18': '14-18',
    '8-12': '8-10', '12-15': '11-13',
    'college': '14-18',
  };
  return map[ageGroup] ?? '8-10';
}

function toDifficulty(d: string): DifficultyLevel {
  const map: Record<string, DifficultyLevel> = {
    easy: 'easy', medium: 'medium', hard: 'hard', expert: 'expert',
  };
  return map[d] ?? 'easy';
}

const NOW = Date.now();

/** Extract English string from LocalizedString, TextContent, or plain string */
function ls(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && 'en' in (val as object)) return String((val as Record<string, unknown>)['en'] ?? '');
  return String(val);
}

// ═══════════════════════════════════════════════
// 1. Basic Question → QuestionDefinition
// ═══════════════════════════════════════════════

export function convertBasicQuestion(q: Question): QuestionDefinition {
  // Sort options: correct first (qualityRank 0), then incorrect (qualityRank 1+)
  const sorted = [...q.options].sort((a, b) => (a.isCorrect === b.isCorrect ? 0 : a.isCorrect ? -1 : 1));

  return {
    id: q.id,
    version: q.version ?? 1,
    source: 'static',
    pillar: toPillar(q.skill),
    subSkillId: toSubSkillId(q.skill, q.subSkills?.[0]),
    ageBand: toAgeBand(q.ageGroup),
    difficulty: toDifficulty(q.difficulty),
    questionType: 'consequence',
    scenario: {
      title: q.question,
      description: q.story,
      imageUrl: q.imageUrl,
    },
    choices: sorted.map((opt, idx) => ({
      id: `${q.id}-opt-${idx}`,
      action: `${opt.emoji} ${opt.text}`,
      consequence: {
        immediate: opt.feedback,
        longTermHint: opt.wrongReason,
      },
      qualityRank: opt.isCorrect ? 0 : idx,
    })),
    reflection: undefined,
    tags: [],
    createdBy: 'legacy-import',
    createdAt: NOW,
  };
}

// ═══════════════════════════════════════════════
// 2. ConsequenceQuestion → QuestionDefinition
// ═══════════════════════════════════════════════

export function convertConsequenceQuestion(q: ConsequenceQuestion): QuestionDefinition {
  // Convert helpfulness (1-5, 5=best) → qualityRank (0=best)
  // helpfulness 5 → rank 0, helpfulness 1 → rank 4
  const sorted = [...q.choices].sort((a, b) => b.helpfulness - a.helpfulness);

  return {
    id: q.id,
    version: 1,
    source: q.source === 'teacher' ? 'teacher' : 'static',
    pillar: toPillar(q.skill),
    subSkillId: toSubSkillId(q.skill, q.subSkill),
    ageBand: toAgeBand(q.ageGroup),
    difficulty: toDifficulty(q.difficulty),
    questionType: 'consequence',
    scenario: {
      title: ls(q.challenge),
      description: ls(q.scenario.setup),
      characterName: q.scenario.character,
    },
    choices: sorted.map((c, _idx) => ({
      id: c.id,
      action: c.emoji ? `${c.emoji} ${ls(c.action)}` : ls(c.action),
      consequence: {
        immediate: ls(c.consequence.immediate),
        longTermHint: ls(c.consequence.longTermHint),
      },
      qualityRank: 5 - c.helpfulness, // 5→0, 4→1, 3→2, 2→3, 1→4
    })),
    reflection: q.reflection
      ? { prompt: ls(q.reflection.prompt) }
      : undefined,
    tags: q.tags ?? [],
    createdBy: q.creatorId ?? 'legacy-import',
    createdAt: NOW,
  };
}

// ═══════════════════════════════════════════════
// 3. ScenarioQuestion → QuestionDefinition
// ═══════════════════════════════════════════════

const OUTCOME_TO_RANK: Record<string, number> = {
  optimal: 0,
  suboptimal: 1,
  risky: 2,
};

export function convertScenarioQuestion(q: ScenarioQuestion): QuestionDefinition {
  const primaryDomain = q.domain?.primary ?? 'critical-thinking';

  // Map scenario ageBand ('8-12', '12-15') to canonical AgeBand
  const ageBand = toAgeBand(q.ageBand);

  const sorted = [...q.choices].sort(
    (a, b) => (OUTCOME_TO_RANK[a.outcome] ?? 2) - (OUTCOME_TO_RANK[b.outcome] ?? 2),
  );

  return {
    id: q.id,
    version: 1,
    source: 'static',
    pillar: toPillar(primaryDomain),
    subSkillId: toSubSkillId(primaryDomain),
    ageBand,
    difficulty: toDifficulty(q.difficulty),
    questionType: 'scenario',
    scenario: {
      title: ls(q.challenge),
      description: ls(q.scenario.text),
    },
    choices: sorted.map((c) => ({
      id: c.id,
      action: c.emoji ? `${c.emoji} ${ls(c.action)}` : ls(c.action),
      consequence: {
        immediate: ls(c.attemptResult.step1.text),
        longTermHint: ls(c.attemptResult.step3?.text),
      },
      qualityRank: OUTCOME_TO_RANK[c.outcome] ?? 2,
    })),
    tags: [],
    createdBy: 'legacy-import',
    createdAt: NOW,
  };
}

// ═══════════════════════════════════════════════
// Batch converters
// ═══════════════════════════════════════════════

export function convertBasicQuestions(questions: readonly Question[]): QuestionDefinition[] {
  return questions.map(convertBasicQuestion);
}

export function convertConsequenceQuestions(questions: readonly ConsequenceQuestion[]): QuestionDefinition[] {
  return questions.map(convertConsequenceQuestion);
}

export function convertScenarioQuestions(questions: readonly ScenarioQuestion[]): QuestionDefinition[] {
  return questions.map(convertScenarioQuestion);
}

