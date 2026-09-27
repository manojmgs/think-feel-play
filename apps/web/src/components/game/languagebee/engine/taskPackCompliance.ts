// @languagebee-mode
/**
 * LanguageBee — task-pack compliance (D14, C3–C5). Pure.
 *
 * Every rule here is a "do not ship" gate enforced by content compliance tests:
 * age/Bloom gate (language domain, D2), working-memory choice limits (§17),
 * no test-style or shaming wording (Commandments 1 & 4), modality per skill,
 * pre-reader safety, instruction templates, support-language coverage,
 * listening scripts and cast, can-do links, rubric presence, teacher approval.
 */
import { isValidAgeBand } from '@pequemente/config/ageBands';
import type { AgeBand, CEFRLevel } from '@pequemente/shared/types/languagebee';
import type { MeaningReference } from '@pequemente/shared/ports/IMeaningCheckPort';
import type { LanguageSkill } from '../types/skillEvidence';
import type { AudioLine, TaskDefinition, TaskPack } from '../types/taskPack';
import { isSupportLanguageRubric } from '../types/taskRubric';
import { isLanguageBloomAllowedForAge } from './bloom';
import { SKILLS_NOT_APPLICABLE_BY_AGE, VOICE_SKILLS } from './skillProfile';
import { scriptWordCount } from './audioAsset';
import {
  duplicateIds,
  hasText,
  missingLocales,
  supportLocalesFor,
  type ComplianceIssue,
  type ContentComplianceContext,
} from './complianceCommon';

export type { ComplianceIssue, ContentComplianceContext } from './complianceCommon';

/** Max on-screen choices per age band (working memory, copilot-instructions §17). */
export const MAX_CHOICES_BY_AGE: Readonly<Record<AgeBand, number>> = {
  '3-5': 3, '6-7': 4, '8-10': 6, '11-13': 7, '14-18': 7,
};

/** Max spoken words in one listening prompt script, per level (provisional; teacher-calibrated). */
export const MAX_SCRIPT_WORDS_BY_LEVEL: Readonly<Record<CEFRLevel, number>> = {
  A1: 30, A2: 50, B1: 90, B2: 150, C1: 250, C2: 400,
};

const WRITTEN_SKILLS: readonly LanguageSkill[] = ['writtenProduction', 'writtenInteraction'];
const MEDIATION_SKILLS: readonly LanguageSkill[] = ['mediatingTexts', 'mediatingCommunication'];

const BANNED_WORDING: readonly RegExp[] = [
  /\b(in)?correct\b/i, /\bwrong\b/i, /\bgame over\b/i,
  /\b(in)?correct[oa]s?\b/i, /\bequivocad[oa]s?\b/i, /\berr[oó]ne[oa]s?\b/i,
];

/** Test-style option labels such as "A) …", "b. …". */
const CHOICE_LABEL = /^\s*[a-d]\s*[).:-]\s/i;

type Rule = (task: TaskDefinition, pack: TaskPack, ctx: ContentComplianceContext) => string[];

const childLocales = (pack: TaskPack, ctx: ContentComplianceContext) =>
  supportLocalesFor(pack.targetLanguage, ctx.supportLocales);

const ids: Rule = (t) =>
  ([t.id, t.contentId, t.canDoId, t.topic].every(hasText) ? [] : ['id, contentId, canDoId and topic are required']);

const ageBands: Rule = (t) => {
  if (t.ageBands.length === 0) return ['at least one age band is required'];
  return t.ageBands.filter((b) => !isValidAgeBand(b)).map((b) => `unknown age band ${b}`);
};

const bloom: Rule = (t) => t.ageBands
  .filter((b) => isValidAgeBand(b) && !isLanguageBloomAllowedForAge(t.bloomLevel, b))
  .map((b) => `${t.bloomLevel} is not allowed for ${b}`);

const canDo: Rule = (t, _pack, ctx) => {
  const statement = ctx.canDo.statements.find((s) => s.id === t.canDoId);
  if (!statement) return [`unknown canDoId ${t.canDoId}`];
  const issues = statement.skill === t.skill && statement.level === t.level ? [] : ['canDoId skill/level must match the task'];
  const outside = t.ageBands.filter((b) => !statement.ageBands.includes(b));
  return outside.length ? [...issues, `can-do does not cover age bands ${outside.join(', ')}`] : issues;
};

const instruction: Rule = (t, pack, ctx) => {
  const template = ctx.instructionTemplates[t.prompt.instructionKey];
  if (!template) return [`unknown instruction template ${t.prompt.instructionKey}`];
  const issues = template.responseModes.includes(t.responseMode) ? [] : [`template does not fit ${t.responseMode} responses`];
  if (!t.prompt.situation) return issues;
  return [...issues, ...missingLocales(t.prompt.situation, childLocales(pack, ctx)).map((l) => `situation missing ${l}`)];
};

const ideasComplete = (ideas: readonly MeaningReference[] | undefined) =>
  (ideas?.length ?? 0) > 0 && (ideas ?? []).every((idea) => idea.accepted.some(hasText));

const rubric: Rule = (t, pack, ctx) => {
  if (t.responseMode === 'tap') return [];
  if (!t.rubric) return [`${t.responseMode} tasks need a rubric`];
  if (!isSupportLanguageRubric(t.rubric)) {
    return ideasComplete(t.rubric.keyIdeas) ? [] : ['rubric needs key ideas with accepted wordings'];
  }
  const byLanguage = t.rubric.keyIdeasByLanguage;
  const issues = MEDIATION_SKILLS.includes(t.skill) ? [] : ['support-language answers are only for mediation tasks'];
  const missing = childLocales(pack, ctx).filter((l) => !ideasComplete(byLanguage[l]));
  return [...issues, ...missing.map((l) => `support-language rubric missing ${l}`)];
};

const choices: Rule = (t) => {
  if (t.responseMode !== 'tap') return [];
  const options = t.prompt.choices ?? [];
  if (options.length < 2) return ['tap tasks need at least two choices'];
  const limit = Math.min(...t.ageBands.filter(isValidAgeBand).map((b) => MAX_CHOICES_BY_AGE[b]));
  const issues = options.length > limit ? [`${options.length} choices exceed the working-memory limit of ${limit}`] : [];
  return options.some((c) => c.qualityRank <= 1) ? issues : [...issues, 'at least one choice must be a strong response'];
};

function allScripts(t: TaskDefinition): AudioLine[] {
  return [...(t.prompt.audioScript ?? []), ...(t.prompt.choices ?? []).flatMap((c) => c.audioScript ?? [])];
}

function childFacingTexts(t: TaskDefinition): string[] {
  const situation = Object.values(t.prompt.situation ?? {}).filter((v): v is string => typeof v === 'string');
  const choiceTexts = (t.prompt.choices ?? []).map((c) => c.text);
  return [...situation, t.prompt.text ?? '', ...choiceTexts, ...allScripts(t).map((line) => line.text)];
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

const preReaders: Rule = (t) => t.ageBands
  .filter((b) => (SKILLS_NOT_APPLICABLE_BY_AGE[b] ?? []).length > 0)
  .flatMap((b) => {
    const blockedSkill = SKILLS_NOT_APPLICABLE_BY_AGE[b]?.includes(t.skill);
    const needsReading = t.responseMode === 'text' || hasText(t.prompt.text);
    return blockedSkill || needsReading ? [`task requires reading/writing, which does not apply for ${b}`] : [];
  });

const audio: Rule = (t, _pack, ctx) => {
  const script = t.prompt.audioScript ?? [];
  const issues = t.skill === 'listening' && script.length === 0 ? ['listening tasks need an audio script'] : [];
  const castIds = new Set(ctx.cast.members.map((m) => m.id));
  const lines = allScripts(t);
  const unknown = [...new Set(lines.filter((l) => !castIds.has(l.speakerId)).map((l) => l.speakerId))];
  const empty = lines.some((l) => !hasText(l.text)) ? ['audio lines need text'] : [];
  const limit = MAX_SCRIPT_WORDS_BY_LEVEL[t.level];
  const tooLong = scriptWordCount(script) > limit ? [`audio script exceeds ${limit} words for ${t.level}`] : [];
  return [...issues, ...unknown.map((id) => `unknown speaker ${id}`), ...empty, ...tooLong];
};

const approval: Rule = (t) => {
  if (t.approval.status !== 'approved') return [];
  const ok = hasText(t.approval.reviewerId) && !Number.isNaN(Date.parse(t.approval.approvedAtIso ?? ''));
  return ok ? [] : ['approved tasks need a reviewerId and approvedAtIso'];
};

const TASK_RULES: Readonly<Record<string, Rule>> = {
  ids, ageBands, bloom, canDo, instruction, rubric, choices, wording, modality, preReaders, audio, approval,
};

function packIssues(pack: TaskPack, ctx: ContentComplianceContext): ComplianceIssue[] {
  const issue = (message: string, taskId = '*'): ComplianceIssue => ({ taskId, rule: 'pack', message });
  const issues: ComplianceIssue[] = [];
  if (!Number.isInteger(pack.version) || pack.version < 1) issues.push(issue('version must be a positive integer'));
  if (ctx.canDo.targetLanguage !== pack.targetLanguage) issues.push(issue('can-do catalogue is for another target language'));
  if (ctx.cast.targetLanguage !== pack.targetLanguage) issues.push(issue('cast is for another target language'));
  if (ctx.cast.variety !== pack.variety) issues.push(issue('pack variety must match the cast variety'));
  for (const id of duplicateIds(pack.tasks.map((t) => t.id))) issues.push(issue('duplicate task id', id));
  return issues;
}

export function validateTaskPack(pack: TaskPack, ctx: ContentComplianceContext): ComplianceIssue[] {
  const taskIssues = pack.tasks.flatMap((task) =>
    Object.entries(TASK_RULES).flatMap(([rule, check]) =>
      check(task, pack, ctx).map((message) => ({ taskId: task.id, rule, message }))));
  return [...packIssues(pack, ctx), ...taskIssues];
}

/** Approved tasks only; drafts are included only for development builds (C5). */
export function servableTasks(pack: TaskPack, options: { readonly includeDrafts?: boolean } = {}): TaskDefinition[] {
  return pack.tasks.filter((task) => task.approval.status === 'approved' || options.includeDrafts === true);
}
