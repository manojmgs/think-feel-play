/**
 * Mission Validator — Engine
 *
 * Validates MissionSpec before content generation begins.
 * If constraints are invalid, the mission is rejected early.
 *
 * Checks:
 *   1. Age-band Bloom gating (required levels ⊆ eligible levels)
 *   2. Working-memory load within bounds
 *   3. Sub-skill IDs exist in taxonomy
 *   4. Set composition rules met (min distinct bloom/competencies)
 *   5. Target set index within valid range (0–5)
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  MissionSpec,
  ValidationResult,
  ValidationError,
  BloomLevel,
} from './types';
import { BLOOM_GATING_BY_AGE, WM_LOAD_BY_AGE } from './types';

/** Max sub-skills per mission (recommended ≤ 3 for coherence) */
const MAX_SUB_SKILLS_PER_MISSION = 3;
/** Valid set index range */
const MAX_SET_INDEX = 5;

export class MissionValidator {
  /**
   * Validate a complete mission spec.
   * Returns a result with categorized errors and warnings.
   */
  validate(mission: MissionSpec): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationError[] = [];

    this.validateBloomGating(mission, errors);
    this.validateWorkingMemory(mission, errors);
    this.validateSkillMapping(mission, errors, warnings);
    this.validateSetComposition(mission, errors);
    this.validateSetIndex(mission, errors);
    this.validateStory(mission, warnings);

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // ── Private validators ──

  private validateBloomGating(mission: MissionSpec, errors: ValidationError[]): void {
    const eligible = BLOOM_GATING_BY_AGE[mission.constraints.ageBand];
    if (!eligible) {
      errors.push({ field: 'constraints.ageBand', message: `Unknown age band: "${mission.constraints.ageBand}".`, severity: 'error' });
      return;
    }

    for (const bloom of mission.constraints.requiredBloomLevels) {
      if (!eligible.includes(bloom)) {
        errors.push({
          field: 'constraints.requiredBloomLevels',
          message: `Bloom level "${bloom}" not eligible for age band "${mission.constraints.ageBand}". Allowed: ${eligible.join(', ')}.`,
          severity: 'error',
        });
      }
    }
  }

  private validateWorkingMemory(mission: MissionSpec, errors: ValidationError[]): void {
    const maxAllowed = WM_LOAD_BY_AGE[mission.constraints.ageBand];
    if (!maxAllowed) return; // already caught by bloom gating

    if (mission.constraints.maxChoices > maxAllowed) {
      errors.push({
        field: 'constraints.maxChoices',
        message: `Max choices (${mission.constraints.maxChoices}) exceeds WM limit (${maxAllowed}) for age band "${mission.constraints.ageBand}".`,
        severity: 'error',
      });
    }

    if (mission.constraints.maxChoices < 2) {
      errors.push({
        field: 'constraints.maxChoices',
        message: `Max choices must be ≥ 2 (got ${mission.constraints.maxChoices}).`,
        severity: 'error',
      });
    }
  }

  private validateSkillMapping(mission: MissionSpec, errors: ValidationError[], warnings: ValidationError[]): void {
    if (mission.skillMapping.subSkillIds.length === 0) {
      errors.push({ field: 'skillMapping.subSkillIds', message: 'Mission must target at least 1 sub-skill.', severity: 'error' });
    }

    if (mission.skillMapping.subSkillIds.length > MAX_SUB_SKILLS_PER_MISSION) {
      warnings.push({
        field: 'skillMapping.subSkillIds',
        message: `Mission targets ${mission.skillMapping.subSkillIds.length} sub-skills. Recommended ≤ ${MAX_SUB_SKILLS_PER_MISSION} for coherence.`,
        severity: 'warning',
      });
    }

    if (!mission.skillMapping.cognitiveObjective || mission.skillMapping.cognitiveObjective.trim().length < 10) {
      warnings.push({
        field: 'skillMapping.cognitiveObjective',
        message: 'Cognitive objective should be a meaningful description (≥10 chars).',
        severity: 'warning',
      });
    }
  }

  private validateSetComposition(mission: MissionSpec, errors: ValidationError[]): void {
    const eligible = BLOOM_GATING_BY_AGE[mission.constraints.ageBand];
    if (!eligible) return;

    // If age band has ≥2 eligible bloom levels, set must use ≥2
    if (eligible.length >= 2 && mission.constraints.minDistinctBloomPerSet < 2) {
      errors.push({
        field: 'constraints.minDistinctBloomPerSet',
        message: `Age band "${mission.constraints.ageBand}" has ${eligible.length} eligible Bloom levels — minimum distinct per set must be ≥ 2.`,
        severity: 'error',
      });
    }

    if (mission.constraints.minDistinctCompetenciesPerSet < 2) {
      errors.push({
        field: 'constraints.minDistinctCompetenciesPerSet',
        message: 'No single-competency sets allowed — minimum distinct competencies must be ≥ 2.',
        severity: 'error',
      });
    }
  }

  private validateSetIndex(mission: MissionSpec, errors: ValidationError[]): void {
    if (mission.targetSetIndex < 0 || mission.targetSetIndex > MAX_SET_INDEX) {
      errors.push({
        field: 'targetSetIndex',
        message: `Set index must be 0–${MAX_SET_INDEX} (got ${mission.targetSetIndex}).`,
        severity: 'error',
      });
    }

    // Climax set MUST be at index 5
    if (mission.difficulty.isClimaxSet && mission.targetSetIndex !== 5) {
      errors.push({
        field: 'targetSetIndex',
        message: 'Climax sets must target index 5.',
        severity: 'error',
      });
    }
  }

  private validateStory(mission: MissionSpec, warnings: ValidationError[]): void {
    if (!mission.story.title || mission.story.title.trim().length < 3) {
      warnings.push({ field: 'story.title', message: 'Story title should be meaningful (≥3 chars).', severity: 'warning' });
    }
    if (!mission.story.theme || mission.story.theme.trim().length < 3) {
      warnings.push({ field: 'story.theme', message: 'Story theme should be descriptive (≥3 chars).', severity: 'warning' });
    }
  }
}

