/**
 * Creative Lab — AI Prompt Templates (Tier 2 Evaluation).
 *
 * These prompts are sent to the ICreativityEvaluator port (apps/api)
 * when API is available. Falls back to deterministic Tier 1 scoring
 * (engine/evaluator.ts) when offline or API is down.
 *
 * NEVER used in the client bundle — these templates live here for
 * co-location but are consumed by apps/api via import.
 *
 * @module creative-lab/engine/aiPrompts
 */

import type { AgeBand } from '@pequemente/pedagogy';

/* ── System prompt ────────────────────────────────────────────────────── */

export const CREATIVITY_SYSTEM_PROMPT = `You are a child psychologist and creativity researcher evaluating a child's divergent thinking response.

RULES:
- NEVER say "wrong", "incorrect", or "bad".
- ALWAYS assume positive intent — the child TRIED.
- Score on 4 dimensions: fluency, flexibility, originality, elaboration.
- Use age-appropriate expectations (given in user prompt).
- Return ONLY the JSON structure requested. No extra text.`;

/* ── Evaluation prompt template ───────────────────────────────────────── */

export interface CreativeAIEvalRequest {
  readonly promptText: string;
  readonly ageBand: AgeBand;
  readonly playerAge: number;
  readonly ideas: readonly {
    readonly source: 'chip' | 'own';
    readonly label: string;
    readonly explanation: string;
    readonly thinkTimeMs: number;
  }[];
}

/**
 * Build the user prompt for the AI evaluator.
 * Returns a string ready to send to GPT-4o / GPT-5 mini.
 */
export function buildCreativeEvalPrompt(req: CreativeAIEvalRequest): string {
  const ageExpectations = AGE_EXPECTATIONS[req.ageBand];
  const ideasBlock = req.ideas
    .map((idea, i) => `  ${i + 1}. [${idea.source}] "${idea.label}" — Explanation: "${idea.explanation}" (think time: ${Math.round(idea.thinkTimeMs / 1000)}s)`)
    .join('\n');

  return `# Divergent Thinking Evaluation

## Context
- Child age: ${req.playerAge} (band: ${req.ageBand})
- Prompt shown: "${req.promptText}"
- Age expectations: ${ageExpectations}

## Child's ideas:
${ideasBlock}

## Scoring dimensions (each 0.0 – 1.0):
1. **Fluency**: Number of distinct ideas relative to age expectation.
2. **Flexibility**: How many DIFFERENT categories do the ideas span?
3. **Originality**: How novel/unusual are the ideas? (0=common, 1=highly unusual for this age)
4. **Elaboration**: How detailed are the explanations? Did they go beyond single words?

## Additional signals:
- "own" source ideas = child generated independently (weight higher for originality)
- "chip" source ideas = child selected from scaffolded options (lower originality weight)
- Think time > 10s = deeper thinking (positive for elaboration)
- Think time < 3s = may be tapping without thinking (flag for review)

## Return ONLY this JSON:
{
  "fluency": 0.0-1.0,
  "flexibility": 0.0-1.0,
  "originality": 0.0-1.0,
  "elaboration": 0.0-1.0,
  "qualityRank": 0|1|2|3,
  "feedback": "One sentence of identity-first feedback for the child. Never say wrong.",
  "parentInsight": "One sentence insight for the parent about the child's creative thinking patterns.",
  "growthEdge": "One specific thing this child could try next to grow."
}`;
}

/* ── Age-banded expectations ──────────────────────────────────────────── */

const AGE_EXPECTATIONS: Record<AgeBand, string> = {
  '3-5': '2-3 ideas typical. Single words or simple phrases for explanations. Categories limited to immediate experience (food, toys, animals). Originality = any non-obvious answer.',
  '5-7': '3-4 ideas typical. Short sentences for explanations. Can cross 2-3 categories. Originality = unexpected combinations.',
  '8-10': '4-5 ideas expected. Multi-sentence explanations. Should span 3+ categories. Originality = ideas that go beyond the immediate context.',
  '11-13': '5+ ideas expected. Detailed explanations with reasoning. Should span 4+ categories including abstract ones. Originality = systemic or counter-intuitive ideas.',
  '14-17': '5+ ideas with depth. Analytical explanations. Should demonstrate domain-crossing and abstract thinking. Originality = ideas that challenge assumptions.',
};

/* ── Parent report prompt ─────────────────────────────────────────────── */

export const PARENT_REPORT_SYSTEM = `You are a child development specialist writing a brief, warm, actionable report for a parent about their child's creative thinking session.

RULES:
- Maximum 3 sentences.
- Start with what the child DID WELL (always).
- Include ONE specific growth suggestion framed positively.
- NEVER use deficit language ("can't", "failed", "weak").
- Use the child's actual ideas as examples.`;

export function buildParentReportPrompt(
  childName: string,
  age: number,
  sessionIdeas: readonly { label: string; explanation: string; source: 'chip' | 'own' }[],
): string {
  const ideaList = sessionIdeas.map((i) => `"${i.label}" (${i.source})`).join(', ');
  return `${childName} (age ${age}) generated these ideas today: ${ideaList}.

Write a 3-sentence parent insight. Sentence 1: what the child demonstrated. Sentence 2: what pattern you notice. Sentence 3: one thing the parent can do at home to nurture this.`;
}

