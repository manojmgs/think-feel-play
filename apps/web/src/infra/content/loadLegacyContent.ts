/**
 * Content Loader — Seeds the ContentRegistry at bootstrap
 *
 * Phase 1: Converts all legacy question banks to QuestionDefinition
 * and loads them into the ContentRegistry.
 *
 * Called once from bootstrap.ts after the ContentRegistry is created.
 *
 * Handles validation warnings gracefully — invalid questions are
 * logged but don't block startup.
 */

import type { ContentRegistry, QuestionDefinition } from '@pequemente/content';
import { validateQuestion } from '@pequemente/content';

// Legacy data sources
import { defaultQuestions } from '@/data/questions';
import { consequenceQuestions } from '@/data/consequenceQuestions';
import { consequenceQuestionsAges3to7Easy } from '@/data/consequenceQuestionsAges3to7Easy';
import { additionalConsequenceQuestions } from '@/data/consequenceQuestionsExtended';
import { consequenceQuestionsAge3to5 } from '@/data/consequenceQuestionsAge3to5';
import { consequenceQuestionsAge11to13 } from '@/data/consequenceQuestionsAge11to13';
import { consequenceQuestionsAge14to17 } from '@/data/consequenceQuestionsAge14to17';
import { logicDetectiveScenarioQuestions } from '@/data/scenarioQuestions/logicDetectives';
import { scenarioQuestionsAges3to7Easy } from '@/data/scenarioQuestionsAges3to7Easy';

// Adapters
import {
  convertBasicQuestions,
  convertConsequenceQuestions,
  convertScenarioQuestions,
} from './LegacyQuestionAdapter';

/**
 * Load all legacy content into the ContentRegistry.
 * Returns count of successfully loaded questions.
 */
export function loadLegacyContent(registry: ContentRegistry): { loaded: number; failed: number } {
  let loaded = 0;
  let failed = 0;

  // ── 1. Basic ThinkFeel questions (isCorrect → qualityRank) ──
  const basicConverted = convertBasicQuestions(defaultQuestions);

  // ── 2. Consequence questions (helpfulness → qualityRank) ──
  const allConsequence = [
    ...consequenceQuestions,
    ...consequenceQuestionsAges3to7Easy,
    ...additionalConsequenceQuestions,
    ...consequenceQuestionsAge3to5,
    ...consequenceQuestionsAge11to13,
    ...consequenceQuestionsAge14to17,
  ];
  const consequenceConverted = convertConsequenceQuestions(allConsequence);

  // ── 3. Scenario questions (outcome → qualityRank) ──
  // Note: logicDetectiveScenarioQuestions is ScenarioQuestion[];
  // scenarioQuestionsAges3to7Easy is now LogicPuzzleQuestion[] (stub re-export)
  // and cannot be passed to convertScenarioQuestions. Include only true ScenarioQuestion arrays.
  const allScenario = [
    ...logicDetectiveScenarioQuestions,
  ];
  const scenarioConverted = convertScenarioQuestions(allScenario);

  // ── Merge all converted questions ──
  const allConverted = [
    ...basicConverted,
    ...consequenceConverted,
    ...scenarioConverted,
  ];

  // ── Deduplicate by ID (some may overlap across files) ──
  const seen = new Set<string>();
  const unique = allConverted.filter((q) => {
    if (seen.has(q.id)) return false;
    seen.add(q.id);
    return true;
  });

  // ── Validate and load ──
  for (const q of unique) {
    const result = validateQuestion(q);
    if (result.success) {
      registry.add(result.data as unknown as QuestionDefinition);
      loaded++;
    } else {
      failed++;
      if (import.meta.env.DEV) {
        console.warn(
          `[ContentLoader] Validation failed for question "${q.id}":`,
          result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', '),
        );
      }
    }
  }

  console.info(
    `[ContentLoader] Loaded ${loaded} questions into ContentRegistry (${failed} failed validation)`,
  );

  return { loaded, failed };
}

