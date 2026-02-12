/**
 * Question Set Builder Service
 *
 * Builds question sets with priority-based selection ensuring:
 * 1. Complete sub-skill coverage across sessions
 * 2. Teacher questions prioritized (100) > Parent (90) > System (80/50)
 * 3. No repetitive questions within age-appropriate gaps
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 5: Priority-Based Question Selection
 */

import { v4 as uuidv4 } from 'uuid';
import {
  MAIN_SKILLS,
  type MainSkillId,
  type SubSkillId,
  getSubSkillsForAge,
  getRecommendedSetSize,
  PRIORITY_SCORES,
  getSubSkillDetails,
} from '@/config/skillsConfig';
import { getAgeGroupFromAge, type AgeGroupValue, type DifficultyLevelValue } from '@/config/questionConfig';
import { subSkillCoverageService } from './SubSkillCoverageService';
import { questionHistoryService } from './QuestionHistoryService';
import type {
  QuestionSet,
  QuestionSetConfig,
  QuestionReference,
  QuestionPriorityConfig,
} from '@pequemente/shared/types/skills';
import type { BuildQuestionSetOptions, BuildQuestionSetResult, QuestionWithPriority } from '@pequemente/shared/types/questionSet';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { TeacherQuestion, QuestionAssignment } from '@pequemente/shared/types/teacherQuestions';

// ============================================================================
// QUESTION SET BUILDER
// ============================================================================

export class QuestionSetBuilder {
  private priorityConfig: QuestionPriorityConfig = {
    teacherAssignmentWeight: 1.0,
    parentQuestionWeight: 0.9,
    neverSeenWeight: 0.8,
    leastRecentWeight: 0.5,
    allowFallback: true,
  };

  /**
   * Build a question set for a game session
   */
  buildQuestionSet(options: BuildQuestionSetOptions): BuildQuestionSetResult {
    const {
      childId,
      childAge,
      mainSkill,
      difficulty,
      setType,
      teacherId,
      parentId,
      customConfig,
    } = options;

    const ageGroup = getAgeGroupFromAge(childAge);
    const warnings: string[] = [];

    // Step 1: Determine target sub-skills
    let targetSubSkills: SubSkillId[];

    if (customConfig?.targetSubSkills && customConfig.targetSubSkills.length > 0) {
      // Use custom target sub-skills
      targetSubSkills = customConfig.targetSubSkills;
    } else {
      // Get from coverage service (prioritizes uncovered and weak sub-skills)
      // Remedial sets use partial size
      const sizeType = setType === 'remedial' ? 'partial' : setType as 'full' | 'partial';
      const maxQuestions = customConfig?.maxQuestions || getRecommendedSetSize(ageGroup, sizeType);

      targetSubSkills = subSkillCoverageService.getNextSubSkillsToTest(
        childId,
        childAge,
        mainSkill,
        maxQuestions,
        customConfig?.focusSubSkills
      );

      // If no pending sub-skills (cycle complete), get weak sub-skills or all applicable
      if (targetSubSkills.length === 0) {
        const weakSkills = subSkillCoverageService.getWeakSubSkills(childId, mainSkill);
        if (weakSkills.length > 0) {
          targetSubSkills = weakSkills.slice(0, maxQuestions);
        } else {
          // Start fresh with all applicable sub-skills
          targetSubSkills = getSubSkillsForAge(childAge, mainSkill).slice(0, maxQuestions);
        }
      }
    }

    // Step 2: For each sub-skill, find best question
    const questions: QuestionReference[] = [];
    const missingSubSkills: SubSkillId[] = [];
    const coverageMap: Record<string, string> = {};

    for (const subSkill of targetSubSkills) {
      const question = this.selectBestQuestion(
        childId,
        childAge,
        subSkill,
        difficulty,
        mainSkill,
        { teacherId, parentId }
      );

      if (question) {
        questions.push({
          questionId: question.id,
          subSkill,
          source: question.source,
          priority: question.priority,
        });
        coverageMap[subSkill] = question.id;
      } else {
        missingSubSkills.push(subSkill);
        warnings.push(`No question found for sub-skill: ${getSubSkillDetails(subSkill).name}`);
      }
    }

    // Step 3: Validate coverage
    const requestedSubSkills = targetSubSkills.length;
    const foundQuestions = questions.length;
    const coveragePercent = requestedSubSkills > 0
      ? Math.round((foundQuestions / requestedSubSkills) * 100)
      : 0;

    const minCoverage = customConfig?.minCoveragePercent ?? 80;
    if (coveragePercent < minCoverage) {
      warnings.push(`Coverage is ${coveragePercent}%, below minimum ${minCoverage}%`);
    }

    // Step 4: Build the set configuration
    const config: QuestionSetConfig = {
      minCoveragePercent: minCoverage,
      allowPartialCompletion: childAge <= 7,
      estimatedMinutes: Math.ceil(questions.length * 1.5), // ~1.5 min per question
      shuffleQuestions: customConfig?.shuffleQuestions ?? true,
    };

    // Step 5: Shuffle if configured
    if (config.shuffleQuestions) {
      this.shuffleArray(questions);
    }

    // Step 6: Build final set
    const set: QuestionSet = {
      id: `set_${uuidv4()}`,
      mainSkill,
      ageGroup,
      difficulty,
      setType,
      targetSubSkills,
      questions,
      coverageMap,
      config,
      createdBy: teacherId ? 'teacher' : parentId ? 'parent' : 'system',
      creatorId: teacherId || parentId,
      createdAt: Date.now(),
    };

    return {
      success: foundQuestions > 0,
      set: foundQuestions > 0 ? set : undefined,
      requestedSubSkills,
      foundQuestions,
      coveragePercent,
      missingSubSkills,
      warnings,
    };
  }

  /**
   * Select the best question for a specific sub-skill
   */
  private selectBestQuestion(
    childId: string,
    childAge: number,
    subSkill: SubSkillId,
    difficulty: DifficultyLevelValue,
    mainSkill: MainSkillId,
    context: { teacherId?: string; parentId?: string }
  ): QuestionWithPriority | null {
    const ageGroup = getAgeGroupFromAge(childAge);
    const gameMode = mainSkill === MAIN_SKILLS.EQ ? 'think-feel' : 'logic-detectives';
    const candidates: QuestionWithPriority[] = [];

    // Get student's question history
    const history = questionHistoryService.getHistory(childId);
    const seenIds = new Set(history.attempts.map(a => a.questionId));
    const recentIds = new Set(
      questionHistoryService.getRecentlySeenQuestions(childId, childAge, gameMode, difficulty)
    );

    // 1. Teacher-assigned questions (priority 100)
    if (context.teacherId) {
      const teacherQuestions = this.getTeacherQuestionsForSubSkill(
        context.teacherId,
        subSkill,
        ageGroup,
        difficulty
      );

      for (const q of teacherQuestions) {
        if (!recentIds.has(q.id)) {
          candidates.push({
            id: q.id,
            subSkill,
            priority: PRIORITY_SCORES.TEACHER_ASSIGNED,
            source: 'teacher',
            questionData: q.questionData as Record<string, unknown>,
          });
        }
      }
    }

    // 2. Parent-created questions (priority 90)
    if (context.parentId) {
      const parentQuestions = this.getParentQuestionsForSubSkill(
        context.parentId,
        subSkill,
        ageGroup,
        difficulty
      );

      for (const q of parentQuestions) {
        if (!recentIds.has(q.id)) {
          candidates.push({
            id: q.id,
            subSkill,
            priority: PRIORITY_SCORES.PARENT_CREATED,
            source: 'parent',
            questionData: q.questionData as Record<string, unknown>,
          });
        }
      }
    }

    // 3. System questions never seen (priority 80)
    const systemQuestions = this.getSystemQuestionsForSubSkill(subSkill, ageGroup, difficulty);

    for (const q of systemQuestions) {
      if (!seenIds.has(q.id) && !recentIds.has(q.id)) {
        candidates.push({
          id: q.id,
          subSkill,
          priority: PRIORITY_SCORES.SYSTEM_NEVER_SEEN,
          source: 'system',
          questionData: q as Record<string, unknown>,
        });
      }
    }

    // 4. System questions least recent (priority 50)
    if (this.priorityConfig.allowFallback) {
      for (const q of systemQuestions) {
        if (seenIds.has(q.id) && !recentIds.has(q.id)) {
          // Calculate how long ago it was seen
          const lastSeen = history.attempts
            .filter(a => a.questionId === q.id)
            .sort((a, b) => b.timestamp - a.timestamp)[0];

          candidates.push({
            id: q.id,
            subSkill,
            priority: PRIORITY_SCORES.SYSTEM_LEAST_RECENT,
            source: 'system',
            questionData: q as Record<string, unknown>,
            lastSeenAt: lastSeen?.timestamp,
          });
        }
      }
    }

    // Sort by priority (highest first), then by last seen (oldest first for least-recent)
    candidates.sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      // For same priority, prefer older (least recently seen)
      if (a.lastSeenAt && b.lastSeenAt) {
        return a.lastSeenAt - b.lastSeenAt;
      }
      return 0;
    });

    return candidates[0] || null;
  }

  /**
   * Get teacher questions for a specific sub-skill
   * TODO: Integrate with actual teacher question storage
   */
  private getTeacherQuestionsForSubSkill(
    _teacherId: string,
    subSkill: SubSkillId,
    _ageGroup: AgeGroupValue,
    _difficulty: DifficultyLevelValue
  ): TeacherQuestion[] {
    // TODO: Load from storage/API
    // For now, return empty - will be implemented when TeacherQuestionManager is connected
    console.log(`[QuestionSetBuilder] Looking for teacher questions for sub-skill: ${subSkill}`);
    return [];
  }

  /**
   * Get parent questions for a specific sub-skill
   * TODO: Integrate with actual parent question storage
   */
  private getParentQuestionsForSubSkill(
    _parentId: string,
    subSkill: SubSkillId,
    _ageGroup: AgeGroupValue,
    _difficulty: DifficultyLevelValue
  ): TeacherQuestion[] {
    // TODO: Load from storage/API
    console.log(`[QuestionSetBuilder] Looking for parent questions for sub-skill: ${subSkill}`);
    return [];
  }

  /**
   * Get system questions for a specific sub-skill
   * Searches through consequence questions and scenario questions
   */
  private getSystemQuestionsForSubSkill(
    subSkill: SubSkillId,
    ageGroup: AgeGroupValue,
    difficulty: DifficultyLevelValue
  ): (ConsequenceQuestion | ScenarioQuestion)[] {
    const results: (ConsequenceQuestion | ScenarioQuestion)[] = [];

    // Import consequence questions
    try {
      // Dynamic import would be better, but for now we'll use a simpler approach
      // This will be enhanced to filter by subSkill tag
      const { getConsequenceQuestions } = require('@/data/consequenceQuestions');
      const consequenceQuestions = getConsequenceQuestions({
        ageGroup,
        difficulty,
      }) as ConsequenceQuestion[];

      // Filter by subSkill if the question has it, otherwise match by skill type
      const mainSkill = subSkill.startsWith('EQ_') ? 'EQ' : 'LOGIC';

      for (const q of consequenceQuestions) {
        // If question has subSkill tag, use it
        if (q.subSkill === subSkill) {
          results.push(q);
        }
        // Otherwise, do best-effort matching based on legacy skill field
        else if (!q.subSkill && q.mainSkill === mainSkill) {
          // Infer sub-skill from legacy skill field
          const inferredSubSkill = this.inferSubSkillFromLegacySkill(q.skill, mainSkill);
          if (inferredSubSkill === subSkill) {
            results.push(q);
          }
        }
        // Legacy questions without mainSkill - match by skill type
        else if (!q.mainSkill && !q.subSkill) {
          if (mainSkill === 'EQ' && (q.skill === 'empathy' || q.skill === 'emotion')) {
            const inferredSubSkill = this.inferSubSkillFromLegacySkill(q.skill, 'EQ');
            if (inferredSubSkill === subSkill) {
              results.push(q);
            }
          }
        }
      }
    } catch (e) {
      console.warn('[QuestionSetBuilder] Failed to load consequence questions:', e);
    }

    return results;
  }

  /**
   * Infer sub-skill from legacy skill field
   */
  private inferSubSkillFromLegacySkill(legacySkill: string, mainSkill: MainSkillId): SubSkillId | null {
    if (mainSkill === 'EQ') {
      switch (legacySkill) {
        case 'empathy': return 'EQ_EMPATHY';
        case 'emotion': return 'EQ_EMOTION_AWARENESS';
        case 'problem-solving': return 'EQ_CONFLICT_RESOLUTION';
        default: return null;
      }
    } else {
      switch (legacySkill) {
        case 'logic': return 'LOGIC_PROBLEM_SOLVING';
        case 'problem-solving': return 'LOGIC_PROBLEM_SOLVING';
        default: return null;
      }
    }
  }

  /**
   * Shuffle array in place (Fisher-Yates)
   */
  private shuffleArray<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  /**
   * Set custom priority configuration
   */
  setPriorityConfig(config: Partial<QuestionPriorityConfig>): void {
    this.priorityConfig = { ...this.priorityConfig, ...config };
  }

  /**
   * Get current priority configuration
   */
  getPriorityConfig(): QuestionPriorityConfig {
    return { ...this.priorityConfig };
  }
}

// Singleton instance
export const questionSetBuilder = new QuestionSetBuilder();

export default questionSetBuilder;
