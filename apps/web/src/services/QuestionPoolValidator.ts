/**
 * Question Pool Validator
 *
 * Validates that we have sufficient questions for each game mode,
 * difficulty level, and age group. Warns when pools are running low.
 */

import ConsequenceQuestionsAPI from '@/api/consequenceQuestions';
import ScenarioQuestionsAPI from '@/api/scenarioQuestions';
import type { DifficultyLevel } from '@/data/contentTemplates';

interface PoolRequirements {
  minimum: number; // Absolute minimum to function
  recommended: number; // Recommended for good experience
  optimal: number; // Optimal for no repetition within 2 sessions
}

interface PoolValidationResult {
  gameMode: string;
  ageGroup: string;
  difficulty: DifficultyLevel;
  currentCount: number;
  requirements: PoolRequirements;
  status: 'critical' | 'low' | 'adequate' | 'optimal';
  message: string;
}

export class QuestionPoolValidator {

  /**
   * Get requirements based on age (determines anti-repetition gap)
   */
  private getRequirements(age: number): PoolRequirements {
    if (age <= 7) {
      // Ages 3-7: 5-question gap minimum
      return {
        minimum: 10, // Can run with 10
        recommended: 15, // Better with 15
        optimal: 25, // Optimal with 25 (5 rounds without repeat)
      };
    } else if (age <= 13) {
      // Ages 8-13: 10-question gap minimum
      return {
        minimum: 15,
        recommended: 25,
        optimal: 50, // 5 rounds without repeat
      };
    } else {
      // Ages 14+: 20-question gap minimum
      return {
        minimum: 25,
        recommended: 40,
        optimal: 100,
      };
    }
  }

  /**
   * Validate Consequence Questions (Think & Feel) pool
   */
  validateConsequenceQuestions(
    ageGroup: string,
    difficulty: DifficultyLevel,
    language: string = 'en'
  ): PoolValidationResult {
    const questions = ConsequenceQuestionsAPI.listLocalized(language as any, {
      ageGroup,
      difficulty,
    });

    // Determine age from ageGroup
    const ageMap: Record<string, number> = {
      '3-5': 4,
      '6-7': 6,
      '8-10': 9,
      '11-13': 12,
      '14-18': 15,
    };
    const age = ageMap[ageGroup] || 9;

    const requirements = this.getRequirements(age);
    const count = questions.length;

    let status: PoolValidationResult['status'];
    let message: string;

    if (count < requirements.minimum) {
      status = 'critical';
      message = `CRITICAL: Only ${count}/${requirements.minimum} questions. Need ${requirements.minimum - count} more to function properly.`;
    } else if (count < requirements.recommended) {
      status = 'low';
      message = `LOW: ${count}/${requirements.recommended} questions. Add ${requirements.recommended - count} more for better experience.`;
    } else if (count < requirements.optimal) {
      status = 'adequate';
      message = `ADEQUATE: ${count}/${requirements.optimal} questions. Could add ${requirements.optimal - count} more for optimal experience.`;
    } else {
      status = 'optimal';
      message = `OPTIMAL: ${count} questions available. Excellent pool size!`;
    }

    return {
      gameMode: 'think-feel',
      ageGroup,
      difficulty,
      currentCount: count,
      requirements,
      status,
      message,
    };
  }

  /**
   * Validate Scenario Questions (Logic Detectives) pool
   */
  validateScenarioQuestions(
    ageBand: '8-12' | '12-15',
    difficulty?: DifficultyLevel
  ): PoolValidationResult {
    const questions = ScenarioQuestionsAPI.list({ ageBand, difficulty });

    const age = ageBand === '8-12' ? 10 : 14;
    const requirements = this.getRequirements(age);
    const count = questions.length;

    let status: PoolValidationResult['status'];
    let message: string;

    if (count < requirements.minimum) {
      status = 'critical';
      message = `CRITICAL: Only ${count}/${requirements.minimum} questions. Need ${requirements.minimum - count} more.`;
    } else if (count < requirements.recommended) {
      status = 'low';
      message = `LOW: ${count}/${requirements.recommended} questions. Add ${requirements.recommended - count} more.`;
    } else if (count < requirements.optimal) {
      status = 'adequate';
      message = `ADEQUATE: ${count}/${requirements.optimal} questions.`;
    } else {
      status = 'optimal';
      message = `OPTIMAL: ${count} questions available.`;
    }

    return {
      gameMode: 'logic-detectives',
      ageGroup: ageBand,
      difficulty: difficulty || 'medium',
      currentCount: count,
      requirements,
      status,
      message,
    };
  }

  /**
   * Validate all question pools and return report
   */
  validateAllPools(language: string = 'en'): {
    results: PoolValidationResult[];
    summary: {
      critical: number;
      low: number;
      adequate: number;
      optimal: number;
    };
  } {
    const results: PoolValidationResult[] = [];

    // Validate Consequence Questions for all age groups and difficulties
    const ageGroups = ['3-5', '6-7', '8-10', '11-13', '14-18'];
    const difficulties: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];

    ageGroups.forEach((ageGroup) => {
      difficulties.forEach((difficulty) => {
        results.push(
          this.validateConsequenceQuestions(ageGroup, difficulty, language)
        );
      });
    });

    // Validate Scenario Questions
    const ageBands: ('8-12' | '12-15')[] = ['8-12', '12-15'];
    ageBands.forEach((ageBand) => {
      difficulties.forEach((difficulty) => {
        results.push(this.validateScenarioQuestions(ageBand, difficulty));
      });
    });

    // Calculate summary
    const summary = {
      critical: results.filter((r) => r.status === 'critical').length,
      low: results.filter((r) => r.status === 'low').length,
      adequate: results.filter((r) => r.status === 'adequate').length,
      optimal: results.filter((r) => r.status === 'optimal').length,
    };

    return { results, summary };
  }

  /**
   * Get pools that need attention (critical or low)
   */
  getPoolsNeedingAttention(language: string = 'en'): PoolValidationResult[] {
    const { results } = this.validateAllPools(language);
    return results.filter((r) => r.status === 'critical' || r.status === 'low');
  }

  /**
   * Print validation report to console
   */
  printReport(language: string = 'en'): void {
    const { results, summary } = this.validateAllPools(language);

    console.log('\n========================================');
    console.log('📊 QUESTION POOL VALIDATION REPORT');
    console.log(`Language: ${language.toUpperCase()}`);
    console.log('========================================\n');

    console.log('📈 SUMMARY:');
    console.log(`  🔴 Critical: ${summary.critical}`);
    console.log(`  🟡 Low: ${summary.low}`);
    console.log(`  🟢 Adequate: ${summary.adequate}`);
    console.log(`  ✅ Optimal: ${summary.optimal}`);
    console.log('');

    // Show critical and low pools
    const needsAttention = results.filter(
      (r) => r.status === 'critical' || r.status === 'low'
    );

    if (needsAttention.length > 0) {
      console.log('⚠️  POOLS NEEDING ATTENTION:');
      needsAttention.forEach((result) => {
        const icon = result.status === 'critical' ? '🔴' : '🟡';
        console.log(`  ${icon} ${result.gameMode} | ${result.ageGroup} | ${result.difficulty}`);
        console.log(`     ${result.message}`);
      });
      console.log('');
    }

    // Show overall health
    const healthPercentage = Math.round(
      ((summary.adequate + summary.optimal) / results.length) * 100
    );

    console.log(`OVERALL HEALTH: ${healthPercentage}%`);
    console.log('========================================\n');
  }

  /**
   * Get health percentage for a specific game mode
   */
  getGameModeHealth(gameMode: 'think-feel' | 'logic-detectives', language: string = 'en'): number {
    const { results } = this.validateAllPools(language);
    const gameModeResults = results.filter((r) => r.gameMode === gameMode);

    if (gameModeResults.length === 0) return 0;

    const healthy = gameModeResults.filter(
      (r) => r.status === 'adequate' || r.status === 'optimal'
    ).length;

    return Math.round((healthy / gameModeResults.length) * 100);
  }
}

// Singleton instance
export const questionPoolValidator = new QuestionPoolValidator();

export default questionPoolValidator;
