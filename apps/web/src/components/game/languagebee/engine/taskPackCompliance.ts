// @languagebee-mode
/**
 * LanguageBee — task-pack compliance (D14 automated checks). Pure.
 *
 * Every rule here is a "do not ship" gate enforced by content.compliance tests:
 * age/Bloom gate (language domain, D2), working-memory choice limits (§17),
 * no test-style or shaming wording (Commandments 1 & 4), modality per skill,
 * pre-reader safety, required locales, rubric presence, and teacher approval.
 */
import { isValidAgeBand } from '@pequemente/config/ageBands';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import { isLocalizationComplete } from '@pequemente/shared/types/localizedString';
import type { LanguageSkill } from '../types/skillEvidence';
import type { TaskDefinition, TaskPack } from '../types/taskPack';
import { isLanguageBloomAllowedForAge } from './bloom';
import { SKILLS_NOT_APPLICABLE_BY_AGE, VOICE_SKILLS } from './skillProfile';

export interface ComplianceIssue {
  readonly taskId: string;
  readonly rule: string;
  readonly message: string;
}

/** Max on-screen choices per age band (working memory, copilot-instructions §17). */
export const MAX_CHOICES_BY_AGE: Readonly<Record<AgeBand, number>> = {
  '3-5': 3, '6-7': 4, '8-10': 6, '11-13': 7, '14-18': 7,
};

const WRITTEN_SKILLS: readonly LanguageSkill[] = ['writtenProduction', 'writtenInteraction'];

const BANNED_WORDING: readonly RegExp[] = [
  /\b(in)?correct\b/i, /\bwrong\b/i, /\bgame over\b/i,
  /\b(in)?correct[oa]s?\b/i, /\bequivocad[oa]s?\b/i, /\berr[oó]ne[oa]s?\b/i,
];

/** Test-style option labels such as "A) …", "b. …". */
const CHOICE_LABEL = /^\s*[a-d]\s*[).:-]\s/i;

type Rule = (task: TaskDefinition) => string[];

const hasText = (value: string | undefined) => typeof value === 'string' && value.trim().length > 0;

const ids: Rule = (t) => (hasText(t.id) && hasText(t.contentId) && hasText(t.canDoId) ? [] : ['id, contentId and canDoId are required']);

const ageBands: Rule = (t) => {
  if (t.ageBands.length === 0) return ['at least one age band is required'];
  return t.ageBands.filter((b) => !isValidAgeBand(b)).map((b) => `unknown age band ${b}`);
};

const bloom: Rule = (t) => t.ageBands
  .filter((b) => isValidAgeBand(b) && !isLanguageBloomAllowedForAge(t.bloomLevel, b))
  .map((b) => `${t.bloomLevel} is not allowed for ${b}`);

const rubric: Rule = (t) => {
  if (t.responseMode === 'tap') return [];
  const ideas = t.rubric?.keyIdeas ?? [];
  if (ideas.length === 0) return [`${t.responseMode} tasks need a rubric with key ideas`];
  return ideas.some((idea) => idea.accepted.length === 0) ? ['every key idea needs an accepted wording'] : [];
};

const choices: Rule = (t) => {
  if (t.responseMode !== 'tap') return [];
  const options = t.prompt.choices ?? [];
  if (options.length < 2) return ['tap tasks need at least two choices'];
  const limit = Math.min(...t.ageBands.filter(isValidAgeBand).map((b) => MAX_CHOICES_BY_AGE[b]));
  const issues = options.length > limit ? [`${options.length} choices exceed the working-memory limit of ${limit}`] : [];
  return options.some((c) => c.qualityRank <= 1) ? issues : [...issues, 'at least one choice must be a strong response'];
};

function childFacingTexts(t: TaskDefinition): string[] {
  const instruction = Object.values(t.prompt.instruction).filter((v): v is string => typeof v === 'string');
  return [...instruction, t.prompt.text ?? '', ...(t.prompt.choices ?? []).map((c) => c.text)];
}

const wording: Rule = (t) => {
  const banned = childFacingTexts(t).filter((text) => BANNED_WORDING.some((re) => re.test(text)));
  const labelled = (t.prompt.choices ?? []).filter((c) => CHOICE_LABEL.test(c.text));
  return [
    ...banned.map((text) => `test-style or shaming wording: "${text}"`),
    ...labelled.map((c) => `choice "${c.id}" uses a test-style A/B/C/D label`),
  ];
};

const modality: Rule = (t) => {
  if (VOICE_SKILLS.includes(t.skill) && t.responseMode !== 'voice') return [`${t.skill} tasks must use voice responses`];
  if (WRITTEN_SKILLS.includes(t.skill) && t.responseMode !== 'text') return [`${t.skill} tasks must use text responses`];
  return [];
};

const preReaders: Rule = (t) => {
  const bands = t.ageBands.filter((b) => (SKILLS_NOT_APPLICABLE_BY_AGE[b] ?? []).length > 0);
  return bands.flatMap((b) => {
    const blockedSkill = SKILLS_NOT_APPLICABLE_BY_AGE[b]?.includes(t.skill);
    const needsReading = t.responseMode === 'text' || hasText(t.prompt.text);
    return blockedSkill || needsReading ? [`task requires reading/writing, which does not apply for ${b}`] : [];
  });
};

const locales: Rule = (t) => (isLocalizationComplete(t.prompt.instruction) ? [] : ['instruction is missing a required locale']);

const approval: Rule = (t) => {
  if (t.approval.status !== 'approved') return [];
  const ok = hasText(t.approval.reviewerId) && !Number.isNaN(Date.parse(t.approval.approvedAtIso ?? ''));
  return ok ? [] : ['approved tasks need a reviewerId and approvedAtIso'];
};

const TASK_RULES: Readonly<Record<string, Rule>> = {
  ids, ageBands, bloom, rubric, choices, wording, modality, preReaders, locales, approval,
};

function packIssues(pack: TaskPack): ComplianceIssue[] {
  const issues: ComplianceIssue[] = [];
  if (!Number.isInteger(pack.version) || pack.version < 1) {
    issues.push({ taskId: '*', rule: 'pack', message: 'version must be a positive integer' });
  }
  const seen = new Set<string>();
  for (const task of pack.tasks) {
    if (seen.has(task.id)) issues.push({ taskId: task.id, rule: 'pack', message: 'duplicate task id' });
    seen.add(task.id);
  }
  return issues;
}

export function validateTaskPack(pack: TaskPack): ComplianceIssue[] {
  const taskIssues = pack.tasks.flatMap((task) =>
    Object.entries(TASK_RULES).flatMap(([rule, check]) =>
      check(task).map((message) => ({ taskId: task.id, rule, message }))));
  return [...packIssues(pack), ...taskIssues];
}

/** Only teacher-approved tasks are ever served to children. */
export function servableTasks(pack: TaskPack): TaskDefinition[] {
  return pack.tasks.filter((task) => task.approval.status === 'approved');
}
