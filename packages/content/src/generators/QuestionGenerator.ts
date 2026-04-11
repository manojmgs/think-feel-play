/**
 * Question Generator — Procedural Content Generation
 *
 * Generates questions from templates by filling variables.
 * Enables infinite variety without authoring every question by hand.
 */

import type { QuestionDefinition, QuestionTemplate, QuestionChoice, DifficultyLevel, AgeBand } from '../types';

let generatorCounter = 0;

export class QuestionGenerator {
  /**
   * Generate a question from a template by filling variables.
   */
  generate(
    template: QuestionTemplate,
    difficulty: DifficultyLevel,
    ageBand: AgeBand,
    seed?: number,
  ): QuestionDefinition {
    const rng = createRng(seed ?? Date.now());
    const variables = this.resolveVariables(template, rng);
    const scenario = this.fillPattern(template.scenarioPattern, variables);

    const choices: QuestionChoice[] = template.choicePatterns.map((pattern, idx) => ({
      id: `gen_choice_${idx}`,
      action: this.fillPattern(pattern, variables),
      qualityRank: idx, // first pattern = best choice by convention
    }));

    generatorCounter += 1;

    return {
      id: `gen_${template.id}_${generatorCounter}`,
      version: 1,
      source: 'ai-generated',
      pillar: template.pillar,
      subSkillId: template.subSkillId,
      ageBand,
      difficulty,
      questionType: 'scenario',
      scenario: { title: scenario, description: scenario },
      choices,
      tags: ['generated'],
      createdBy: 'generator',
      createdAt: Date.now(),
    };
  }

  private resolveVariables(
    template: QuestionTemplate,
    rng: () => number,
  ): Record<string, string> {
    const vars: Record<string, string> = {};

    for (const v of template.variables) {
      switch (v.type) {
        case 'name':
          vars[v.name] = pickRandom(v.options ?? ['Alex', 'Sam', 'Maya', 'Leo'], rng);
          break;
        case 'number':
          vars[v.name] = String(randomInRange(v.range?.min ?? 1, v.range?.max ?? 100, rng));
          break;
        case 'item':
          vars[v.name] = pickRandom(v.options ?? ['toy', 'book', 'game'], rng);
          break;
        case 'emotion':
          vars[v.name] = pickRandom(v.options ?? ['happy', 'sad', 'frustrated', 'excited'], rng);
          break;
      }
    }

    return vars;
  }

  private fillPattern(pattern: string, vars: Record<string, string>): string {
    return pattern.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? key);
  }
}

// ── Deterministic RNG for reproducible generation ──

function createRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function randomInRange(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

