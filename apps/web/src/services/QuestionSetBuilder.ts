/**
 * Question Set Builder Service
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
import {
  getAgeGroupFromAge,
  type AgeGroupValue,
  type DifficultyLevelValue,
} from '@/config/questionConfig';
import { getConsequenceQuestions } from '@/components/game/think-feel/data';
import { subSkillCoverageService } from './SubSkillCoverageService';
import { questionHistoryService } from './QuestionHistoryService';

import type {
  QuestionSet,
  QuestionSetConfig,
  QuestionReference,
  QuestionPriorityConfig,
} from '@pequemente/shared/types/skills';

import type {
  BuildQuestionSetOptions,
  BuildQuestionSetResult,
  QuestionWithPriority,
} from '@pequemente/shared/types/questionSet';

import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';
import type { TeacherQuestion } from '@pequemente/shared/types/teacherQuestions';

// ============================================================================

export class QuestionSetBuilder {
  private priorityConfig: QuestionPriorityConfig = {
    teacherAssignmentWeight: 1.0,
    parentQuestionWeight: 0.9,
    neverSeenWeight: 0.8,
    leastRecentWeight: 0.5,
    allowFallback: true,
  };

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

    let targetSubSkills: SubSkillId[];

    if (customConfig?.targetSubSkills?.length) {
      targetSubSkills = customConfig.targetSubSkills as SubSkillId[];
    } else {
      const sizeType =
          setType === 'remedial' ? 'partial' : (setType as 'full' | 'partial');

      const maxQuestions =
          customConfig?.maxQuestions ||
          getRecommendedSetSize(ageGroup, sizeType);

      targetSubSkills =
          subSkillCoverageService.getNextSubSkillsToTest(
              childId,
              childAge,
              mainSkill as MainSkillId,
              maxQuestions,
              customConfig?.focusSubSkills as SubSkillId[] | undefined
          );

      if (targetSubSkills.length === 0) {
        const weakSkills =
            subSkillCoverageService.getWeakSubSkills(
                childId,
                mainSkill as MainSkillId
            );

        if (weakSkills.length > 0) {
          targetSubSkills = weakSkills.slice(0, maxQuestions) as SubSkillId[];
        } else {
          targetSubSkills = getSubSkillsForAge(
              childAge,
              mainSkill as MainSkillId
          ).slice(0, maxQuestions);
        }
      }
    }

    const questions: QuestionReference[] = [];
    const missingSubSkills: SubSkillId[] = [];
    const coverageMap: Record<string, string> = {};

    // ✅ FIXED LOOP
    for (const subSkill of targetSubSkills) {
      const question = this.selectBestQuestion(
          childId,
          childAge,
          subSkill,
          difficulty,
          mainSkill as MainSkillId,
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

        const details = getSubSkillDetails(subSkill);
        warnings.push(
            `No question found for sub-skill: ${
                details?.name ?? subSkill
            }`
        );
      }
    }

    const requestedSubSkills = targetSubSkills.length;
    const foundQuestions = questions.length;

    const coveragePercent =
        requestedSubSkills > 0
            ? Math.round((foundQuestions / requestedSubSkills) * 100)
            : 0;

    const minCoverage = customConfig?.minCoveragePercent ?? 80;

    if (coveragePercent < minCoverage) {
      warnings.push(
          `Coverage is ${coveragePercent}%, below minimum ${minCoverage}%`
      );
    }

    const config: QuestionSetConfig = {
      minCoveragePercent: minCoverage,
      allowPartialCompletion: childAge <= 7,
      estimatedMinutes: Math.ceil(questions.length * 1.5),
      shuffleQuestions: customConfig?.shuffleQuestions ?? true,
    };

    if (config.shuffleQuestions) {
      this.shuffleArray(questions);
    }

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
      createdBy: teacherId
          ? 'teacher'
          : parentId
              ? 'parent'
              : 'system',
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

  // ============================================================================

  private selectBestQuestion(
      childId: string,
      childAge: number,
      subSkill: SubSkillId,
      difficulty: DifficultyLevelValue,
      mainSkill: MainSkillId,
      context: { teacherId?: string; parentId?: string }
  ): QuestionWithPriority | null {
    const ageGroup = getAgeGroupFromAge(childAge);
    const gameMode =
        mainSkill === MAIN_SKILLS.EQ
            ? 'think-feel'
            : 'logic-detectives';

    const candidates: QuestionWithPriority[] = [];

    const history = questionHistoryService.getHistory(childId);

    const seenIds = new Set(
        history.attempts.map((a) => a.questionId)
    );

    const recentIds = new Set(
        questionHistoryService.getRecentlySeenQuestions(
            childId,
            childAge,
            gameMode,
            difficulty
        )
    );

    // Teacher
    if (context.teacherId) {
      const teacherQuestions =
          this.getTeacherQuestionsForSubSkill(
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

    // Parent
    if (context.parentId) {
      const parentQuestions =
          this.getParentQuestionsForSubSkill(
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

    // System
    const systemQuestions =
        this.getSystemQuestionsForSubSkill(
            subSkill,
            ageGroup,
            difficulty
        );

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

    if (this.priorityConfig.allowFallback) {
      for (const q of systemQuestions) {
        if (seenIds.has(q.id) && !recentIds.has(q.id)) {
          const lastSeen = history.attempts
          .filter((a) => a.questionId === q.id)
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

    candidates.sort((a, b) => {
      if (b.priority !== a.priority) {
        return b.priority - a.priority;
      }
      if (a.lastSeenAt && b.lastSeenAt) {
        return a.lastSeenAt - b.lastSeenAt;
      }
      return 0;
    });

    return candidates[0] || null;
  }

  // ============================================================================

  private getTeacherQuestionsForSubSkill(
      _teacherId: string,
      _subSkill: SubSkillId,
      _ageGroup: AgeGroupValue,
      _difficulty: DifficultyLevelValue
  ): TeacherQuestion[] {
    return [];
  }

  private getParentQuestionsForSubSkill(
      _parentId: string,
      _subSkill: SubSkillId,
      _ageGroup: AgeGroupValue,
      _difficulty: DifficultyLevelValue
  ): TeacherQuestion[] {
    return [];
  }

  private getSystemQuestionsForSubSkill(
      subSkill: SubSkillId,
      ageGroup: AgeGroupValue,
      difficulty: DifficultyLevelValue
  ): (ConsequenceQuestion | ScenarioQuestion)[] {
    const results: (ConsequenceQuestion | ScenarioQuestion)[] = [];

    try {
      const questions = getConsequenceQuestions({
        ageGroup,
        difficulty,
      });


      for (const q of questions) {
        if (q.subSkill === subSkill) {
          results.push(q);
        }
      }
    } catch (e) {
      console.warn('Failed loading questions', e);
    }

    return results;
  }

  private shuffleArray<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }
}

// Singleton
export const questionSetBuilder = new QuestionSetBuilder();
export default questionSetBuilder;