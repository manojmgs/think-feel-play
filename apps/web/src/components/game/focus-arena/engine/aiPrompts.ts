/**
 * Focus Arena — AI Prompt Templates (Tier 2 Evaluation).
 *
 * These prompts evaluate EXECUTIVE FUNCTION responses:
 * - Was the step choice appropriate for the scenario?
 * - Was the reasoning about sequencing/prioritization sound?
 * - How does initiation speed relate to the child's EF profile?
 *
 * Consumed by apps/api via IExecEvaluator port.
 * Falls back to deterministic evaluator.ts when offline.
 *
 * @module focus-arena/engine/aiPrompts
 */

import type { AgeBand } from '@pequemente/pedagogy';

/* ── System prompt ────────────────────────────────────────────────────── */

export const EXEC_SYSTEM_PROMPT = `You are a child psychologist specializing in executive function development, evaluating a child's task initiation and planning response.

RULES:
- NEVER say "wrong", "incorrect", or "bad".
- The child CHOSE a first step — honour that choice.
- Evaluate: Was this a reasonable first step? Did the reasoning show understanding of sequencing?
- Use age-appropriate expectations for executive function development.
- Return ONLY the JSON structure requested. No extra text.`;

/* ── Evaluation prompt ────────────────────────────────────────────────── */

export interface ExecAIEvalRequest {
  readonly promptText: string;
  readonly ageBand: AgeBand;
  readonly playerAge: number;
  readonly stepChoices: readonly { emoji: string; label: string }[];
  readonly chosenStep: { emoji: string; label: string } | null;
  readonly reasoning: string;
  readonly decisionMs: number;
  readonly reasoningMs: number;
  readonly skipped: boolean;
}

export function buildExecEvalPrompt(req: ExecAIEvalRequest): string {
  const expectations = EF_EXPECTATIONS[req.ageBand];
  const choicesBlock = req.stepChoices
    .map((s) => `  - ${s.emoji} ${s.label}`)
    .join('\n');

  const choiceInfo = req.skipped
    ? 'SKIPPED (did not choose any step)'
    : `${req.chosenStep?.emoji} "${req.chosenStep?.label}"`;

  const reasoningInfo = req.reasoning === 'spoken'
    ? 'Child explained verbally to a parent (no transcription available)'
    : req.reasoning.length > 0
      ? `"${req.reasoning}"`
      : 'No reasoning provided';

  return `# Executive Function — Task Initiation Evaluation

## Context
- Child age: ${req.playerAge} (band: ${req.ageBand})
- Scenario: "${req.promptText}"
- Available steps:
${choicesBlock}
- EF expectations: ${expectations}

## Child's response:
- Chosen step: ${choiceInfo}
- Reasoning: ${reasoningInfo}
- Decision time: ${Math.round(req.decisionMs / 1000)}s
- Reasoning time: ${Math.round(req.reasoningMs / 1000)}s

## Evaluation criteria:
1. **Step appropriateness** (0.0-1.0): Is this a reasonable first step? Any step CAN be valid — evaluate whether the child understood prioritization.
2. **Reasoning quality** (0.0-1.0): Does the explanation show understanding of WHY this step comes first? (sequence awareness, dependency thinking, prerequisite logic)
3. **Initiation speed** (0.0-1.0): Relative to age expectations — fast initiation is an EF strength.
4. **Metacognition** (0.0-1.0): Does the child show awareness of their own decision process?

## Important:
- For ages 3-5: ANY choice with ANY reasoning attempt = qualityRank 0 or 1. They are building the HABIT of starting.
- For ages 8+: Expect dependency-aware reasoning ("I need to do X before Y because...").
- "spoken" reasoning = assume surface-level quality (we cannot evaluate content).
- Skipped = qualityRank 3, but feedback should be encouraging.

## Return ONLY this JSON:
{
  "stepAppropriateness": 0.0-1.0,
  "reasoningQuality": 0.0-1.0,
  "initiationSpeed": 0.0-1.0,
  "metacognition": 0.0-1.0,
  "qualityRank": 0|1|2|3,
  "feedback": "One sentence of identity-first feedback for the child.",
  "parentInsight": "One sentence insight about the child's executive function patterns.",
  "efStrength": "Which EF sub-skill was demonstrated (initiation, sequencing, planning, etc.)",
  "growthEdge": "One specific strategy for this child to practice."
}`;
}

/* ── Age-banded EF expectations ───────────────────────────────────────── */

const EF_EXPECTATIONS: Record<AgeBand, string> = {
  '3-5': 'Just learning to START tasks. Any independent first-step choice is developmentally appropriate. Reasoning = pointing, naming, or simple "because". Decision time 5-15s is normal.',
  '6-7': 'Can identify simple sequences (2-3 steps). Reasoning shows basic cause-effect ("I do this first because then I can..."). Decision time 4-10s is typical.',
  '8-10': 'Should show awareness of prerequisites. Reasoning demonstrates "if-then" logic. Can explain trade-offs between steps. Decision time 3-8s is typical.',
  '11-13': 'Expected to think about dependencies and parallel paths. Reasoning should show multi-step planning. Can handle ambiguity ("both could work, but X is more efficient because..."). Decision time 3-6s.',
  '14-18': 'Abstract planning expected. Reasoning should demonstrate systems thinking: dependencies, critical path, reversibility. Decision time 2-5s. Should articulate trade-offs explicitly.',
};

/* ── Parent report prompt ─────────────────────────────────────────────── */

export const PARENT_REPORT_SYSTEM = `You are an executive function coach writing a brief parent report about a child's task initiation patterns.

RULES:
- Maximum 3 sentences.
- Start with the child's EF strength.
- Include ONE actionable at-home strategy.
- NEVER use deficit language.`;

export function buildParentReportPrompt(
  childName: string,
  age: number,
  decisions: readonly { label: string; reasoning: string; decisionMs: number }[],
): string {
  const summary = decisions
    .map((d, i) => `Challenge ${i + 1}: chose "${d.label}" in ${Math.round(d.decisionMs / 1000)}s`)
    .join('. ');

  return `${childName} (age ${age}) completed ${decisions.length} Focus Arena challenges today. ${summary}.

Write a 3-sentence parent insight. Sentence 1: what EF strength the child showed. Sentence 2: patterns you notice in their decision speed and reasoning. Sentence 3: one at-home activity to strengthen task initiation.`;
}

