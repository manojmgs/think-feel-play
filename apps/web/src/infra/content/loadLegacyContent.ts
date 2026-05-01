/**
 * Content Loader — Seeds the ContentRegistry at bootstrap
 *
 * Accepts all legacy question arrays as parameters (DI pattern).
 * No direct imports from module data — the composition root (bootstrap.ts)
 * supplies the concrete data so infra stays decoupled from game components.
 *
 * MODULE_BIBLE §3.2 + Clean Architecture: infra never imports from UI/modules.
 */

import type { ContentRegistry, QuestionDefinition } from '@pequemente/content';
import { validateQuestion } from '@pequemente/content';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';

// Adapters
import {
  convertBasicQuestions,
  convertConsequenceQuestions,
  convertScenarioQuestions,
} from './LegacyQuestionAdapter';
import type { Question } from '@/data/questions';

/** All data required by the legacy content loader — injected from bootstrap.ts */
export interface LegacyDataBundle {
  readonly basicQuestions: readonly Question[];
  readonly consequenceQuestions: readonly ConsequenceQuestion[];
  readonly scenarioQuestions: readonly ScenarioQuestion[];
}

/**
 * Load all legacy content into the ContentRegistry.
 * Returns count of successfully loaded questions.
 */
export function loadLegacyContent(
  registry: ContentRegistry,
  data: LegacyDataBundle,
): { loaded: number; failed: number } {
  let loaded = 0;
  let failed = 0;

  // ── Convert ──
  const basicConverted = convertBasicQuestions(data.basicQuestions as Question[]);
  const consequenceConverted = convertConsequenceQuestions(data.consequenceQuestions as ConsequenceQuestion[]);
  const scenarioConverted = convertScenarioQuestions(data.scenarioQuestions as ScenarioQuestion[]);

  // ── Merge + deduplicate ──
  const seen = new Set<string>();
  const unique = [...basicConverted, ...consequenceConverted, ...scenarioConverted].filter((q) => {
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

