/**
 * Logic Detectives — Question Data Index
 *
 * ALL logic-detectives content lives here (MODULE_BIBLE §3.2 — NON-NEGOTIABLE).
 * NEVER import logic-detective question data from apps/web/src/data/
 *
 * Three question families:
 *  - LogicPuzzleQuestion  (ages 3-7)  — concrete: sorting, patterns, sequencing, cause-effect
 *  - ScenarioQuestion     (ages 8-17) — 3-step anti-guessing decision chains
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * GOLDEN RULE: 5 questions per sub-skill per eligible age band (April 2026)
 * @see SUBSKILL_COVERAGE_REQUIREMENT in engine/levelAgeGating.ts
 * @see copilot-instructions.md §CONTENT_COVERAGE_GOLDEN_RULE
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Reference architecture: time-quest/worlds/worldDefinitions.ts (self-contained)
 */
import type { ScenarioQuestion } from '../types/core';
import type { LogicPuzzleQuestion } from '../types/core';
import { SUBSKILL_COVERAGE_REQUIREMENT, COVERAGE_MIN_PER_BAND } from '../engine/levelAgeGating';
// ── Re-export coverage constants ──────────────────────────────────────────────
export { SUBSKILL_COVERAGE_REQUIREMENT, COVERAGE_MIN_PER_BAND };
// ── Age-band exports ──────────────────────────────────────────────────────────
export { logicPuzzlesAge3to5 } from './puzzlesAge3to5';
export { logicPuzzlesAge5to7 } from './puzzlesAge5to7';
export { logicScenariosAge8to10 } from './scenariosAge8to10';
export { logicScenariosAge11to13 } from './scenariosAge11to13';
export { logicScenariosAge14to17 } from './scenariosAge14to17';
// Advanced 14-17 content: LOGIC_STRATEGIC Set 0 completions + LOGIC_DEDUCTIVE Set 1 starts
export { logicStrategicAdvanced, logicDeductiveAdvanced } from './scenarios14to17_advanced';
// ── Sub-skill dedicated file exports (one file per sub-skill) ─────────────────
export { logicSortingQuestions } from './sortingQuestions';
export { logicSequencingQuestions } from './sequencingQuestions';
export { logicPerspectiveShiftQuestions } from './perspectiveShiftQuestions';
export { logicConditionalPuzzles, logicConditionalScenarios } from './conditionalQuestions';
export { logicInductiveQuestions } from './inductiveQuestions';
export { logicHypothesisQuestions } from './hypothesisQuestions';
export { logicSystemsQuestions } from './systemsThinkingQuestions';
export { logicMetacognitionQuestions } from './metacognitionQuestions';
export { logicFormalLogicQuestions } from './formalLogicQuestions';
export { logicArgumentationQuestions } from './argumentationQuestions';
export { logicDeductiveQuestions, logicCriticalThinkingQuestions, logicStrategicQuestions } from './advancedReasoningQuestions';
// ── Question Set Definitions (§27 Question Set Management) ────────────────────
export { QUESTION_SET_DEFINITIONS, getCompleteSets, getSetCoverageAudit } from './sets/index';
import { logicPuzzlesAge3to5 } from './puzzlesAge3to5';
import { logicPuzzlesAge5to7 } from './puzzlesAge5to7';
import { logicScenariosAge8to10 } from './scenariosAge8to10';
import { logicScenariosAge11to13 } from './scenariosAge11to13';
import { logicScenariosAge14to17 } from './scenariosAge14to17';
import { logicStrategicAdvanced, logicDeductiveAdvanced } from './scenarios14to17_advanced';
import { logicSortingQuestions } from './sortingQuestions';
import { logicSequencingQuestions } from './sequencingQuestions';
import { logicPerspectiveShiftQuestions } from './perspectiveShiftQuestions';
import { logicConditionalPuzzles, logicConditionalScenarios } from './conditionalQuestions';
import { logicInductiveQuestions } from './inductiveQuestions';
import { logicHypothesisQuestions } from './hypothesisQuestions';
import { logicSystemsQuestions } from './systemsThinkingQuestions';
import { logicMetacognitionQuestions } from './metacognitionQuestions';
import { logicFormalLogicQuestions } from './formalLogicQuestions';
import { logicArgumentationQuestions } from './argumentationQuestions';
import { logicDeductiveQuestions, logicCriticalThinkingQuestions, logicStrategicQuestions } from './advancedReasoningQuestions';
// ── Combined pools ────────────────────────────────────────────────────────────
export const allLogicPuzzles: LogicPuzzleQuestion[] = [
    ...logicPuzzlesAge3to5,
    ...logicSortingQuestions,
    ...logicSequencingQuestions,
    ...logicConditionalPuzzles,
    ...logicPuzzlesAge5to7,
];
export const allLogicScenarios: ScenarioQuestion[] = [
    ...logicScenariosAge8to10,
    ...logicScenariosAge11to13,
    ...logicScenariosAge14to17,
    ...logicStrategicAdvanced, // LOGIC_STRATEGIC Set 0 Q2-Q5 (ld-strat-1215-002..005)
    ...logicDeductiveAdvanced, // LOGIC_DEDUCTIVE Set 1 Q2-Q3 (ld-ded-1517-002..003)
    ...logicPerspectiveShiftQuestions,
    ...logicConditionalScenarios,
    ...logicInductiveQuestions,
    ...logicHypothesisQuestions,
    ...logicSystemsQuestions,
    ...logicMetacognitionQuestions,
    ...logicFormalLogicQuestions,
    ...logicArgumentationQuestions,
    ...logicDeductiveQuestions,
    ...logicCriticalThinkingQuestions,
    ...logicStrategicQuestions,
];
export const allLogicDetectiveQuestions = [
    ...allLogicPuzzles,
    ...allLogicScenarios,
];
// ── Filter helper ─────────────────────────────────────────────────────────────
export function getLogicQuestions(options?: {
    ageBand?: string;
    subSkill?: string;
    difficulty?: string;
    count?: number;
}): ScenarioQuestion[] {
    let filtered = [...allLogicScenarios];
    if (options?.ageBand) {
        const band = options.ageBand;
        const ageBandMap: Record<string, string> = {
            '8-10': '8-12', '11-13': '8-12', '14-18': '12-15',
        };
        // Note: '15-17' data ageBand also stored as '12-15' to match SCENARIO_BAND_MAP
        const scenarioBand = ageBandMap[band] ?? band;
        filtered = filtered.filter(q => q.ageBand === scenarioBand);
    }
    if (options?.subSkill) {
        filtered = filtered.filter(q => (q as ScenarioQuestion & {
            subSkill?: string;
        }).subSkill === options.subSkill);
    }
    if (options?.difficulty) {
        filtered = filtered.filter(q => q.difficulty === options.difficulty);
    }
    filtered = filtered.sort(() => Math.random() - 0.5);
    if (options?.count)
        filtered = filtered.slice(0, options.count);
    return filtered;
}
export function getLogicQuestionCount(): number {
    return allLogicDetectiveQuestions.length;
}
export function getLogicQuestionCountByAgeBand(): Record<string, number> {
    const counts: Record<string, number> = {};
    allLogicDetectiveQuestions.forEach((q: {
        ageBand?: string;
        ageGroup?: string;
    }) => {
        const band = q.ageBand ?? q.ageGroup ?? 'unknown';
        counts[band] = (counts[band] || 0) + 1;
    });
    return counts;
}
/** Get questions for a specific sub-skill across all age bands */
export function getQuestionsBySubSkill(subSkillId: string, _playerAge?: number): (LogicPuzzleQuestion | ScenarioQuestion)[] {
    return allLogicDetectiveQuestions.filter((q: {
        subSkill?: string;
    }) => q.subSkill === subSkillId);
}
/**
 * Coverage audit: count questions per sub-skill per module age band.
 * Used by content.compliance.test.ts to assert the 5-per-band golden rule.
 * @returns Map of subSkillId → ageBand → count
 */
export function getSubSkillCoverageAudit(): Record<string, Record<string, number>> {
    const audit: Record<string, Record<string, number>> = {};
    // Module age bands used in coverage requirements
    const MODULE_BANDS = ['3-5', '6-7', '8-10', '11-13', '14-18'] as const;
    const SCENARIO_BAND_MAP: Record<string, string[]> = {
        '8-12': ['8-10', '11-13'],
        '12-15': ['14-18'],
    };
    allLogicDetectiveQuestions.forEach((q: {
        subSkill?: string;
        ageBand?: string;
    }) => {
        const subSkill = q.subSkill;
        if (!subSkill)
            return;
        if (!audit[subSkill])
            audit[subSkill] = {};
        // Map scenario ageBand back to module bands
        const rawBand = q.ageBand ?? 'unknown';
        const moduleBands = SCENARIO_BAND_MAP[rawBand] ?? [rawBand];
        moduleBands.forEach(band => {
            if (MODULE_BANDS.includes(band as typeof MODULE_BANDS[number])) {
                audit[subSkill][band] = (audit[subSkill][band] || 0) + 1;
            }
        });
    });
    return audit;
}
// Marker for i18n scanner: Logic Detectives data index
export const __i18n = { en: 'Logic Detectives data index' };
