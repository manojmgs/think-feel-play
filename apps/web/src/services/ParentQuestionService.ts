/**
 * Parent Question Service
 *
 * Manages parent-created questions and child profiles
 * Similar to TeacherService but scoped to parent's own children
 */

import type {
  ParentQuestion,
  ParentAssignment,
  ChildProfile,
  ParentDashboardStats,
  ParentActivityLog,
  ParentSettings,
} from '@pequemente/shared/types/parentQuestions';
import { DEFAULT_CHILD_PROFILE } from '@pequemente/shared/types/parentQuestions';
import { questionHistoryService } from './QuestionHistoryService';
import {
  PARENTAL_CONTROLS,
  DEFAULT_LANGUAGE,
  getAgeGroupFromAge,
  getRecommendedCategoriesForAge,
  DEFAULT_MAX_DIFFICULTY,
} from '@/config/questionConfig';

const STORAGE_PREFIX = 'parent_';
const MAX_CHILDREN_PER_PARENT = PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT;

export class ParentQuestionService {
  /**
   * Get all child profiles for a parent
   */
  getChildProfiles(parentId: string): ChildProfile[] {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}children_${parentId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to load child profiles', e);
      return [];
    }
  }

  /**
   * Create a new child profile
   */
  createChildProfile(
    parentId: string,
    parentName: string,
    childData: Partial<ChildProfile>
  ): ChildProfile | null {
    const existingChildren = this.getChildProfiles(parentId);

    // Check limit
    if (existingChildren.length >= MAX_CHILDREN_PER_PARENT) {
      console.warn(`Maximum ${MAX_CHILDREN_PER_PARENT} child profiles reached`);
      return null;
    }

    // Determine age group and age-appropriate defaults
    const age = childData.age || 5;
    const ageGroup = childData.ageGroup || getAgeGroupFromAge(age);
    const recommendedCategories = getRecommendedCategoriesForAge(ageGroup as any);
    const maxDifficulty = DEFAULT_MAX_DIFFICULTY[ageGroup as keyof typeof DEFAULT_MAX_DIFFICULTY];

    const newChild: ChildProfile = {
      ...DEFAULT_CHILD_PROFILE,
      ...childData,
      id: `child_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      parentId,
      age,
      ageGroup,
      // Use recommended categories if not specified
      allowedCategories: childData.allowedCategories || recommendedCategories as any,
      maxDifficulty: childData.maxDifficulty || maxDifficulty as any,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updated = [...existingChildren, newChild];
    this.saveChildProfiles(parentId, updated);

    // Log activity
    this.logActivity(parentId, newChild.id, {
      type: 'child_added',
      title: `Added ${newChild.name}`,
      description: `New child profile created for ${newChild.name}, age ${newChild.age}`,
      timestamp: Date.now(),
    });

    return newChild;
  }

  /**
   * Update child profile
   */
  updateChildProfile(
    parentId: string,
    childId: string,
    updates: Partial<ChildProfile>
  ): boolean {
    const children = this.getChildProfiles(parentId);
    const index = children.findIndex(c => c.id === childId);

    if (index === -1) return false;

    children[index] = {
      ...children[index],
      ...updates,
      updatedAt: Date.now(),
    };

    this.saveChildProfiles(parentId, children);
    return true;
  }

  /**
   * Delete child profile
   */
  deleteChildProfile(parentId: string, childId: string): boolean {
    const children = this.getChildProfiles(parentId);
    const filtered = children.filter(c => c.id !== childId);

    if (filtered.length === children.length) return false;

    this.saveChildProfiles(parentId, filtered);
    return true;
  }

  /**
   * Get parent's custom questions
   */
  getParentQuestions(parentId: string): ParentQuestion[] {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}questions_${parentId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to load parent questions', e);
      return [];
    }
  }

  /**
   * Save parent question
   */
  saveParentQuestion(question: ParentQuestion): void {
    const parentId = question.parentId;
    const questions = this.getParentQuestions(parentId);
    questions.push(question);

    try {
      localStorage.setItem(`${STORAGE_PREFIX}questions_${parentId}`, JSON.stringify(questions));

      // Log activity
      this.logActivity(parentId, '', {
        type: 'question_created',
        title: 'Created custom question',
        description: `New ${question.category} question for age ${question.ageGroup}`,
        timestamp: Date.now(),
        metadata: { questionId: question.id },
      });
    } catch (e) {
      console.error('Failed to save parent question', e);
    }
  }

  /**
   * Get parent's assignments
   */
  getParentAssignments(parentId: string): ParentAssignment[] {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}assignments_${parentId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to load parent assignments', e);
      return [];
    }
  }

  /**
   * Save parent assignment
   */
  saveParentAssignment(assignment: ParentAssignment): void {
    const parentId = assignment.parentId;
    const assignments = this.getParentAssignments(parentId);
    assignments.push(assignment);

    try {
      localStorage.setItem(`${STORAGE_PREFIX}assignments_${parentId}`, JSON.stringify(assignments));

      // Log activity
      this.logActivity(parentId, '', {
        type: 'assignment_created',
        title: `Created "${assignment.title}"`,
        description: `Assignment for ${assignment.assignedTo.childIds.length} child(ren)`,
        timestamp: Date.now(),
        metadata: { assignmentId: assignment.id },
      });
    } catch (e) {
      console.error('Failed to save parent assignment', e);
    }
  }

  /**
   * Get dashboard statistics
   */
  getDashboardStats(parentId: string): ParentDashboardStats {
    const children = this.getChildProfiles(parentId);
    const questions = this.getParentQuestions(parentId);
    const assignments = this.getParentAssignments(parentId);

    // Calculate active children (played in last 7 days)
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const activeChildren = children.filter(c =>
      new Date(c.lastActivityDate).getTime() > weekAgo
    ).length;

    // Aggregate stats from children
    const totalQuestionsCompleted = children.reduce(
      (sum, c) => sum + c.totalQuestionsCompleted,
      0
    );

    const longestStreak = Math.max(
      ...children.map(c => c.currentStreak),
      0
    );

    // Per-child stats
    const childrenStats = children.map(child => {
      const history = questionHistoryService.getHistory(child.id);
      const thisWeekAttempts = history.attempts.filter(
        a => a.timestamp > weekAgo
      );

      const correctAttempts = thisWeekAttempts.filter(a => a.correct).length;
      const accuracy = thisWeekAttempts.length > 0
        ? correctAttempts / thisWeekAttempts.length
        : 0;

      // Most common category
      const categoryCount: Record<string, number> = {};
      thisWeekAttempts.forEach(a => {
        categoryCount[a.gameMode] = (categoryCount[a.gameMode] || 0) + 1;
      });
      const favoriteCategory = Object.entries(categoryCount).sort(
        ([, a], [, b]) => b - a
      )[0]?.[0] || 'think-feel';

      // Needs attention if: low engagement OR low accuracy
      const needsAttention =
        thisWeekAttempts.length < 5 || // Less than 5 attempts this week
        accuracy < 0.4; // Less than 40% accuracy

      return {
        childId: child.id,
        childName: child.name,
        questionsThisWeek: thisWeekAttempts.length,
        accuracy,
        favoriteCategory: favoriteCategory as any,
        needsAttention,
      };
    });

    return {
      parentId,
      totalChildren: children.length,
      activeChildren,
      totalQuestionsCompleted,
      averageAccuracy: childrenStats.reduce((sum, c) => sum + c.accuracy, 0) / Math.max(children.length, 1),
      totalTimeSpent: 0, // TODO: Calculate from history
      longestStreak,
      currentWeekActivity: childrenStats.reduce((sum, c) => sum + c.questionsThisWeek, 0),
      customQuestionsCreated: questions.length,
      assignmentsCreated: assignments.length,
      childrenStats,
    };
  }

  /**
   * Get activity logs
   */
  getActivityLogs(parentId: string, limit: number = 20): ParentActivityLog[] {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}activity_${parentId}`);
      const logs: ParentActivityLog[] = stored ? JSON.parse(stored) : [];
      return logs.slice(-limit).reverse(); // Most recent first
    } catch (e) {
      console.error('Failed to load activity logs', e);
      return [];
    }
  }

  /**
   * Log activity
   */
  private logActivity(
    parentId: string,
    childId: string,
    logData: Omit<ParentActivityLog, 'id' | 'parentId' | 'childId'>
  ): void {
    try {
      const logs = this.getActivityLogs(parentId, 100);
      const newLog: ParentActivityLog = {
        ...logData,
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        parentId,
        childId,
      };

      logs.unshift(newLog);
      const trimmed = logs.slice(0, 100); // Keep last 100

      localStorage.setItem(`${STORAGE_PREFIX}activity_${parentId}`, JSON.stringify(trimmed));
    } catch (e) {
      console.error('Failed to log activity', e);
    }
  }

  /**
   * Get parent settings
   */
  getSettings(parentId: string): ParentSettings {
    try {
      const stored = localStorage.getItem(`${STORAGE_PREFIX}settings_${parentId}`);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to load parent settings', e);
    }

    // Default settings using centralized config
    return {
      parentId,
      emailNotifications: true,
      weeklyReport: true,
      milestoneAlerts: true,
      concernAlerts: true,
      shareProgressWithTeacher: true,
      allowDataAnalysis: true,
      maxChildProfiles: MAX_CHILDREN_PER_PARENT,
      childrenCreated: this.getChildProfiles(parentId).length,
      defaultLanguage: DEFAULT_LANGUAGE,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }

  /**
   * Update parent settings
   */
  updateSettings(parentId: string, updates: Partial<ParentSettings>): void {
    const settings = this.getSettings(parentId);
    const updated = { ...settings, ...updates };

    try {
      localStorage.setItem(`${STORAGE_PREFIX}settings_${parentId}`, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to update parent settings', e);
    }
  }

  /**
   * Check if parent can add more children
   */
  canAddMoreChildren(parentId: string): boolean {
    const children = this.getChildProfiles(parentId);
    return children.length < MAX_CHILDREN_PER_PARENT;
  }

  /**
   * Get child by ID
   */
  getChildById(parentId: string, childId: string): ChildProfile | undefined {
    const children = this.getChildProfiles(parentId);
    return children.find(c => c.id === childId);
  }

  /**
   * Private: Save child profiles
   */
  private saveChildProfiles(parentId: string, children: ChildProfile[]): void {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}children_${parentId}`, JSON.stringify(children));
    } catch (e) {
      console.error('Failed to save child profiles', e);
    }
  }

  /**
   * Export all parent data for backup
   */
  exportParentData(parentId: string): string {
    const data = {
      children: this.getChildProfiles(parentId),
      questions: this.getParentQuestions(parentId),
      assignments: this.getParentAssignments(parentId),
      settings: this.getSettings(parentId),
      activityLogs: this.getActivityLogs(parentId, 100),
      exportedAt: Date.now(),
    };

    return JSON.stringify(data, null, 2);
  }

  /**
   * Import parent data from backup
   */
  importParentData(parentId: string, jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);

      if (data.children) {
        this.saveChildProfiles(parentId, data.children);
      }

      if (data.questions) {
        localStorage.setItem(`${STORAGE_PREFIX}questions_${parentId}`, JSON.stringify(data.questions));
      }

      if (data.assignments) {
        localStorage.setItem(`${STORAGE_PREFIX}assignments_${parentId}`, JSON.stringify(data.assignments));
      }

      if (data.settings) {
        localStorage.setItem(`${STORAGE_PREFIX}settings_${parentId}`, JSON.stringify(data.settings));
      }

      return true;
    } catch (e) {
      console.error('Failed to import parent data', e);
      return false;
    }
  }
}

// Singleton instance
export const parentQuestionService = new ParentQuestionService();

export default parentQuestionService;
