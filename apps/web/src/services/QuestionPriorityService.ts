/**
 * Question Priority Service
 *
 * Manages intelligent question selection combining:
 * 1. Teacher-assigned questions (highest priority)
 * 2. System questions never seen (high priority)
 * 3. Least recently played questions (medium priority)
 *
 * Integrates with QuestionHistoryService for deduplication
 */

import { questionHistoryService } from './QuestionHistoryService';
import type {
  TeacherQuestion,
  QuestionAssignment,
  QuestionPriority,
  QuestionSource,
  QuestionCategory,
} from '@pequemente/shared/types/teacherQuestions';
import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
import type { ScenarioQuestion } from '@pequemente/shared/types/scenarioQuestions';

interface PriorityConfig {
  teacherAssignmentWeight: number; // 1.0 = highest
  neverSeenWeight: number; // 0.8
  leastRecentWeight: number; // 0.5
  minGapMultiplier: number; // Age-based gap multiplier
}

const DEFAULT_CONFIG: PriorityConfig = {
  teacherAssignmentWeight: 1.0,
  neverSeenWeight: 0.8,
  leastRecentWeight: 0.5,
  minGapMultiplier: 1.0,
};

export class QuestionPriorityService {
  private config: PriorityConfig;

  constructor(config: Partial<PriorityConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Get prioritized questions for a student
   * Combines teacher assignments + system questions with intelligent weighting
   */
  getPrioritizedQuestions<T extends { id: string }>(
    studentId: string,
    studentAge: number,
    category: QuestionCategory,
    difficulty: string,

    // Available question pools
    systemQuestions: T[],
    teacherQuestions: TeacherQuestion[],
    activeAssignments: QuestionAssignment[],

    // How many questions needed
    count: number
  ): T[] {
    // 1. Get student's question history
    const history = questionHistoryService.getHistory(studentId);
    const recentQuestionIds = questionHistoryService.getRecentlySeenQuestions(
      studentId,
      studentAge,
      category,
      difficulty
    );

    // 2. Calculate priorities for all questions
    const priorities: Map<string, QuestionPriority> = new Map();

    // 2a. Teacher-assigned questions (highest priority)
    activeAssignments.forEach(assignment => {
      if (assignment.status === 'active' || assignment.status === 'scheduled') {
        assignment.questions.forEach(q => {
          if (q.category === category && !recentQuestionIds.includes(q.questionId)) {
            priorities.set(q.questionId, {
              questionId: q.questionId,
              source: q.source,
              priority: 100, // Highest
              reason: 'teacher-assignment',
              weight: this.config.teacherAssignmentWeight,
            });
          }
        });
      }
    });

    // 2b. Never-seen questions (high priority)
    const seenIds = new Set(history.attempts.map(a => a.questionId));

    systemQuestions.forEach(q => {
      if (!seenIds.has(q.id) && !recentQuestionIds.includes(q.id)) {
        priorities.set(q.id, {
          questionId: q.id,
          source: 'system',
          priority: 80,
          reason: 'never-seen',
          weight: this.config.neverSeenWeight,
        });
      }
    });

    // 2c. Least recently played (medium priority)
    const questionLastSeen = new Map<string, number>();
    history.attempts.forEach(attempt => {
      if (!questionLastSeen.has(attempt.questionId)) {
        questionLastSeen.set(attempt.questionId, attempt.timestamp);
      }
    });

    systemQuestions.forEach(q => {
      if (!priorities.has(q.id) && !recentQuestionIds.includes(q.id)) {
        const lastSeen = questionLastSeen.get(q.id) || 0;
        const timeSince = Date.now() - lastSeen;
        const daysSince = timeSince / (1000 * 60 * 60 * 24);

        // Priority increases with time since last seen
        const priority = Math.min(50 + daysSince * 2, 70);

        priorities.set(q.id, {
          questionId: q.id,
          source: 'system',
          priority,
          reason: 'least-recent',
          weight: this.config.leastRecentWeight,
        });
      }
    });

    // 3. Sort questions by priority
    const sortedPriorities = Array.from(priorities.values())
      .sort((a, b) => b.priority - a.priority);

    // 4. Build final question list
    const selectedQuestions: T[] = [];
    const allQuestions = [...systemQuestions];

    for (const priority of sortedPriorities) {
      if (selectedQuestions.length >= count) break;

      const question = allQuestions.find(q => q.id === priority.questionId);
      if (question) {
        selectedQuestions.push(question);
      }
    }

    // 5. If not enough, use QuestionHistoryService's smart shuffle
    if (selectedQuestions.length < count) {
      const remaining = questionHistoryService.getNextQuestions(
        studentId,
        systemQuestions,
        count - selectedQuestions.length,
        studentAge,
        category,
        difficulty
      );

      // Add remaining questions that aren't already selected
      const selectedIds = new Set(selectedQuestions.map(q => q.id));
      remaining.forEach(q => {
        if (!selectedIds.has(q.id)) {
          selectedQuestions.push(q);
        }
      });
    }

    return selectedQuestions.slice(0, count);
  }

  /**
   * Get active assignments for a student
   */
  getActiveAssignments(
    studentId: string,
    allAssignments: QuestionAssignment[]
  ): QuestionAssignment[] {
    const now = Date.now();

    return allAssignments.filter(assignment => {
      // Check if assignment is active
      if (assignment.status !== 'active' && assignment.status !== 'scheduled') {
        return false;
      }

      // Check if available yet
      if (assignment.availableFrom > now) {
        return false;
      }

      // Check if expired
      if (assignment.dueDate && assignment.dueDate < now) {
        return false;
      }

      // Check if assigned to this student
      if (assignment.assignedTo.type === 'all') {
        return true;
      }

      if (assignment.assignedTo.type === 'individuals') {
        return assignment.assignedTo.studentIds?.includes(studentId) || false;
      }

      // For groups, would need to check student's group membership
      // This would require additional context
      return false;
    });
  }

  /**
   * Check if a question should be prioritized for a student
   */
  shouldPrioritizeQuestion(
    questionId: string,
    studentId: string,
    activeAssignments: QuestionAssignment[]
  ): boolean {
    return activeAssignments.some(assignment =>
      assignment.questions.some(q => q.questionId === questionId)
    );
  }

  /**
   * Get priority score for a question
   */
  getQuestionPriorityScore(
    questionId: string,
    studentId: string,
    studentAge: number,
    category: QuestionCategory,
    activeAssignments: QuestionAssignment[]
  ): number {
    // Teacher assignment = 100
    if (this.shouldPrioritizeQuestion(questionId, studentId, activeAssignments)) {
      return 100;
    }

    // Check if never seen
    const history = questionHistoryService.getHistory(studentId);
    const seenIds = new Set(history.attempts.map(a => a.questionId));

    if (!seenIds.has(questionId)) {
      return 80; // Never seen
    }

    // Calculate based on recency
    const lastSeen = history.attempts
      .filter(a => a.questionId === questionId)
      .sort((a, b) => b.timestamp - a.timestamp)[0];

    if (!lastSeen) return 50;

    const timeSince = Date.now() - lastSeen.timestamp;
    const daysSince = timeSince / (1000 * 60 * 60 * 24);

    return Math.min(50 + daysSince * 2, 70);
  }

  /**
   * Merge teacher questions into system pool
   */
  mergeQuestionPools<T extends { id: string }>(
    systemQuestions: T[],
    teacherQuestions: TeacherQuestion[],
    category: QuestionCategory,
    difficulty: string,
    ageGroup: string
  ): T[] {
    // Filter teacher questions by criteria
    const relevantTeacherQuestions = teacherQuestions.filter(
      tq =>
        tq.status === 'active' &&
        tq.category === category &&
        tq.difficulty === difficulty &&
        tq.ageGroup === ageGroup
    );

    // Convert teacher questions to the expected format
    const convertedTeacherQuestions = relevantTeacherQuestions.map(tq => ({
      ...tq.questionData,
      id: tq.id,
      source: 'teacher' as QuestionSource,
    })) as unknown as T[];

    // Combine pools
    return [...systemQuestions, ...convertedTeacherQuestions];
  }

  /**
   * Get statistics about question prioritization
   */
  getPriorityStats(
    studentId: string,
    category: QuestionCategory,
    systemQuestions: { id: string }[],
    teacherQuestions: TeacherQuestion[],
    activeAssignments: QuestionAssignment[]
  ): {
    totalQuestions: number;
    assignedQuestions: number;
    neverSeenQuestions: number;
    recentQuestions: number;
    availableQuestions: number;
  } {
    const history = questionHistoryService.getHistory(studentId);
    const seenIds = new Set(history.attempts.map(a => a.questionId));

    const assignedQuestionIds = new Set<string>();
    activeAssignments.forEach(assignment => {
      assignment.questions.forEach(q => {
        if (q.category === category) {
          assignedQuestionIds.add(q.questionId);
        }
      });
    });

    const recentQuestionIds = new Set(
      history.attempts
        .filter(a => a.gameMode === category)
        .slice(-20)
        .map(a => a.questionId)
    );

    const neverSeenQuestions = systemQuestions.filter(q => !seenIds.has(q.id));

    return {
      totalQuestions: systemQuestions.length + teacherQuestions.length,
      assignedQuestions: assignedQuestionIds.size,
      neverSeenQuestions: neverSeenQuestions.length,
      recentQuestions: recentQuestionIds.size,
      availableQuestions: systemQuestions.length - recentQuestionIds.size,
    };
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<PriorityConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Reset to default configuration
   */
  resetConfig(): void {
    this.config = { ...DEFAULT_CONFIG };
  }
}

// Singleton instance
export const questionPriorityService = new QuestionPriorityService();

export default questionPriorityService;
