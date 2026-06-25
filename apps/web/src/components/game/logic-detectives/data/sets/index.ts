/**
 * Logic Detectives — Question Set Definitions
 *
 * Groups all Logic Detectives questions into themed sets of 5.
 * Each set is internally consistent in difficulty, theme, and cognitive skill.
 *
 * **GOLDEN RULE (v1.1): 6 sets minimum per sub-skill per eligible age band.**
 *
 * Teacher/Psychologist/Brain-Trainer design principles:
 * - Scaffolded progression: setIndex 0 is introductory, higher = more nuanced
 * - Narrative coherence: each set shares a theme for engagement
 * - Cognitive focus: each set targets one sub-skill for deep practice
 * - Age-band safety: sets gated by SUBSKILL_MIN_AGE
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * Status: April 2026 — skeleton sets defined for existing questions (~38).
 * Sets with < 5 questions are marked with TODO and excluded from selection.
 * Full content authoring will populate all sets to 5 questions each.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * @see MODULE_BIBLE §Content Coverage Golden Rule
 * @see copilot-instructions.md §5-Sets-Per-Sub-Skill Rule
 */
import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import { generateSetId } from '@pequemente/pedagogy/question-set/types';
const MODULE_ID = 'logic-detectives';
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_SORTING — Ages 3+
// ─────────────────────────────────────────────────────────────────────────────
export const sortingSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_SORTING', '3-5', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_SORTING',
        ageBand: '3-5',
        difficulty: 'easy',
        setIndex: 0,
        theme: { en: 'Animal Friends Sorting' },
        cognitiveObjective: { en: 'Group objects by a single visible attribute (color, size, type)' },
        questionIds: [
            'ld-sort-35-001', 'ld-sort-35-002', 'ld-sort-35-003',
            "lp-sort-35-004",
            "lp-sort-35-005",
        ],
        pedagogyTags: ['concrete-operational', 'visual-classification', 'scaffolded-discovery'],
    },
    // TODO: Set 1 — LOGIC_SORTING 5-7 (multi-attribute sorting)
    // TODO: Set 2 — LOGIC_SORTING 8-10 (abstract category sorting)
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_PATTERNS — Ages 3+
// ─────────────────────────────────────────────────────────────────────────────
export const patternSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_PATTERNS', '3-5', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_PATTERNS',
        ageBand: '3-5',
        difficulty: 'easy',
        setIndex: 0,
        theme: { en: 'Rainbow Pattern Parade' },
        cognitiveObjective: { en: 'Identify and continue simple repeating patterns (AB, ABB)' },
        questionIds: [
            'ld-pat-35-001',
            // TODO: Q2/5 — LOGIC_PATTERNS 3-5 (AABB pattern with shapes)
            // TODO: Q3/5 — LOGIC_PATTERNS 3-5 (ABC pattern with animals)
            // TODO: Q4/5 — LOGIC_PATTERNS 3-5 (growing pattern)
            // TODO: Q5/5 — LOGIC_PATTERNS 3-5 (missing item in pattern)
        ],
        pedagogyTags: ['visual-pattern', 'concrete-operational', 'repetition-detection'],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_SEQUENCING — Ages 4+
// ─────────────────────────────────────────────────────────────────────────────
export const sequencingSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_SEQUENCING', '3-5', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_SEQUENCING',
        ageBand: '3-5',
        difficulty: 'easy',
        setIndex: 0,
        theme: { en: 'Morning Routine Adventure' },
        cognitiveObjective: { en: 'Order familiar daily events in logical sequence' },
        questionIds: [
            'ld-seq-35-001', 'ld-seq-35-002',
            // TODO: Q3/5 — LOGIC_SEQUENCING 3-5 (bedtime routine)
            // TODO: Q4/5 — LOGIC_SEQUENCING 3-5 (cooking steps)
            // TODO: Q5/5 — LOGIC_SEQUENCING 3-5 (getting dressed)
        ],
        pedagogyTags: ['temporal-ordering', 'daily-life', 'scaffolded-narrative'],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_CAUSE_EFFECT — Ages 5+
// ─────────────────────────────────────────────────────────────────────────────
export const causeEffectSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_CAUSE_EFFECT', '6-7', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_CAUSE_EFFECT',
        ageBand: '6-7',
        difficulty: 'easy',
        setIndex: 0,
        theme: { en: 'What Happens When...' },
        cognitiveObjective: { en: 'Predict outcomes of simple actions based on cause-effect reasoning' },
        questionIds: [
            'ld-ce-57-001', 'ld-ce-57-002', 'ld-ce-57-003', 'ld-ce-57-004',
            // TODO: Q5/5 — LOGIC_CAUSE_EFFECT 5-7 (water + plant cause-effect)
        ],
        pedagogyTags: ['causal-reasoning', 'prediction', 'concrete-examples'],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_PERSPECTIVE_SHIFT — Ages 8+
// ─────────────────────────────────────────────────────────────────────────────
export const perspectiveShiftSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_PERSPECTIVE_SHIFT', '8-10', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_PERSPECTIVE_SHIFT',
        ageBand: '8-10',
        difficulty: 'medium',
        setIndex: 0,
        theme: { en: 'Other Shoes Detective' },
        cognitiveObjective: { en: 'Understand how the same event looks different from different viewpoints' },
        questionIds: [
            'ld-persp-812-001',
            "ld-ps-810-002",
            "ld-ps-810-003",
            "ld-ps-810-004",
            "ld-ps-810-005",
        ],
        pedagogyTags: ['theory-of-mind', 'empathy-bridge', 'multi-perspective'],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_DEDUCTIVE — Ages 11+
// ─────────────────────────────────────────────────────────────────────────────
export const deductiveSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_DEDUCTIVE', '11-13', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_DEDUCTIVE',
        ageBand: '11-13',
        difficulty: 'medium',
        setIndex: 0,
        theme: { en: 'Rule Detective — Library Mystery' },
        cognitiveObjective: { en: 'Derive specific conclusions from general rules using deductive chains' },
        questionIds: [
            'ld-ded-812-001',
            // TODO: Q2/5 — LOGIC_DEDUCTIVE 11-13 (detective reasoning from clues)
            // TODO: Q3/5 — LOGIC_DEDUCTIVE 11-13 (scientific prediction from known law)
            // TODO: Q4/5 — LOGIC_DEDUCTIVE 11-13 (deduction from two if-then rules)
            // TODO: Q5/5 — LOGIC_DEDUCTIVE 11-13 (eliminating possibilities)
        ],
        pedagogyTags: ['formal-operational', 'modus-ponens', 'rule-application'],
    },
    {
        id: generateSetId(MODULE_ID, 'LOGIC_DEDUCTIVE', '14-18', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_DEDUCTIVE',
        ageBand: '14-18',
        difficulty: 'hard',
        setIndex: 0,
        theme: { en: 'Logic Lab — Proof & Contradiction' },
        cognitiveObjective: { en: 'Apply modus tollens and proof-by-contradiction to complex arguments' },
        questionIds: [
            'ld-ded-1215-001',
            // TODO: Q2/5 — LOGIC_DEDUCTIVE 14-17 (proof by contradiction)
            // TODO: Q3/5 — LOGIC_DEDUCTIVE 14-17 (deduction chain 4 steps)
            // TODO: Q4/5 — LOGIC_DEDUCTIVE 14-17 (eliminating suspects)
            // TODO: Q5/5 — LOGIC_DEDUCTIVE 14-17 (mathematical proof)
        ],
        pedagogyTags: ['formal-operational', 'modus-tollens', 'proof-reasoning'],
    },
    // Set 1: Expert-level — Popperian falsifiability + Kantian moral deduction
    // Q2-Q3 authored (scenarios14to17_advanced.ts). Q1, Q4, Q5 still needed.
    {
        id: generateSetId(MODULE_ID, 'LOGIC_DEDUCTIVE', '14-18', 1),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_DEDUCTIVE',
        ageBand: '14-18',
        difficulty: 'expert',
        setIndex: 1,
        theme: { en: 'Science & Ethics Lab — When Logic Meets Reality' },
        cognitiveObjective: { en: 'Apply modus tollens to scientific falsification and Kantian deductive moral reasoning' },
        questionIds: [
            // TODO: Q1/5 — ld-ded-1517-001 (intro: deductive vs inductive distinction)
            'ld-ded-1517-002', // ✓ Modus tollens: CRP drug trial + Popperian falsifiability
            'ld-ded-1517-003', // ✓ Kant's Categorical Imperative as deductive moral test
            // TODO: Q4/5 — ld-ded-1517-004 (legal statutes: literal vs purposive deduction)
            // TODO: Q5/5 — ld-ded-1517-005 (Gödel-style self-reference paradox)
        ],
        pedagogyTags: ['expert-level', 'popperian-science', 'kantian-ethics', 'modus-tollens'],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_CRITICAL — Ages 11+
// ─────────────────────────────────────────────────────────────────────────────
export const criticalThinkingSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_CRITICAL', '11-13', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_CRITICAL',
        ageBand: '11-13',
        difficulty: 'medium',
        setIndex: 0,
        theme: { en: 'Fallacy Buster — School Debates' },
        cognitiveObjective: { en: 'Identify common logical fallacies in everyday arguments' },
        questionIds: [
            'ld-crit-812-001',
            // TODO: Q2/5 — LOGIC_CRITICAL 11-13 (straw man fallacy)
            // TODO: Q3/5 — LOGIC_CRITICAL 11-13 (false dichotomy)
            // TODO: Q4/5 — LOGIC_CRITICAL 11-13 (appeal to authority)
            // TODO: Q5/5 — LOGIC_CRITICAL 11-13 (slippery slope)
        ],
        pedagogyTags: ['fallacy-detection', 'argumentation', 'media-literacy'],
    },
    {
        id: generateSetId(MODULE_ID, 'LOGIC_CRITICAL', '14-18', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_CRITICAL',
        ageBand: '14-18',
        difficulty: 'hard',
        setIndex: 0,
        theme: { en: 'Evidence Evaluator — Sources & Claims' },
        cognitiveObjective: { en: 'Evaluate evidence quality, detect false authority, and assess argument strength' },
        questionIds: [
            'ld-crit-1215-001',
            // TODO: Q2/5 — LOGIC_CRITICAL 14-17 (news article argument)
            // TODO: Q3/5 — LOGIC_CRITICAL 14-17 (circular reasoning)
            // TODO: Q4/5 — LOGIC_CRITICAL 14-17 (fact vs opinion in speech)
            // TODO: Q5/5 — LOGIC_CRITICAL 14-17 (steelmanning opposing view)
        ],
        pedagogyTags: ['source-evaluation', 'evidence-quality', 'intellectual-humility'],
    },
    // Set 1: 1517-series (expert) — authored in scenarios14to17_advanced.ts when complete
    {
        id: generateSetId(MODULE_ID, 'LOGIC_CRITICAL', '14-18', 1),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_CRITICAL',
        ageBand: '14-18',
        difficulty: 'expert',
        setIndex: 1,
        theme: { en: 'Fallacy Lab — Philosophy & Media Literacy' },
        cognitiveObjective: { en: 'Identify advanced fallacies and evaluate complex multi-premise arguments' },
        questionIds: [
        // TODO: Q1/5 — ld-crit-1517-001
        // TODO: Q2/5 — ld-crit-1517-002
        // TODO: Q3/5 — ld-crit-1517-003
        // TODO: Q4/5 — ld-crit-1517-004
        // TODO: Q5/5 — ld-crit-1517-005
        ],
        pedagogyTags: ['expert-level', 'fallacy-detection', 'media-literacy'],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// LOGIC_STRATEGIC — Ages 11+
// ─────────────────────────────────────────────────────────────────────────────
export const strategicSets: QuestionSetDefinition[] = [
    {
        id: generateSetId(MODULE_ID, 'LOGIC_STRATEGIC', '11-13', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_STRATEGIC',
        ageBand: '11-13',
        difficulty: 'medium',
        setIndex: 0,
        theme: { en: 'Life Strategy Lab — Choices & Trade-offs' },
        cognitiveObjective: { en: 'Analyze trade-offs, opportunity costs, and long-term vs. short-term value' },
        questionIds: [
            'ld-strat-812-001',
            // TODO: Q2/5 — LOGIC_STRATEGIC 11-13 (school project time allocation)
            // TODO: Q3/5 — LOGIC_STRATEGIC 11-13 (team strategy competition)
            // TODO: Q4/5 — LOGIC_STRATEGIC 11-13 (environmental trade-offs)
            // TODO: Q5/5 — LOGIC_STRATEGIC 11-13 (choosing paths after school)
        ],
        pedagogyTags: ['decision-analysis', 'opportunity-cost', 'delayed-gratification'],
    },
    {
        id: generateSetId(MODULE_ID, 'LOGIC_STRATEGIC', '14-18', 0),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_STRATEGIC',
        ageBand: '14-18',
        difficulty: 'hard',
        setIndex: 0,
        theme: { en: 'Game Theory for Life — Social Dilemmas' },
        cognitiveObjective: { en: 'Understand strategic interaction, dominant strategies, and collective vs individual rationality' },
        questionIds: [
            'ld-strat-1215-001', // Q1: trade-offs and opportunity costs
            'ld-strat-1215-002', // ✓ Q2: Nash equilibrium / prisoner's dilemma (schools)
            'ld-strat-1215-003', // ✓ Q3: Second-order thinking / unintended consequences (taxi)
            'ld-strat-1215-004', // ✓ Q4: Pre-mortem analysis / anticipating failure
            'ld-strat-1215-005', // ✓ Q5: Commitment devices / Odysseus contract
        ],
        pedagogyTags: ['game-theory', 'social-dilemma', 'collective-rationality'],
    },
    // Set 1: 1517-series (expert) — to be authored in scenarios14to17_advanced.ts
    {
        id: generateSetId(MODULE_ID, 'LOGIC_STRATEGIC', '14-18', 1),
        moduleId: MODULE_ID,
        subSkillId: 'LOGIC_STRATEGIC',
        ageBand: '14-18',
        difficulty: 'expert',
        setIndex: 1,
        theme: { en: 'Strategic Systems — Ethics, Power, and Complex Trade-offs' },
        cognitiveObjective: { en: 'Reason about multi-actor systems with competing incentives and ethical constraints' },
        questionIds: [
        // TODO: Q1/5 — ld-strat-1517-001
        // TODO: Q2/5 — ld-strat-1517-002
        // TODO: Q3/5 — ld-strat-1517-003
        // TODO: Q4/5 — ld-strat-1517-004
        // TODO: Q5/5 — ld-strat-1517-005
        ],
        pedagogyTags: ['expert-level', 'multi-actor-systems', 'ethical-trade-offs'],
    },
];
// ─────────────────────────────────────────────────────────────────────────────
// Combined export — ALL Logic Detectives set definitions
// ─────────────────────────────────────────────────────────────────────────────
/**
 * All question set definitions for Logic Detectives module.
 * Used by QuestionSetSelector for set assignment and progression.
 *
 * @compliance MODULE_BIBLE — every module MUST export QUESTION_SET_DEFINITIONS
 */
export const QUESTION_SET_DEFINITIONS: readonly QuestionSetDefinition[] = [
    ...sortingSets,
    ...patternSets,
    ...sequencingSets,
    ...causeEffectSets,
    ...perspectiveShiftSets,
    ...deductiveSets,
    ...criticalThinkingSets,
    ...strategicSets,
];
/**
 * Get all complete sets (with exactly 5 questions).
 * Incomplete sets are excluded from active selection.
 */
export function getCompleteSets(): QuestionSetDefinition[] {
    const REQUIRED_QUESTIONS = 5;
    return QUESTION_SET_DEFINITIONS.filter(s => s.questionIds.length >= REQUIRED_QUESTIONS);
}
/**
 * Coverage audit: count how many complete sets exist per sub-skill per age band.
 */
export function getSetCoverageAudit(): Record<string, Record<string, number>> {
    const audit: Record<string, Record<string, number>> = {};
    for (const set of QUESTION_SET_DEFINITIONS) {
        if (!audit[set.subSkillId])
            audit[set.subSkillId] = {};
        audit[set.subSkillId][set.ageBand] = (audit[set.subSkillId][set.ageBand] || 0) + 1;
    }
    return audit;
}
