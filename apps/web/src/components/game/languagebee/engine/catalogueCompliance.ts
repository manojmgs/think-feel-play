// @languagebee-mode
/**
 * LanguageBee — compliance for the can-do catalogue and the cast (C2/C4). Pure.
 */
import { isValidAgeBand } from '@pequemente/config/ageBands';
import { GUIDE_CHARACTER_ID, type CanDoCatalogue, type CanDoStatement, type Cast } from '../types/contentCatalogue';
import {
  duplicateIds,
  hasText,
  missingLocales,
  supportLocalesFor,
  type ComplianceIssue,
} from './complianceCommon';

type StatementRule = (s: CanDoStatement, catalogue: CanDoCatalogue, locales: readonly string[]) => string[];

const idFormat: StatementRule = (s, catalogue) => {
  const prefix = `${catalogue.targetLanguage}.${s.level.toLowerCase()}.${s.skill}.`;
  return s.id.startsWith(prefix) && s.id.length > prefix.length ? [] : [`id must start with "${prefix}" plus a slug`];
};

const statementAges: StatementRule = (s) => {
  if (s.ageBands.length === 0) return ['at least one age band is required'];
  return s.ageBands.filter((b) => !isValidAgeBand(b)).map((b) => `unknown age band ${b}`);
};

const statementTexts: StatementRule = (s, catalogue, locales) => [
  ...(hasText(s.childTarget) ? [] : ['childTarget is required']),
  ...(hasText(s.cefrScale) ? [] : ['cefrScale reference is required']),
  ...missingLocales(s.childSupport, supportLocalesFor(catalogue.targetLanguage, locales)).map((l) => `childSupport missing ${l}`),
  ...missingLocales(s.parent, locales).map((l) => `parent missing ${l}`),
];

const STATEMENT_RULES: Readonly<Record<string, StatementRule>> = { idFormat, statementAges, statementTexts };

export function validateCanDoCatalogue(catalogue: CanDoCatalogue, supportLocales: readonly string[]): ComplianceIssue[] {
  const container: ComplianceIssue[] = [];
  if (!Number.isInteger(catalogue.version) || catalogue.version < 1) {
    container.push({ taskId: '*', rule: 'catalogue', message: 'version must be a positive integer' });
  }
  for (const id of duplicateIds(catalogue.statements.map((s) => s.id))) {
    container.push({ taskId: id, rule: 'catalogue', message: 'duplicate can-do id' });
  }
  const statementIssues = catalogue.statements.flatMap((s) =>
    Object.entries(STATEMENT_RULES).flatMap(([rule, check]) =>
      check(s, catalogue, supportLocales).map((message) => ({ taskId: s.id, rule, message }))));
  return [...container, ...statementIssues];
}

export function validateCast(cast: Cast): ComplianceIssue[] {
  const issues: ComplianceIssue[] = [];
  const add = (taskId: string, message: string) => issues.push({ taskId, rule: 'cast', message });
  if (!hasText(cast.variety)) add('*', 'variety is required');
  if (!cast.members.some((m) => m.id === GUIDE_CHARACTER_ID)) add('*', `the guide "${GUIDE_CHARACTER_ID}" must be in the cast`);
  for (const id of duplicateIds(cast.members.map((m) => m.id))) add(id, 'duplicate cast member id');
  for (const m of cast.members) {
    if (![m.id, m.name, m.role, m.personality].every(hasText)) add(m.id || '?', 'id, name, role and personality are required');
  }
  return issues;
}
